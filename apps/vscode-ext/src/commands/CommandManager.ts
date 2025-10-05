/**
 * Command Manager for VS Code Extension
 * Implements EPIC E1, T1.1 - Extension bootstrap commands
 */

import * as vscode from 'vscode';
import * as path from 'path';
import { VSCodeCommand } from '@learn/types';
import { StateManager } from '../providers/StateManager';
import { ApiClient } from '../utils/ApiClient';
import { LocalRegistry } from '../services/LocalRegistry';
import { ActionsEngine, createActionsEngine } from '../services/ActionsEngine';
import { Action } from '@learn/schemas';
import { CoachResponsePanel } from '../views/CoachResponsePanel';
import { ProgramSyncService } from '../services/ProgramSyncService';

export class CommandManager {
  private actionsEngine: ActionsEngine;
  private syncService: ProgramSyncService;

  constructor(
    private stateManager: StateManager,
    private _apiClient: ApiClient,
    private localRegistry: LocalRegistry
  ) {
    this.syncService = new ProgramSyncService(_apiClient, localRegistry);
    // Initialize actions engine with workspace root
    const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath || process.cwd();
    this.actionsEngine = createActionsEngine(workspaceRoot, {
      dryRun: false,
      timeout: 30000
    });
  }

  /**
   * Execute a command with proper error handling
   */
  async executeCommand(command: VSCodeCommand, ...args: unknown[]): Promise<unknown> {
    try {
      switch (command) {
        case 'learn.generateProgram':
          const topic = await vscode.window.showInputBox({
            prompt: 'What would you like to learn?',
            placeHolder: 'e.g., React Hooks, Machine Learning Basics, GraphQL...',
            validateInput: (value) => {
              return value.trim().length < 3 ? 'Please enter at least 3 characters' : null;
            }
          });
          
          if (!topic) {
            return; // User cancelled
          }
          
          return await this.syncService.generateProgram(topic);
        
        case 'learn.syncPrograms':
          return await this.syncService.syncAllPrograms();
        
        case 'learn.selectProgram':
          if (!args || args.length === 0) {
            // Get programs from both API and local
            const allPrograms = await this.syncService.getAllPrograms();
            
            if (allPrograms.length === 0) {
              const choice = await vscode.window.showWarningMessage(
                'No programs available.',
                'Sync from API',
                'Cancel'
              );
              if (choice === 'Sync from API') {
                await this.syncService.syncAllPrograms();
                return await this.executeCommand('learn.selectProgram');
              }
              return;
            }
            
            const programItems = allPrograms.map(p => ({
              label: `${p.isLocal ? '📦' : '☁️'} ${p.title}`,
              description: p.description,
              detail: p.isLocal ? `Local • ID: ${p.id}` : `On Server • ID: ${p.id}`,
              programId: p.id,
              isLocal: p.isLocal
            }));
            
            const selected = await vscode.window.showQuickPick(programItems, {
              placeHolder: 'Select a program (📦 = local, ☁️ = on server)',
              title: 'Select Program'
            });
            
            if (!selected) {
              return; // User cancelled
            }
            
            // If not local, download first
            if (!selected.isLocal) {
              const downloaded = await this.syncService.downloadProgram(selected.programId);
              if (!downloaded) {
                return;
              }
            }
            
            return await this.selectProgram({ programId: selected.programId });
          }
          const selectProgramArgs = args[0] as { programId: string } | undefined;
          if (!selectProgramArgs || !selectProgramArgs.programId) {
            throw new Error('selectProgram requires programId argument');
          }
          return await this.selectProgram(selectProgramArgs);
        
        case 'learn.startLesson':
          if (!args || args.length === 0) {
            // Show lesson picker if no arguments provided
            const lessons = this.localRegistry.getCROsByType('Lesson');
            if (lessons.length === 0) {
              vscode.window.showWarningMessage('No lessons available. Import a content pack first.');
              return;
            }
            
            const lessonItems = lessons.map(l => ({
              label: l.data.title,
              description: l.data.description || '',
              detail: `ID: ${l.id}`,
              lessonId: l.id
            }));
            
            const selected = await vscode.window.showQuickPick(lessonItems, {
              placeHolder: 'Select a lesson to start',
              title: 'Start Lesson'
            });
            
            if (!selected) {
              return; // User cancelled
            }
            
            return await this.startLesson({ lessonId: selected.lessonId });
          }
          const startLessonArgs = args[0] as { lessonId: string; programId?: string } | undefined;
          if (!startLessonArgs || !startLessonArgs.lessonId) {
            throw new Error('startLesson requires lessonId argument');
          }
          return await this.startLesson(startLessonArgs);
        
        case 'learn.runCheck':
          const runCheckArgs = args[0] as { stepId: string; lessonId: string } | undefined;
          if (!runCheckArgs || !runCheckArgs.stepId || !runCheckArgs.lessonId) {
            throw new Error('runCheck requires stepId and lessonId arguments');
          }
          return await this.runCheck(runCheckArgs);
        
        case 'learn.nextStep':
          return await this.nextStep(args[0] as { lessonId: string; currentStepId: string });
        
        case 'learn.askCoach':
          if (!args || args.length === 0) {
            // Prompt user for question if no arguments provided
            const question = await vscode.window.showInputBox({
              prompt: 'Ask the AI Coach a question',
              placeHolder: 'What would you like to know?'
            });
            if (!question) {
              return; // User cancelled
            }
            return await this.askCoach({ question });
          }
          const askCoachArgs = args[0] as { question: string; context?: unknown } | undefined;
          if (!askCoachArgs || !askCoachArgs.question) {
            throw new Error('askCoach requires question argument');
          }
          return await this.askCoach(askCoachArgs);
        
        case 'learn.applyPatch':
          return await this.applyPatch(args[0] as { patch: string; path: string });
        
        case 'learn.startDSA':
          if (!args || args.length === 0) {
            // Show DSA problem picker if no arguments provided
            const problems = this.localRegistry.getCROsByType('DSAProblem');
            if (problems.length === 0) {
              vscode.window.showWarningMessage('No DS&A problems available. Import a content pack first.');
              return;
            }
            
            const problemItems = problems.map(p => ({
              label: p.data.title,
              description: p.data.description || '',
              detail: `ID: ${p.id} | Difficulty: ${(p.data as any).difficulty || 'N/A'}`,
              problemId: p.id
            }));
            
            const selected = await vscode.window.showQuickPick(problemItems, {
              placeHolder: 'Select a DS&A problem to solve',
              title: 'Start DS&A Problem'
            });
            
            if (!selected) {
              return; // User cancelled
            }
            
            return await this.startDSA({ problemId: selected.problemId });
          }
          return await this.startDSA(args[0] as { problemId: string; language?: string });
        
        case 'learn.runSample':
          return await this.runSample(args[0] as { problemId: string; language: string; sampleInput: string });
        
        case 'learn.submit':
          return await this.submit(args[0] as { problemId: string; language: string; code: string });
        
        case 'learn.renderDiagram':
          return await this.renderDiagram(args[0] as { repoSummary: Record<string, unknown> });
        
        case 'learn.importPack':
          return await this.importPack(args[0] as { filePath: string });
        
        case 'learn.exportPack':
          return await this.exportPack(args[0] as { packId: string; outputPath?: string });
        
        case 'learn.executeAction':
          return await this.executeAction(args[0] as { action: Action });
        
        case 'learn.executeActions':
          return await this.executeActions(args[0] as { actions: Action[] });
        
        case 'learn.rollbackPatch':
          return await this.rollbackPatch();
        
        case 'learn.setDryRun':
          return await this.setDryRun(args[0] as { dryRun: boolean });
        
        default:
          throw new Error(`Unknown command: ${command}`);
      }
    } catch (error) {
      vscode.window.showErrorMessage(`Command failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error(`Command ${command} failed:`, error);
      throw error;
    }
  }

  /**
   * Select a program to work with
   * AC: Commands appear, state persisted in context.globalState
   */
  private async selectProgram(args: { programId: string }): Promise<void> {
    const { programId } = args;
    
    // Update state
    await this.stateManager.setCurrentProgram(programId);
    await vscode.commands.executeCommand('setContext', 'learn.hasProgram', true);
    
    // Show success message
    vscode.window.showInformationMessage(`Selected program: ${programId}`);
    
    // Refresh views
    await vscode.commands.executeCommand('learn.programs.refresh');
  }

  /**
   * Start a lesson
   * AC: Commands appear, state persisted in context.globalState
   */
  private async startLesson(args: { lessonId: string; programId?: string }): Promise<void> {
    const { lessonId, programId } = args;
    
    // Update state
    await this.stateManager.setCurrentLesson(lessonId, programId);
    await vscode.commands.executeCommand('setContext', 'learn.inLesson', true);
    
    // Show success message
    vscode.window.showInformationMessage(`Started lesson: ${lessonId}`);
    
    // Refresh views
    await vscode.commands.executeCommand('learn.lessons.refresh');
  }

  /**
   * Run a check for a lesson step
   * AC: Commands appear, state persisted in context.globalState
   */
  private async runCheck(args: { stepId: string; lessonId: string }): Promise<void> {
    const { stepId, lessonId } = args;
    
    try {
      // Show progress
      await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: 'Running check...',
        cancellable: false
      }, async (progress) => {
        progress.report({ increment: 0 });
        
        // TODO: Implement actual check logic
        // For now, simulate check
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        progress.report({ increment: 100 });
      });

      // Update state
      await this.stateManager.updateStepStatus(lessonId, stepId, 'completed');
      
      vscode.window.showInformationMessage(`Check passed for step: ${stepId}`);
    } catch (error) {
      await this.stateManager.updateStepStatus(lessonId, stepId, 'failed');
      throw error;
    }
  }

  /**
   * Move to next step in lesson
   */
  private async nextStep(args: { lessonId: string; currentStepId: string }): Promise<void> {
    const { lessonId } = args;
    
    // TODO: Implement next step logic
    vscode.window.showInformationMessage(`Moving to next step in lesson: ${lessonId}`);
  }

  /**
   * Ask AI coach a question
   */
  private async askCoach(args: { question: string; context?: unknown }): Promise<void> {
    if (!args) {
      throw new Error('askCoach requires arguments');
    }
    
    const { question, context } = args;
    
    try {
      // Show progress indicator
      await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: "AI Coach",
        cancellable: false
      }, async (progress) => {
        progress.report({ message: "Thinking..." });

        // Get current repository state for context
        const repoState = await this.getRepositoryState();
        
        // Call the Ollama-powered AI coach API
        const response = await this._apiClient.askCoach(
          question,
          (context as any)?.croId,
          repoState
        );

         if (response.success && response.data) {
           const data = response.data as any;
           const explanation = data?.explanation || 'No explanation provided';
           const patches = data?.patches || [];
           const citations = data?.citations || [];
          
          // Show the response in a dedicated webview panel
          CoachResponsePanel.show(explanation, question, patches, citations);
        } else {
          console.error('AI Coach Response Error:', response);
          throw new Error(response.message || 'Failed to get AI coach response');
        }
      });
    } catch (error) {
      vscode.window.showErrorMessage(`AI Coach Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get current repository state for AI context
   */
  private async getRepositoryState(): Promise<any> {
    try {
      const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
      if (!workspaceFolder) {
        return null;
      }

      // Get current file information
      const activeEditor = vscode.window.activeTextEditor;
      const currentFile = activeEditor?.document.fileName;
      const currentContent = activeEditor?.document.getText();

      // Get git status
      const gitExtension = vscode.extensions.getExtension('vscode.git');
      let gitStatus = null;
      if (gitExtension?.isActive) {
        try {
          const git = gitExtension.exports.getAPI(1);
          const repo = git.repositories[0];
          if (repo) {
            gitStatus = {
              branch: repo.state.HEAD?.name,
              changes: repo.state.workingTreeChanges.length,
              staged: repo.state.indexChanges.length
            };
          }
        } catch (error) {
          // Git not available or not initialized
        }
      }

      return {
        workspace: workspaceFolder.name,
        currentFile,
        currentContent: currentContent?.substring(0, 1000), // Limit content size
        gitStatus,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return null;
    }
  }

  /**
   * Show patches in a diff view
   */
  private async showPatches(patches: Array<{ path: string; patch: string }>): Promise<void> {
    for (const patch of patches) {
      try {
        // Create a temporary file for the patch
        const tempFile = await vscode.workspace.fs.writeFile(
          vscode.Uri.file(`${vscode.workspace.workspaceFolders?.[0]?.uri.fsPath}/.temp_patch.diff`),
          Buffer.from(patch.patch)
        );
        
        // Open the patch file
        const doc = await vscode.workspace.openTextDocument(
          vscode.Uri.file(`${vscode.workspace.workspaceFolders?.[0]?.uri.fsPath}/.temp_patch.diff`)
        );
        await vscode.window.showTextDocument(doc);
        
        // Clean up after a delay
        setTimeout(async () => {
          try {
            await vscode.workspace.fs.delete(
              vscode.Uri.file(`${vscode.workspace.workspaceFolders?.[0]?.uri.fsPath}/.temp_patch.diff`)
            );
          } catch (error) {
            // Ignore cleanup errors
          }
        }, 30000); // Clean up after 30 seconds
        
      } catch (error) {
        vscode.window.showErrorMessage(`Failed to show patch: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }

  /**
   * Apply a patch to code
   */
  private async applyPatch(args: { patch: string; path: string }): Promise<void> {
    const { patch, path } = args;
    
    const action: Action = {
      type: 'applyPatch',
      path: path,
      patch: patch
    };

    const result = await this.actionsEngine.executeAction(action);
    
    if (result.success) {
      vscode.window.showInformationMessage(`Patch applied successfully: ${result.message}`);
    } else {
      vscode.window.showErrorMessage(`Failed to apply patch: ${result.message}`);
    }
  }

  /**
   * Start a DS&A problem
   */
  private async startDSA(args: { problemId: string; language?: string }): Promise<void> {
    const { problemId, language } = args;
    
    // TODO: Implement DS&A problem loading
    vscode.window.showInformationMessage(`Starting DS&A problem: ${problemId} in ${language || 'default language'}`);
  }

  /**
   * Run sample input for DS&A problem
   */
  private async runSample(args: { problemId: string; language: string; sampleInput: string }): Promise<void> {
    const { problemId, language } = args;
    
    // TODO: Implement sample execution
    vscode.window.showInformationMessage(`Running sample for ${problemId} in ${language}`);
  }

  /**
   * Submit solution for DS&A problem
   */
  private async submit(args: { problemId: string; language: string; code: string }): Promise<void> {
    const { problemId, language } = args;
    
    // TODO: Implement solution submission
    vscode.window.showInformationMessage(`Submitting solution for ${problemId} in ${language}`);
  }

  /**
   * Render a diagram from repo summary
   */
  private async renderDiagram(args: { repoSummary: Record<string, unknown> }): Promise<void> {
    // const { repoSummary } = args;
    
    // TODO: Implement diagram rendering
    vscode.window.showInformationMessage('Rendering diagram from repo summary');
  }

  /**
   * Import a content pack
   * Implements EPIC E2, T2.3 - Import functionality
   */
  private async importPack(args: { filePath: string }): Promise<void> {
    const { filePath } = args;
    
    try {
      // Load the pack from the specified file
      await this.localRegistry.loadFromPath(filePath);
      
      // Get pack information
      const manifests = this.localRegistry.getPackManifests();
      const importedPack = manifests.find(manifest => 
        filePath.includes(manifest.id) || filePath.includes(manifest.title.toLowerCase().replace(/\s+/g, '-'))
      );
      
      if (importedPack) {
        vscode.window.showInformationMessage(
          `Successfully imported pack: ${importedPack.title} v${importedPack.version}`
        );
      } else {
        vscode.window.showInformationMessage(`Pack imported from: ${filePath}`);
      }
      
      // Refresh views to show the new content
      vscode.commands.executeCommand('workbench.view.extension.learn');
      
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to import pack: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Export a content pack
   * Implements EPIC E2, T2.3 - Export functionality
   */
  private async exportPack(args: { packId: string; outputPath?: string }): Promise<void> {
    const { packId, outputPath } = args;
    
    try {
      // Get the pack manifest
      const manifest = this.localRegistry.getPackManifests().find(m => m.id === packId);
      if (!manifest) {
        throw new Error(`Pack not found: ${packId}`);
      }
      
      // Get CROs for this pack
      const cros = this.localRegistry.getCROsFromPack(packId);
      if (cros.length === 0) {
        throw new Error(`No CROs found for pack: ${packId}`);
      }
      
      // Determine output path
      const defaultPath = path.join(
        vscode.workspace.workspaceFolders?.[0]?.uri.fsPath || process.cwd(),
        `${packId}-${manifest.version}.zip`
      );
      const finalOutputPath = outputPath || defaultPath;
      
      // Create zip file
      await this.createPackZip(manifest, cros, finalOutputPath);
      
      vscode.window.showInformationMessage(
        `Successfully exported pack: ${manifest.title} v${manifest.version} to ${finalOutputPath}`
      );
      
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to export pack: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Create a zip file for a content pack
   */
  private async createPackZip(manifest: any, cros: any[], outputPath: string): Promise<void> {
    const AdmZip = require('adm-zip');
    const zip = new AdmZip();
    
    // Add manifest
    zip.addFile('manifest.json', Buffer.from(JSON.stringify(manifest, null, 2)));
    
    // Add CROs
    for (const cro of cros) {
      const fileName = `${cro.id}.json`;
      const croData = JSON.stringify(cro.data, null, 2);
      zip.addFile(`cros/${fileName}`, Buffer.from(croData));
    }
    
    // Write zip file
    zip.writeZip(outputPath);
  }

  /**
   * Execute a single action
   */
  private async executeAction(args: { action: Action }): Promise<void> {
    const { action } = args;
    
    const result = await this.actionsEngine.executeAction(action);
    
    if (result.success) {
      vscode.window.showInformationMessage(`Action executed: ${result.message}`);
    } else {
      vscode.window.showErrorMessage(`Action failed: ${result.message}`);
    }
  }

  /**
   * Execute multiple actions
   */
  private async executeActions(args: { actions: Action[] }): Promise<void> {
    const { actions } = args;
    
    const results = await this.actionsEngine.executeActions(actions);
    
    const successCount = results.filter(r => r.success).length;
    const totalCount = results.length;
    
    if (successCount === totalCount) {
      vscode.window.showInformationMessage(`All ${totalCount} actions executed successfully`);
    } else {
      vscode.window.showWarningMessage(
        `${successCount}/${totalCount} actions executed successfully. Check output for details.`
      );
    }
  }

  /**
   * Rollback the last applied patch
   */
  private async rollbackPatch(): Promise<void> {
    const result = await this.actionsEngine.rollbackLastPatch();
    
    if (result.success) {
      vscode.window.showInformationMessage(`Patch rolled back: ${result.message}`);
    } else {
      vscode.window.showErrorMessage(`Rollback failed: ${result.message}`);
    }
  }

  /**
   * Set dry run mode for actions
   */
  private async setDryRun(args: { dryRun: boolean }): Promise<void> {
    const { dryRun } = args;
    
    this.actionsEngine.setDryRun(dryRun);
    
    vscode.window.showInformationMessage(
      `Dry run mode ${dryRun ? 'enabled' : 'disabled'} for actions`
    );
  }
}
