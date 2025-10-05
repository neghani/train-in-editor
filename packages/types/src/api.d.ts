/**
 * API Types for Train-in-Editor
 * Based on implementation_plan.md API contracts
 */
export interface OTPRequest {
    email: string;
}
export interface OTPResponse {
    ok: boolean;
    message?: string;
}
export interface VerifyRequest {
    email: string;
    code: string;
}
export interface VerifyResponse {
    jwt: string;
    refreshToken: string;
    user: User;
}
export interface User {
    id: string;
    email: string;
    role: 'student' | 'instructor' | 'admin';
    cohort_id?: string;
    created_at: string;
}
export interface Program {
    id: string;
    title: string;
    description: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    estimated_duration: number;
    lessons: string[];
    prerequisites?: string[];
    tags: string[];
}
export interface ProgramsResponse {
    programs: Program[];
}
export interface EnrollRequest {
    programId: string;
}
export interface EnrollResponse {
    success: boolean;
    enrollment: {
        user_id: string;
        program_id: string;
        enrolled_at: string;
    };
}
export interface ContentResponse {
    id: string;
    type: string;
    json: Record<string, unknown>;
    version: string;
    owner_id: string;
    created_at: string;
}
export interface ContentRequest {
    id: string;
    type: string;
    json: Record<string, unknown>;
    version: string;
}
export interface ImportPackRequest {
    file: ArrayBuffer | Uint8Array;
    filename: string;
    mimetype: string;
}
export interface ImportPackResponse {
    success: boolean;
    pack_id: string;
    cros_imported: number;
}
export interface ExportPackRequest {
    id: string;
}
export interface ExportPackResponse {
    data: ArrayBuffer | Uint8Array;
    filename: string;
    mimetype: string;
}
export interface RAGSearchRequest {
    q: string;
    track?: string;
}
export interface RAGSearchResponse {
    hits: Array<{
        title: string;
        url: string;
        chunkId: string;
        score: number;
        content: string;
    }>;
}
export interface CoachAnswerRequest {
    question: string;
    croId?: string;
    repoState?: Record<string, unknown>;
}
export interface CoachAnswerResponse {
    explanation: string;
    patches: Array<{
        path: string;
        patch: string;
    }>;
    citations: Array<{
        title: string;
        url: string;
    }>;
}
export interface DiagramSynthesizeRequest {
    repoSummary: Record<string, unknown>;
}
export interface DiagramSynthesizeResponse {
    mermaid: string;
}
export interface DSASubmitRequest {
    croId: string;
    lang: string;
    source: string;
}
export interface DSASubmitResponse {
    verdict: 'AC' | 'WA' | 'TLE' | 'RE' | 'CE';
    metrics: {
        runtime: number;
        memory: number;
        tests_passed: number;
        total_tests: number;
    };
    hints: string[];
}
export interface AssessmentStartRequest {
    assessmentId: string;
}
export interface AssessmentStartResponse {
    runId: string;
    endsAt: string;
}
export interface AssessmentSubmitRequest {
    runId: string;
    answers?: Record<string, unknown>;
}
export interface AssessmentSubmitResponse {
    score: number;
    breakdown: Record<string, number>;
    passed: boolean;
}
export interface ProgressResponse {
    programId: string;
    transcript: Array<{
        timestamp: string;
        event: string;
        data: Record<string, unknown>;
    }>;
}
export interface LeaderboardRequest {
    cohort?: string;
    window?: 'daily' | 'weekly' | 'monthly';
}
export interface LeaderboardResponse {
    rows: Array<{
        rank: number;
        user_id: string;
        score: number;
        name?: string;
    }>;
}
export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}
export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
}
export interface ApiError {
    code: string;
    message: string;
    details?: Record<string, unknown>;
}
export interface HealthResponse {
    status: 'healthy' | 'degraded' | 'unhealthy';
    timestamp: string;
    services: Record<string, 'up' | 'down'>;
    version: string;
}
//# sourceMappingURL=api.d.ts.map