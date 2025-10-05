/**
 * UI Webview Types
 * Based on implementation_plan.md EPIC E1, T1.2 specifications
 */

import { CRO, Lesson, DSAProblem, KnowledgeCheck } from '@learn/schemas';

// Webview Panel Types
export type WebviewPanelType = 'lesson-player' | 'quiz' | 'dsa-runner' | 'references';

// Message Types
export interface WebviewMessage {
  type: string;
  payload: unknown;
}

export interface WebviewResponse {
  type: string;
  success: boolean;
  data?: unknown;
  error?: string;
}

// Panel Props
export interface LessonPlayerProps {
  lesson: Lesson;
  currentStep?: string;
  onStepChange: (stepId: string) => void;
  onCheckRun: (stepId: string) => Promise<boolean>;
  onNextStep: () => void;
}

export interface QuizProps {
  questions: KnowledgeCheck[];
  onAnswer: (questionId: string, answer: string | number) => void;
  onSubmit: () => void;
  timeLimit?: number;
}

export interface DSARunnerProps {
  problem: DSAProblem;
  language: string;
  onLanguageChange: (lang: string) => void;
  onRunSample: (input: string) => Promise<unknown>;
  onSubmit: (code: string) => Promise<unknown>;
}

export interface ReferencesProps {
  references: Array<{
    title: string;
    url: string;
    content?: string;
  }>;
  onReferenceClick: (url: string) => void;
}

// Theme Types
export interface Theme {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    success: string;
    warning: string;
    error: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  typography: {
    fontFamily: string;
    fontSize: {
      xs: string;
      sm: string;
      md: string;
      lg: string;
      xl: string;
    };
  };
}

// State Types
export interface WebviewState {
  currentPanel: WebviewPanelType | null;
  currentLesson: Lesson | null;
  currentProblem: DSAProblem | null;
  theme: Theme;
  isLoading: boolean;
  error: string | null;
}

// Action Types
export type WebviewAction = 
  | { type: 'SET_PANEL'; payload: WebviewPanelType | null }
  | { type: 'SET_LESSON'; payload: Lesson | null }
  | { type: 'SET_PROBLEM'; payload: DSAProblem | null }
  | { type: 'SET_THEME'; payload: Theme }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

// VS Code API Types
export interface VSCodeAPI {
  postMessage: (message: WebviewMessage) => void;
  setState: (state: unknown) => void;
  getState: () => unknown;
}

// Component Props
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface ButtonProps extends BaseComponentProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  onClick?: () => void;
  loading?: boolean;
}

export interface InputProps extends BaseComponentProps {
  type?: 'text' | 'email' | 'password' | 'number';
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  error?: string;
}

export interface CardProps extends BaseComponentProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export interface ProgressProps extends BaseComponentProps {
  value: number;
  max?: number;
  label?: string;
  showPercentage?: boolean;
}

export interface CodeBlockProps extends BaseComponentProps {
  language: string;
  code: string;
  showLineNumbers?: boolean;
  maxHeight?: string;
}

export interface StatusProps extends BaseComponentProps {
  status: 'success' | 'warning' | 'error' | 'info';
  message: string;
  details?: string;
}
