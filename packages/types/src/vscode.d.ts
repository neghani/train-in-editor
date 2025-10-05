/**
 * VS Code Extension Types
 * Based on implementation_plan.md VS Code commands and context keys
 */
export type VSCodeCommand = 'learn.generateProgram' | 'learn.syncPrograms' | 'learn.selectProgram' | 'learn.startLesson' | 'learn.runCheck' | 'learn.nextStep' | 'learn.askCoach' | 'learn.applyPatch' | 'learn.startDSA' | 'learn.runSample' | 'learn.submit' | 'learn.renderDiagram' | 'learn.importPack' | 'learn.exportPack' | 'learn.executeAction' | 'learn.executeActions' | 'learn.rollbackPatch' | 'learn.setDryRun';
export type VSCodeContext = 'learn.hasProgram' | 'learn.inLesson' | 'learn.canSubmit' | 'learn.inAssessment';
export interface SelectProgramArgs {
    programId: string;
}
export interface StartLessonArgs {
    lessonId: string;
    programId?: string;
}
export interface RunCheckArgs {
    stepId: string;
    lessonId: string;
}
export interface NextStepArgs {
    lessonId: string;
    currentStepId: string;
}
export interface AskCoachArgs {
    question: string;
    context?: {
        lessonId?: string;
        stepId?: string;
        error?: string;
    };
}
export interface ApplyPatchArgs {
    patch: string;
    path: string;
}
export interface StartDSAArgs {
    problemId: string;
    language?: string;
}
export interface RunSampleArgs {
    problemId: string;
    language: string;
    sampleInput: string;
}
export interface SubmitArgs {
    problemId: string;
    language: string;
    code: string;
}
export interface RenderDiagramArgs {
    repoSummary: Record<string, unknown>;
}
export interface ImportPackArgs {
    filePath: string;
}
export interface ExportPackArgs {
    packId: string;
    outputPath?: string;
}
export interface ExecuteActionArgs {
    action: {
        type: 'open' | 'insert' | 'cmd' | 'applyPatch';
        path?: string;
        content?: string;
        cmd?: string;
        patch?: string;
    };
}
export interface ExecuteActionsArgs {
    actions: Array<{
        type: 'open' | 'insert' | 'cmd' | 'applyPatch';
        path?: string;
        content?: string;
        cmd?: string;
        patch?: string;
    }>;
}
export interface RollbackPatchArgs {
}
export interface SetDryRunArgs {
    dryRun: boolean;
}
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
export interface ExtensionState {
    currentProgram?: string;
    currentLesson?: string;
    currentStep?: string;
    progress: Record<string, unknown>;
    settings: ExtensionSettings;
}
export interface ExtensionSettings {
    apiBaseUrl: string;
    telemetryOptIn: boolean;
    packPaths: string[];
    theme: 'light' | 'dark' | 'auto';
    language: string;
}
export interface ProgramsViewData {
    programs: Array<{
        id: string;
        title: string;
        description: string;
        difficulty: string;
        progress: number;
        enrolled: boolean;
    }>;
}
export interface LessonsViewData {
    lessons: Array<{
        id: string;
        title: string;
        status: 'not-started' | 'in-progress' | 'completed';
        steps: Array<{
            id: string;
            title: string;
            status: 'pending' | 'completed' | 'failed';
        }>;
    }>;
}
export interface ProgressViewData {
    overall: {
        programsCompleted: number;
        lessonsCompleted: number;
        timeSpent: number;
        badges: string[];
    };
    currentProgram?: {
        id: string;
        title: string;
        progress: number;
        nextLesson?: string;
    };
}
export interface DSAViewData {
    problems: Array<{
        id: string;
        title: string;
        difficulty: 'easy' | 'medium' | 'hard';
        status: 'not-started' | 'in-progress' | 'completed';
        languages: string[];
    }>;
    currentProblem?: {
        id: string;
        title: string;
        statement: string;
        examples: Array<{
            input: string;
            output: string;
        }>;
        languages: string[];
    };
}
export interface ExtensionEvent {
    type: 'lesson_started' | 'lesson_completed' | 'check_failed' | 'hint_viewed' | 'dsa_submit';
    timestamp: string;
    data: Record<string, unknown>;
}
export interface ExtensionConfig {
    commands: VSCodeCommand[];
    contexts: VSCodeContext[];
    views: Array<{
        id: string;
        name: string;
        when?: string;
    }>;
    settings: Array<{
        key: string;
        type: 'string' | 'boolean' | 'array';
        default: unknown;
    }>;
}
//# sourceMappingURL=vscode.d.ts.map