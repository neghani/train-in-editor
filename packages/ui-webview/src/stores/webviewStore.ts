/**
 * Webview Store using Zustand
 * Implements EPIC E1, T1.2 - Message passing, theme-aware, resize-safe
 */

import { create } from 'zustand';
import { WebviewState, WebviewAction, WebviewPanelType, Theme, Lesson, DSAProblem } from '../types';

// Default theme (will be updated based on VS Code theme)
const defaultTheme: Theme = {
  colors: {
    primary: '#007acc',
    secondary: '#6c757d',
    background: '#ffffff',
    surface: '#f8f9fa',
    text: '#212529',
    textSecondary: '#6c757d',
    border: '#dee2e6',
    success: '#28a745',
    warning: '#ffc107',
    error: '#dc3545'
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px'
  },
  typography: {
    fontFamily: 'var(--vscode-font-family)',
    fontSize: {
      xs: '11px',
      sm: '12px',
      md: '13px',
      lg: '14px',
      xl: '16px'
    }
  }
};

interface WebviewStore extends WebviewState {
  // Actions
  setPanel: (panel: WebviewPanelType | null) => void;
  setLesson: (lesson: Lesson | null) => void;
  setProblem: (problem: DSAProblem | null) => void;
  setTheme: (theme: Theme) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useWebviewStore = create<WebviewStore>((set) => ({
  // Initial state
  currentPanel: null,
  currentLesson: null,
  currentProblem: null,
  theme: defaultTheme,
  isLoading: false,
  error: null,

  // Actions
  setPanel: (panel) => set({ currentPanel: panel }),
  setLesson: (lesson) => set({ currentLesson: lesson }),
  setProblem: (problem) => set({ currentProblem: problem }),
  setTheme: (theme) => set({ theme }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  reset: () => set({
    currentPanel: null,
    currentLesson: null,
    currentProblem: null,
    theme: defaultTheme,
    isLoading: false,
    error: null
  })
}));
