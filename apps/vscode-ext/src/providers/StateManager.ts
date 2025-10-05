/**
 * State Manager for VS Code Extension
 * Implements EPIC E1, T1.1 - State persisted in context.globalState
 */

import * as vscode from 'vscode';
import { ExtensionState, ExtensionSettings } from '@learn/types';

export class StateManager {
  constructor(private context: vscode.ExtensionContext) {}

  /**
   * Get current extension state
   */
  async getState(): Promise<ExtensionState> {
    const state = this.context.globalState.get<ExtensionState>('extensionState');
    return state || this.getDefaultState();
  }

  /**
   * Update extension state
   */
  async updateState(state: Partial<ExtensionState>): Promise<void> {
    const currentState = await this.getState();
    const newState = { ...currentState, ...state };
    await this.context.globalState.update('extensionState', newState);
  }

  /**
   * Restore state from saved data
   */
  async restoreState(state: ExtensionState): Promise<void> {
    await this.context.globalState.update('extensionState', state);
  }

  /**
   * Set current program
   */
  async setCurrentProgram(programId: string): Promise<void> {
    await this.updateState({ currentProgram: programId });
  }

  /**
   * Set current lesson
   */
  async setCurrentLesson(lessonId: string, programId?: string): Promise<void> {
    const state = await this.getState();
    await this.updateState({ 
      currentLesson: lessonId,
      currentProgram: programId || state.currentProgram
    });
  }

  /**
   * Set current step
   */
  async setCurrentStep(stepId: string): Promise<void> {
    await this.updateState({ currentStep: stepId });
  }

  /**
   * Update step status
   */
  async updateStepStatus(lessonId: string, stepId: string, status: 'pending' | 'completed' | 'failed'): Promise<void> {
    const state = await this.getState();
    const progress = { ...state.progress };
    
    if (!progress[lessonId]) {
      progress[lessonId] = {};
    }
    
    (progress[lessonId] as Record<string, unknown>)[stepId] = status;
    
    await this.updateState({ progress });
  }

  /**
   * Update settings
   */
  async updateSettings(settings: ExtensionSettings): Promise<void> {
    await this.updateState({ settings });
  }

  /**
   * Get settings
   */
  async getSettings(): Promise<ExtensionSettings> {
    const state = await this.getState();
    return state.settings;
  }

  /**
   * Get default state
   */
  private getDefaultState(): ExtensionState {
    return {
      progress: {},
      settings: {
        apiBaseUrl: 'http://localhost:3000',
        telemetryOptIn: false,
        packPaths: ['.learnpack'],
        theme: 'auto',
        language: 'en'
      }
    };
  }
}
