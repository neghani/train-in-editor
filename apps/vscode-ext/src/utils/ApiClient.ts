/**
 * API Client for VS Code Extension
 * Implements EPIC E1, T1.3 - Config reads/writes; status bar shows connection state
 */

import { ApiResponse, HealthResponse } from '@learn/types';

export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = 'http://localhost:3000') {
    this.baseUrl = baseUrl;
  }

  /**
   * Check API health
   * AC: Status bar shows connection state
   */
  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/healthz`);
      const data: HealthResponse = await response.json();
      return data.status === 'healthy';
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }

  /**
   * Make API request with error handling
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      // Return the data as-is since the API already returns ApiResponse format
      return data as ApiResponse<T>;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Get programs from API
   */
  async getPrograms(): Promise<ApiResponse<{ programs: any[] }>> {
    return this.request('/progress/programs');
  }

  /**
   * Get content by ID
   */
  async getContent(id: string): Promise<ApiResponse<unknown>> {
    return this.request(`/content/${id}`);
  }

  /**
   * Get all content for a program (lessons, quizzes, etc.)
   */
  async getProgramContent(programId: string): Promise<ApiResponse<any[]>> {
    // For now, get content items one by one
    // In production, you'd have a dedicated endpoint
    return this.request(`/content?programId=${programId}`);
  }

  /**
   * Enroll in a program
   */
  async enrollProgram(programId: string): Promise<ApiResponse<unknown>> {
    return this.request('/progress/enroll', {
      method: 'POST',
      body: JSON.stringify({ programId })
    });
  }

  /**
   * Get user progress
   */
  async getProgress(): Promise<ApiResponse<unknown>> {
    return this.request('/progress/me');
  }

  /**
   * Generate a learning program using AI
   */
  async generateProgram(topic: string): Promise<ApiResponse<{ program: any; lessons: any[] }>> {
    return this.request('/rag/generate-program', {
      method: 'POST',
      body: JSON.stringify({ topic })
    });
  }

  /**
   * Search RAG
   */
  async searchRAG(query: string, track?: string): Promise<ApiResponse<unknown>> {
    const params = new URLSearchParams({ q: query });
    if (track) {
      params.append('track', track);
    }
    return this.request(`/rag/search?${params}`);
  }

  /**
   * Ask coach
   */
  async askCoach(question: string, croId?: string, repoState?: Record<string, unknown>): Promise<ApiResponse<unknown>> {
    return this.request('/rag/coach/answer', {
      method: 'POST',
      body: JSON.stringify({
        question,
        croId,
        repoState
      })
    });
  }

  /**
   * Synthesize diagram
   */
  async synthesizeDiagram(repoSummary: Record<string, unknown>): Promise<ApiResponse<unknown>> {
    return this.request('/rag/diagram/synthesize', {
      method: 'POST',
      body: JSON.stringify({ repoSummary })
    });
  }

  /**
   * Submit DS&A solution
   */
  async submitDSA(croId: string, lang: string, source: string): Promise<ApiResponse<unknown>> {
    return this.request('/dsa/submit', {
      method: 'POST',
      body: JSON.stringify({
        croId,
        lang,
        source
      })
    });
  }

  /**
   * Update base URL
   */
  setBaseUrl(url: string): void {
    this.baseUrl = url;
  }
}
