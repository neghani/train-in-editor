/**
 * View Provider for VS Code Extension
 * Implements EPIC E1, T1.1 - Views render data from LocalRegistry
 */

import * as vscode from 'vscode';
import { StateManager } from './StateManager';
import { ApiClient } from '../utils/ApiClient';
import { LocalRegistry } from '../services/LocalRegistry';

export class ViewProvider {
  constructor(
    private stateManager: StateManager,
    private _apiClient: ApiClient,
    private localRegistry: LocalRegistry
  ) {}

  /**
   * Create Programs view provider
   * AC: Views render mock data
   */
  createProgramsProvider(): vscode.TreeDataProvider<ProgramItem> {
    return {
      getTreeItem: (element: ProgramItem) => element,
      getChildren: async (element?: ProgramItem) => {
        if (!element) {
          // Return root level programs
          return this.getPrograms();
        }
        return [];
      }
    };
  }

  /**
   * Create Lessons view provider
   */
  createLessonsProvider(): vscode.TreeDataProvider<LessonItem> {
    return {
      getTreeItem: (element: LessonItem) => element,
      getChildren: async (element?: LessonItem) => {
        if (!element) {
          // Return lessons for current program
          const state = await this.stateManager.getState();
          if (state.currentProgram) {
            return this.getLessons(state.currentProgram);
          }
          return [];
        }
        return [];
      }
    };
  }

  /**
   * Create Progress view provider
   */
  createProgressProvider(): vscode.TreeDataProvider<ProgressItem> {
    return {
      getTreeItem: (element: ProgressItem) => element,
      getChildren: async (element?: ProgressItem) => {
        if (!element) {
          // Return progress summary
          return this.getProgressSummary();
        }
        return [];
      }
    };
  }

  /**
   * Create DS&A view provider
   */
  createDSAProvider(): vscode.TreeDataProvider<DSAItem> {
    return {
      getTreeItem: (element: DSAItem) => element,
      getChildren: async (element?: DSAItem) => {
        if (!element) {
          // Return DS&A problems
          return this.getDSAProblems();
        }
        return [];
      }
    };
  }

  /**
   * Get programs data from LocalRegistry
   * AC: Views render data from LocalRegistry
   */
  private async getPrograms(): Promise<ProgramItem[]> {
    const programCROs = this.localRegistry.getCROsByType('Program');
    const state = await this.stateManager.getState();
    
    // If no programs loaded, provide mock data
    if (programCROs.length === 0) {
      return [
        new ProgramItem(
          'fullstack-essentials',
          'Fullstack Development Essentials',
          'Complete guide to modern fullstack development with Git, GitHub, and DS&A fundamentals',
          'beginner',
          0.0
        ),
        new ProgramItem(
          'dsa-fundamentals',
          'Data Structures & Algorithms Fundamentals',
          'Master core data structures and algorithms concepts',
          'intermediate',
          0.0
        )
      ];
    }
    
    return programCROs.map(cro => {
      const program = cro.data as any; // Type assertion for Program CRO
      const progress = this.calculateProgramProgress(program.id, state.progress);
      
      return new ProgramItem(
        program.id,
        program.title,
        program.description || '',
        program.difficulty || 'beginner',
        progress
      );
    });
  }

  /**
   * Get lessons data from LocalRegistry
   */
  private async getLessons(programId: string): Promise<LessonItem[]> {
    // Get the program CRO to find its lessons
    const programCRO = this.localRegistry.getCRO(programId);
    if (!programCRO || programCRO.type !== 'Program') {
      // Return mock lessons if no program found
      return [
        new LessonItem('git-101', 'Git Basics', 'not-started'),
        new LessonItem('github-flow', 'GitHub Workflow', 'not-started'),
        new LessonItem('dsa-two-sum', 'Two Sum Problem', 'not-started')
      ];
    }

    const program = programCRO.data as any; // Type assertion for Program CRO
    const lessonIds = program.lessons || [];
    const state = await this.stateManager.getState();
    
    return lessonIds.map((lessonId: string) => {
      const lessonCRO = this.localRegistry.getCRO(lessonId);
      if (!lessonCRO || lessonCRO.type !== 'Lesson') {
        return new LessonItem(lessonId, `Unknown Lesson (${lessonId})`, 'not-started');
      }

      const lesson = lessonCRO.data as any; // Type assertion for Lesson CRO
      const status = this.calculateLessonStatus(lessonId, state.progress);
      
      return new LessonItem(
        lesson.id,
        lesson.title,
        status
      );
    });
  }

  /**
   * Get mock progress data
   */
  private async getProgressSummary(): Promise<ProgressItem[]> {
    const state = await this.stateManager.getState();
    
    return [
      new ProgressItem('overall', 'Overall Progress', `${Object.keys(state.progress).length} lessons completed`),
      new ProgressItem('current-program', 'Current Program', state.currentProgram || 'None selected'),
      new ProgressItem('time-spent', 'Time Spent', '2h 30m'),
      new ProgressItem('badges', 'Badges Earned', '3 badges')
    ];
  }

  /**
   * Get DS&A problems from LocalRegistry
   */
  private async getDSAProblems(): Promise<DSAItem[]> {
    const dsaCROs = this.localRegistry.getCROsByType('DSAProblem');
    const state = await this.stateManager.getState();
    
    // If no DS&A problems loaded, provide mock data
    if (dsaCROs.length === 0) {
      return [
        new DSAItem('two-sum', 'Two Sum', 'easy', 'not-started'),
        new DSAItem('valid-parentheses', 'Valid Parentheses', 'easy', 'not-started'),
        new DSAItem('merge-intervals', 'Merge Intervals', 'medium', 'not-started'),
        new DSAItem('longest-substring', 'Longest Substring Without Repeating Characters', 'medium', 'not-started')
      ];
    }
    
    return dsaCROs.map(cro => {
      const problem = cro.data as any; // Type assertion for DSAProblem CRO
      const status = this.calculateDSAStatus(problem.id, state.progress);
      
      return new DSAItem(
        problem.id,
        problem.title,
        this.mapDifficulty(problem.difficulty),
        status
      );
    });
  }

  /**
   * Calculate program progress based on completed lessons
   */
  private calculateProgramProgress(programId: string, progress: Record<string, unknown>): number {
    // This is a simplified calculation - in a real implementation,
    // you'd track lesson completion more granularly
    const programProgress = progress[programId] as Record<string, unknown> || {};
    const completedLessons = Object.values(programProgress).filter(status => status === 'completed').length;
    const totalLessons = 3; // This would come from the program CRO
    
    return totalLessons > 0 ? completedLessons / totalLessons : 0;
  }

  /**
   * Calculate lesson status based on progress
   */
  private calculateLessonStatus(lessonId: string, progress: Record<string, unknown>): 'not-started' | 'in-progress' | 'completed' {
    const lessonProgress = progress[lessonId] as Record<string, unknown> || {};
    const hasCompletedSteps = Object.values(lessonProgress).some(status => status === 'completed');
    const allStepsCompleted = Object.values(lessonProgress).every(status => status === 'completed');
    
    if (allStepsCompleted) return 'completed';
    if (hasCompletedSteps) return 'in-progress';
    return 'not-started';
  }

  /**
   * Calculate DS&A problem status
   */
  private calculateDSAStatus(problemId: string, progress: Record<string, unknown>): 'not-started' | 'in-progress' | 'completed' {
    const problemProgress = progress[problemId] as Record<string, unknown> || {};
    const status = problemProgress['status'] as string;
    
    switch (status) {
      case 'completed': return 'completed';
      case 'in-progress': return 'in-progress';
      default: return 'not-started';
    }
  }

  /**
   * Map difficulty string to DSAItem difficulty
   */
  private mapDifficulty(difficulty: string): 'easy' | 'medium' | 'hard' {
    switch (difficulty?.toLowerCase()) {
      case 'easy':
      case 'beginner':
        return 'easy';
      case 'medium':
      case 'intermediate':
        return 'medium';
      case 'hard':
      case 'advanced':
        return 'hard';
      default:
        return 'easy';
    }
  }
}

// Tree item classes
class ProgramItem extends vscode.TreeItem {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly description: string,
    public readonly difficulty: string,
    public readonly progress: number
  ) {
    super(title, vscode.TreeItemCollapsibleState.None);
    this.tooltip = `${title} - ${description}`;
    this.description = `${Math.round(progress * 100)}% complete`;
    this.contextValue = 'program';
  }
}

class LessonItem extends vscode.TreeItem {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly status: 'not-started' | 'in-progress' | 'completed'
  ) {
    super(title, vscode.TreeItemCollapsibleState.None);
    this.tooltip = `${title} - ${status}`;
    this.contextValue = 'lesson';
    
    // Set icon based on status
    switch (status) {
      case 'completed':
        this.iconPath = new vscode.ThemeIcon('check');
        break;
      case 'in-progress':
        this.iconPath = new vscode.ThemeIcon('play');
        break;
      default:
        this.iconPath = new vscode.ThemeIcon('circle-outline');
    }
  }
}

class ProgressItem extends vscode.TreeItem {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly description: string
  ) {
    super(title, vscode.TreeItemCollapsibleState.None);
    this.tooltip = `${title}: ${description}`;
    this.contextValue = 'progress';
  }
}

class DSAItem extends vscode.TreeItem {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly difficulty: 'easy' | 'medium' | 'hard',
    public readonly status: 'not-started' | 'in-progress' | 'completed'
  ) {
    super(title, vscode.TreeItemCollapsibleState.None);
    this.tooltip = `${title} - ${difficulty} - ${status}`;
    this.description = difficulty;
    this.contextValue = 'dsa-problem';
    
    // Set icon based on difficulty
    switch (difficulty) {
      case 'easy':
        this.iconPath = new vscode.ThemeIcon('circle');
        break;
      case 'medium':
        this.iconPath = new vscode.ThemeIcon('circle-filled');
        break;
      case 'hard':
        this.iconPath = new vscode.ThemeIcon('circle-filled');
        break;
    }
  }
}
