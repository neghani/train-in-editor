/**
 * Actions Engine for Lesson Steps
 * Implements EPIC E4, T4.1 - Actions engine with open, insert, run, applyPatch
 * 
 * Features:
 * - Dry-run mode for safe testing
 * - Rollback capability for patches
 * - File system operations with validation
 * - Command execution with timeouts
 * - Patch application with unified diff support
 */

import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { Action } from '@learn/schemas';

const execAsync = promisify(exec);

export interface ActionResult {
  success: boolean;
  message: string;
  data?: unknown;
  error?: string;
}

export interface ActionContext {
  workspaceRoot: string;
  dryRun: boolean;
  timeout: number; // in milliseconds
}

export class ActionsEngine {
  private context: ActionContext;
  private patchHistory: Array<{ path: string; originalContent: string; timestamp: number }> = [];

  constructor(context: ActionContext) {
    this.context = context;
  }

  /**
   * Execute a single action
   * AC: Dry-run mode; rollback of last patch
   */
  async executeAction(action: Action): Promise<ActionResult> {
    try {
      switch (action.type) {
        case 'open':
          return await this.executeOpen(action);
        case 'insert':
          return await this.executeInsert(action);
        case 'cmd':
          return await this.executeCommand(action);
        case 'applyPatch':
          return await this.executeApplyPatch(action);
        default:
          return {
            success: false,
            message: `Unknown action type: ${action.type}`,
            error: 'UNKNOWN_ACTION_TYPE'
          };
      }
    } catch (error) {
      return {
        success: false,
        message: `Action execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error: 'EXECUTION_ERROR'
      };
    }
  }

  /**
   * Execute multiple actions in sequence
   */
  async executeActions(actions: Action[]): Promise<ActionResult[]> {
    const results: ActionResult[] = [];
    
    for (const action of actions) {
      const result = await this.executeAction(action);
      results.push(result);
      
      // Stop on first failure unless it's a non-critical action
      if (!result.success && action.type !== 'cmd') {
        break;
      }
    }
    
    return results;
  }

  /**
   * Open a file in VS Code
   * AC: Opens file in editor, creates if doesn't exist
   */
  private async executeOpen(action: Action): Promise<ActionResult> {
    if (!action.path) {
      return {
        success: false,
        message: 'Path is required for open action',
        error: 'MISSING_PATH'
      };
    }

    const filePath = this.resolvePath(action.path);
    
    if (this.context.dryRun) {
      return {
        success: true,
        message: `[DRY RUN] Would open file: ${filePath}`,
        data: { path: filePath }
      };
    }

    try {
      // Ensure directory exists
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // Create file if it doesn't exist
      if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, '');
      }

      // Open file in VS Code
      const document = await vscode.workspace.openTextDocument(filePath);
      await vscode.window.showTextDocument(document);

      return {
        success: true,
        message: `Opened file: ${path.basename(filePath)}`,
        data: { path: filePath }
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to open file: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error: 'OPEN_FAILED'
      };
    }
  }

  /**
   * Insert content into a file
   * AC: Inserts content at specified position or end of file
   */
  private async executeInsert(action: Action): Promise<ActionResult> {
    if (!action.path || !action.content) {
      return {
        success: false,
        message: 'Path and content are required for insert action',
        error: 'MISSING_PARAMS'
      };
    }

    const filePath = this.resolvePath(action.path);
    
    if (this.context.dryRun) {
      return {
        success: true,
        message: `[DRY RUN] Would insert content into: ${filePath}`,
        data: { path: filePath, content: action.content }
      };
    }

    try {
      // Read existing content
      let existingContent = '';
      if (fs.existsSync(filePath)) {
        existingContent = fs.readFileSync(filePath, 'utf8');
      }

      // Insert content
      const newContent = existingContent + action.content;
      
      // Backup original content for rollback
      this.patchHistory.push({
        path: filePath,
        originalContent: existingContent,
        timestamp: Date.now()
      });

      // Write new content
      fs.writeFileSync(filePath, newContent, 'utf8');

      return {
        success: true,
        message: `Inserted content into: ${path.basename(filePath)}`,
        data: { path: filePath, insertedLength: action.content.length }
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to insert content: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error: 'INSERT_FAILED'
      };
    }
  }

  /**
   * Execute a command
   * AC: Runs command with timeout, returns output
   */
  private async executeCommand(action: Action): Promise<ActionResult> {
    if (!action.cmd) {
      return {
        success: false,
        message: 'Command is required for cmd action',
        error: 'MISSING_COMMAND'
      };
    }

    if (this.context.dryRun) {
      return {
        success: true,
        message: `[DRY RUN] Would execute command: ${action.cmd}`,
        data: { command: action.cmd }
      };
    }

    try {
      const { stdout, stderr } = await execAsync(action.cmd, {
        cwd: this.context.workspaceRoot,
        timeout: this.context.timeout
      });

      return {
        success: true,
        message: `Command executed successfully`,
        data: { 
          command: action.cmd,
          stdout: stdout.trim(),
          stderr: stderr.trim()
        }
      };
    } catch (error: any) {
      return {
        success: false,
        message: `Command failed: ${error.message}`,
        error: 'COMMAND_FAILED',
        data: { 
          command: action.cmd,
          exitCode: error.code,
          stderr: error.stderr
        }
      };
    }
  }

  /**
   * Apply a patch to a file
   * AC: Applies unified diff patch, supports rollback
   */
  private async executeApplyPatch(action: Action): Promise<ActionResult> {
    if (!action.path || !action.patch) {
      return {
        success: false,
        message: 'Path and patch are required for applyPatch action',
        error: 'MISSING_PARAMS'
      };
    }

    const filePath = this.resolvePath(action.path);
    
    if (this.context.dryRun) {
      return {
        success: true,
        message: `[DRY RUN] Would apply patch to: ${filePath}`,
        data: { path: filePath, patch: action.patch }
      };
    }

    try {
      // Read existing content
      let existingContent = '';
      if (fs.existsSync(filePath)) {
        existingContent = fs.readFileSync(filePath, 'utf8');
      }

      // Backup original content for rollback
      this.patchHistory.push({
        path: filePath,
        originalContent: existingContent,
        timestamp: Date.now()
      });

      // Apply patch
      const patchedContent = this.applyUnifiedDiff(existingContent, action.patch);
      
      // Write patched content
      fs.writeFileSync(filePath, patchedContent, 'utf8');

      return {
        success: true,
        message: `Applied patch to: ${path.basename(filePath)}`,
        data: { path: filePath, patchSize: action.patch.length }
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to apply patch: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error: 'PATCH_FAILED'
      };
    }
  }

  /**
   * Rollback the last applied patch
   * AC: Rollback of last patch
   */
  async rollbackLastPatch(): Promise<ActionResult> {
    if (this.patchHistory.length === 0) {
      return {
        success: false,
        message: 'No patches to rollback',
        error: 'NO_PATCHES'
      };
    }

    const lastPatch = this.patchHistory.pop()!;
    
    if (this.context.dryRun) {
      return {
        success: true,
        message: `[DRY RUN] Would rollback patch for: ${lastPatch.path}`,
        data: { path: lastPatch.path }
      };
    }

    try {
      fs.writeFileSync(lastPatch.path, lastPatch.originalContent, 'utf8');
      
      return {
        success: true,
        message: `Rolled back patch for: ${path.basename(lastPatch.path)}`,
        data: { path: lastPatch.path }
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to rollback patch: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error: 'ROLLBACK_FAILED'
      };
    }
  }

  /**
   * Get patch history
   */
  getPatchHistory(): Array<{ path: string; timestamp: number }> {
    return this.patchHistory.map(p => ({
      path: p.path,
      timestamp: p.timestamp
    }));
  }

  /**
   * Clear patch history
   */
  clearPatchHistory(): void {
    this.patchHistory = [];
  }

  /**
   * Resolve relative path to absolute path
   */
  private resolvePath(relativePath: string): string {
    if (path.isAbsolute(relativePath)) {
      return relativePath;
    }
    return path.resolve(this.context.workspaceRoot, relativePath);
  }

  /**
   * Apply unified diff patch to content
   * Simplified implementation - in production, use a proper diff library
   */
  private applyUnifiedDiff(content: string, patch: string): string {
    const lines = content.split('\n');
    const patchLines = patch.split('\n');
    
    let result: string[] = [];
    let i = 0;
    let patchIndex = 0;
    
    while (i < lines.length && patchIndex < patchLines.length) {
      const patchLine = patchLines[patchIndex];
      
      if (patchLine.startsWith('@@')) {
        // Parse hunk header
        const match = patchLine.match(/@@ -(\d+),?(\d*) \+(\d+),?(\d*) @@/);
        if (match) {
          const oldStart = parseInt(match[1]) - 1;
          const oldCount = parseInt(match[2]) || 1;
          const newStart = parseInt(match[3]) - 1;
          const newCount = parseInt(match[4]) || 1;
          
          // Skip to the old start line
          while (i < oldStart && i < lines.length) {
            result.push(lines[i]);
            i++;
          }
          
          // Process hunk
          patchIndex++;
          let addedLines = 0;
          
          while (patchIndex < patchLines.length && addedLines < newCount) {
            const line = patchLines[patchIndex];
            
            if (line.startsWith('+')) {
              // Add line
              result.push(line.substring(1));
              addedLines++;
            } else if (line.startsWith('-')) {
              // Remove line
              i++;
            } else if (line.startsWith(' ')) {
              // Keep line
              result.push(lines[i]);
              i++;
              addedLines++;
            }
            
            patchIndex++;
          }
        }
      } else {
        patchIndex++;
      }
    }
    
    // Add remaining lines
    while (i < lines.length) {
      result.push(lines[i]);
      i++;
    }
    
    return result.join('\n');
  }

  /**
   * Set dry run mode
   */
  setDryRun(dryRun: boolean): void {
    this.context.dryRun = dryRun;
  }

  /**
   * Set timeout for commands
   */
  setTimeout(timeout: number): void {
    this.context.timeout = timeout;
  }

  /**
   * Get current context
   */
  getContext(): ActionContext {
    return { ...this.context };
  }
}

/**
 * Create a new ActionsEngine instance
 */
export function createActionsEngine(workspaceRoot: string, options: {
  dryRun?: boolean;
  timeout?: number;
} = {}): ActionsEngine {
  return new ActionsEngine({
    workspaceRoot,
    dryRun: options.dryRun || false,
    timeout: options.timeout || 30000 // 30 seconds default
  });
}
