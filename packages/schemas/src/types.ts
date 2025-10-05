/**
 * Content Resource Object (CRO) Types
 * Based on implementation_plan.md EPIC E2 specifications
 */

export type CROType = 'Program' | 'Lesson' | 'Quiz' | 'DSAProblem' | 'Assessment' | 'Reference';

export interface BaseCRO {
  id: string;
  type: CROType;
  version: string;
  title: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Program extends BaseCRO {
  type: 'Program';
  lessons: string[]; // Array of lesson IDs
  prerequisites?: string[];
  estimated_duration?: number; // in minutes
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
}

export interface LessonStep {
  id: string;
  kind: 'instruction' | 'task';
  text: string;
  actions?: Action[];
  checks?: Check[];
}

export interface Action {
  type: 'cmd' | 'open' | 'insert' | 'applyPatch';
  cmd?: string;
  path?: string;
  content?: string;
  patch?: string;
}

export interface Check {
  type: 'cmd' | 'ast' | 'http' | 'file';
  cmd?: string;
  path?: string;
  pattern?: string;
  expect?: string | number;
  url?: string;
  method?: 'GET' | 'POST';
  body?: unknown;
  status?: number;
}

export interface KnowledgeCheck {
  id: string;
  kind: 'mcq' | 'short-answer' | 'code';
  prompt: string;
  choices?: string[];
  answerIndex?: number;
  answer?: string;
  rationale?: string;
}

export interface Reference {
  title: string;
  url: string;
  author?: string;
  license?: string;
  date?: string;
}

export interface Lesson extends BaseCRO {
  type: 'Lesson';
  steps: LessonStep[];
  knowledgeChecks: KnowledgeCheck[];
  references: Reference[];
  prerequisites?: string[];
  estimated_duration?: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

export interface Quiz extends BaseCRO {
  type: 'Quiz';
  questions: KnowledgeCheck[];
  time_limit?: number; // in minutes
  passing_score: number; // percentage
  attempts_allowed?: number;
}

export interface DSAProblem extends BaseCRO {
  type: 'DSAProblem';
  statement: string;
  langs: string[]; // ['ts', 'py', 'java', 'cpp']
  io: {
    input: string;
    output: string;
  };
  examples: Array<{
    in: string;
    out: string;
    explanation?: string;
  }>;
  tests: {
    public: Array<{
      in: string;
      out: string;
    }>;
    private: string[]; // Test descriptions
  };
  checker: {
    type: 'ioequality' | 'custom';
    function?: string;
  };
  rubric: Array<{
    metric: 'time' | 'space' | 'correctness';
    target: string; // e.g., "O(n)", "O(1)", "100%"
    weight?: number;
  }>;
  references: Reference[];
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface Assessment extends BaseCRO {
  type: 'Assessment';
  problems: string[]; // Array of DSA problem IDs
  time_limit: number; // in minutes
  passing_score: number; // percentage
  attempts_allowed: number;
  integrity_checks: boolean;
}

export interface ReferenceCRO extends BaseCRO {
  type: 'Reference';
  url: string;
  author?: string;
  date?: string;
  license: string;
  concepts: Array<{
    k: string; // key
    v: string; // value/description
  }>;
  quotes: Array<{
    q: string; // quote
    source: string; // source location
  }>;
  embedding?: number[]; // Vector embedding
}

export type CRO = Program | Lesson | Quiz | DSAProblem | Assessment | ReferenceCRO;

// Validation result types
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export interface ValidationError {
  path: string;
  message: string;
  data?: unknown;
}

// Version validation
export interface VersionInfo {
  major: number;
  minor: number;
  patch: number;
  prerelease?: string;
  build?: string;
}
