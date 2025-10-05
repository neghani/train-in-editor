/**
 * Program Sync Service
 * Syncs programs from API to local storage
 */

import * as vscode from 'vscode';
import * as fs from 'fs/promises';
import * as path from 'path';
import { ApiClient } from '../utils/ApiClient';
import { LocalRegistry } from './LocalRegistry';

export interface SyncedProgram {
  id: string;
  title: string;
  description: string;
  isLocal: boolean;
  isEnrolled: boolean;
}

export class ProgramSyncService {
  private outputChannel: vscode.OutputChannel;

  constructor(
    private apiClient: ApiClient,
    private localRegistry: LocalRegistry
  ) {
    this.outputChannel = vscode.window.createOutputChannel('Program Sync');
  }

  /**
   * Get all programs (from API and local)
   */
  async getAllPrograms(): Promise<SyncedProgram[]> {
    const programs: SyncedProgram[] = [];

    try {
      // Get programs from API
      const apiResponse = await this.apiClient.getPrograms();
      if (apiResponse.success && apiResponse.data) {
        const apiPrograms = apiResponse.data.programs || [];
        
        for (const program of apiPrograms) {
          const isLocal = this.localRegistry.getCRO(program.id) !== undefined;
          programs.push({
            id: program.id,
            title: program.title,
            description: program.description || '',
            isLocal,
            isEnrolled: false // TODO: Check enrollment status
          });
        }
      }
    } catch (error) {
      this.outputChannel.appendLine(`Failed to fetch programs from API: ${error}`);
    }

    // Add local-only programs
    const localPrograms = this.localRegistry.getCROsByType('Program');
    for (const cro of localPrograms) {
      if (!programs.find(p => p.id === cro.id)) {
        programs.push({
          id: cro.id,
          title: cro.data.title,
          description: cro.data.description || '',
          isLocal: true,
          isEnrolled: false
        });
      }
    }

    return programs;
  }

  /**
   * Download a program from API to local storage
   */
  async downloadProgram(programId: string): Promise<boolean> {
    try {
      this.outputChannel.appendLine(`Downloading program: ${programId}`);
      this.outputChannel.show(true);

      // Get workspace root
      const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
      if (!workspaceRoot) {
        vscode.window.showErrorMessage('No workspace folder found. Please open a folder first.');
        return false;
      }

      // Create packs directory if it doesn't exist
      const packsDir = path.join(workspaceRoot, 'packs');
      await fs.mkdir(packsDir, { recursive: true });

      // Get program content from API
      const programResponse = await this.apiClient.getContent(programId);
      if (!programResponse.success || !programResponse.data) {
        throw new Error('Failed to fetch program from API');
      }

      const programData = programResponse.data as any;
      
      // Create program directory
      const programDir = path.join(packsDir, programId);
      await fs.mkdir(programDir, { recursive: true });

      // Save program.json
      const programFile = path.join(programDir, 'program.json');
      await fs.writeFile(programFile, JSON.stringify(programData.json, null, 2), 'utf8');
      this.outputChannel.appendLine(`✓ Saved program.json`);

      // Get associated lessons
      const lessons = (programData.json as any).syllabus || [];
      for (const module of lessons) {
        for (const lessonId of module.lessons || []) {
          try {
            const lessonResponse = await this.apiClient.getContent(lessonId);
            if (lessonResponse.success && lessonResponse.data) {
              const lessonFile = path.join(programDir, `${lessonId}.json`);
              await fs.writeFile(
                lessonFile,
                JSON.stringify((lessonResponse.data as any).json, null, 2),
                'utf8'
              );
              this.outputChannel.appendLine(`✓ Saved ${lessonId}.json`);
            }
          } catch (error) {
            this.outputChannel.appendLine(`⚠ Failed to download lesson ${lessonId}: ${error}`);
          }
        }
      }

      // Reload the local registry
      await this.localRegistry.loadFromPath(`packs/${programId}`);
      
      this.outputChannel.appendLine(`✅ Successfully downloaded program: ${programId}`);
      vscode.window.showInformationMessage(`Program "${programId}" downloaded successfully!`);
      
      return true;
    } catch (error) {
      this.outputChannel.appendLine(`❌ Failed to download program: ${error}`);
      vscode.window.showErrorMessage(`Failed to download program: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return false;
    }
  }

  /**
   * Enroll in a program
   */
  async enrollProgram(programId: string): Promise<boolean> {
    try {
      // Stubbed user for now
      this.outputChannel.appendLine(`Enrolling in program: ${programId} (with stubbed user)`);
      
      // Check if program is local
      const isLocal = this.localRegistry.getCRO(programId) !== undefined;
      if (!isLocal) {
        const shouldDownload = await vscode.window.showInformationMessage(
          'This program is not available locally. Would you like to download it?',
          'Yes, Download',
          'Cancel'
        );
        
        if (shouldDownload === 'Yes, Download') {
          const downloaded = await this.downloadProgram(programId);
          if (!downloaded) {
            return false;
          }
        } else {
          return false;
        }
      }

      // Call enrollment API (with stubbed auth)
      const response = await this.apiClient.enrollProgram(programId);
      if (response.success) {
        this.outputChannel.appendLine(`✅ Enrolled successfully`);
        vscode.window.showInformationMessage(`Enrolled in program successfully!`);
        return true;
      } else {
        throw new Error(response.message || 'Enrollment failed');
      }
    } catch (error) {
      this.outputChannel.appendLine(`❌ Enrollment failed: ${error}`);
      vscode.window.showErrorMessage(`Enrollment failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return false;
    }
  }

  /**
   * Sync all programs (refresh from API)
   */
  async syncAllPrograms(): Promise<void> {
    return vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: "Syncing Programs",
      cancellable: false
    }, async (progress) => {
      progress.report({ message: "Fetching programs from API..." });
      
      const programs = await this.getAllPrograms();
      const remotePrograms = programs.filter(p => !p.isLocal);
      
      if (remotePrograms.length === 0) {
        vscode.window.showInformationMessage('All programs are up to date!');
        return;
      }

      const message = `Found ${remotePrograms.length} program(s) on the server. Download all?`;
      const choice = await vscode.window.showInformationMessage(
        message,
        'Download All',
        'Choose Programs',
        'Cancel'
      );

      if (choice === 'Download All') {
        for (let i = 0; i < remotePrograms.length; i++) {
          progress.report({
            message: `Downloading ${i + 1}/${remotePrograms.length}: ${remotePrograms[i].title}`,
            increment: (100 / remotePrograms.length)
          });
          await this.downloadProgram(remotePrograms[i].id);
        }
        vscode.window.showInformationMessage('All programs synced successfully!');
      } else if (choice === 'Choose Programs') {
        const selected = await vscode.window.showQuickPick(
          remotePrograms.map(p => ({
            label: p.title,
            description: p.description,
            detail: `ID: ${p.id}`,
            programId: p.id
          })),
          {
            placeHolder: 'Select programs to download',
            canPickMany: true
          }
        );

        if (selected && selected.length > 0) {
          for (let i = 0; i < selected.length; i++) {
            progress.report({
              message: `Downloading ${i + 1}/${selected.length}: ${selected[i].label}`,
              increment: (100 / selected.length)
            });
            await this.downloadProgram(selected[i].programId);
          }
          vscode.window.showInformationMessage(`Downloaded ${selected.length} program(s) successfully!`);
        }
      }
    });
  }

  /**
   * Generate a new program using AI
   */
  async generateProgram(topic: string): Promise<boolean> {
    try {
      this.outputChannel.appendLine(`Generating program for: ${topic}`);
      this.outputChannel.show(true);

      return await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: "Generating Learning Program",
        cancellable: false
      }, async (progress) => {
        progress.report({ message: "Creating program outline with AI...", increment: 10 });

        // Call API to generate program
        const response = await this.apiClient.generateProgram(topic);
        
        if (!response.success || !response.data) {
          throw new Error(response.message || 'Failed to generate program');
        }

        const { program, lessons } = response.data;
        this.outputChannel.appendLine(`✓ Generated program: ${program.title}`);
        this.outputChannel.appendLine(`✓ Generated ${lessons.length} lessons`);

        progress.report({ message: `Saving program and ${lessons.length} lessons...`, increment: 30 });

        // Get workspace root
        const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
        if (!workspaceRoot) {
          throw new Error('No workspace folder found. Please open a folder first.');
        }

        // Create packs directory
        const packsDir = path.join(workspaceRoot, 'packs');
        await fs.mkdir(packsDir, { recursive: true });

        // Create program directory
        const programDir = path.join(packsDir, program.id);
        await fs.mkdir(programDir, { recursive: true });

        progress.report({ message: "Saving program...", increment: 20 });

        // Save program.json
        const programFile = path.join(programDir, 'program.json');
        await fs.writeFile(programFile, JSON.stringify(program, null, 2), 'utf8');
        this.outputChannel.appendLine(`✓ Saved program.json`);

        progress.report({ message: "Saving lessons...", increment: 20 });

        // Save each lesson
        for (const lesson of lessons) {
          const lessonFile = path.join(programDir, `${lesson.id}.json`);
          const lessonCRO = {
            id: lesson.id,
            type: 'Lesson',
            programId: program.id,
            ...lesson
          };
          await fs.writeFile(lessonFile, JSON.stringify(lessonCRO, null, 2), 'utf8');
          this.outputChannel.appendLine(`✓ Saved ${lesson.id}.json`);
        }

        progress.report({ message: "Refreshing local registry...", increment: 15 });

        // Reload the local registry
        await this.localRegistry.loadFromPath(`packs/${program.id}`);
        
        this.outputChannel.appendLine(`✅ Successfully generated and saved program: ${program.id}`);
        
        progress.report({ message: "Complete!", increment: 5 });
        
        vscode.window.showInformationMessage(
          `🎉 Generated program "${program.title}" with ${lessons.length} lessons!`,
          'Start Learning'
        ).then(choice => {
          if (choice === 'Start Learning') {
            vscode.commands.executeCommand('learn.selectProgram', { programId: program.id });
          }
        });
        
        return true;
      });
    } catch (error) {
      this.outputChannel.appendLine(`❌ Failed to generate program: ${error}`);
      vscode.window.showErrorMessage(
        `Failed to generate program: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
      return false;
    }
  }

  dispose() {
    this.outputChannel.dispose();
  }
}

