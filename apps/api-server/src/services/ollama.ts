/**
 * Ollama Service
 * Implements EPIC E8 - AI Coach + Diagram Synthesis using Ollama with Gemma3
 * AC: Q&A with citations, patch proposal, diagram synthesis
 */

// @ts-ignore - Ollama types not available
import { Ollama } from 'ollama';
import { logger } from '../utils/logger';

interface OllamaConfig {
  baseUrl: string;
  model: string;
  embeddingModel: string;
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

// Removed unused interfaces

class OllamaService {
  private client: Ollama;
  private config: OllamaConfig;
  private isHealthy: boolean = false;

  constructor() {
    this.config = {
      baseUrl: process.env['OLLAMA_BASE_URL'] || 'http://localhost:11434',
      model: process.env['OLLAMA_MODEL'] || 'gemma3',
      embeddingModel: process.env['EMBEDDING_MODEL'] || 'nomic-embed-text'
    };

    this.client = new Ollama({
      host: this.config.baseUrl
    });

    this.initialize();
  }

  private async initialize(): Promise<void> {
    try {
      // Test connection to Ollama
      await (this.client as any).list();
      this.isHealthy = true;
      logger.info(`✅ Ollama service initialized successfully with model: ${this.config.model}`);
    } catch (error) {
      this.isHealthy = false;
      logger.error('Failed to initialize Ollama service:', error);
      logger.warn('AI features will be disabled until Ollama is available');
    }
  }

  /**
   * Check if Ollama service is healthy
   */
  public async healthCheck(): Promise<boolean> {
    try {
      await (this.client as any).list();
      this.isHealthy = true;
      return true;
    } catch (error) {
      this.isHealthy = false;
      logger.warn('Ollama health check failed:', error);
      return false;
    }
  }

  /**
   * Generate text completion using Ollama
   */
  public async generateText(
    prompt: string,
    systemPrompt?: string,
    options?: {
      temperature?: number;
      maxTokens?: number;
      topP?: number;
    }
  ): Promise<string> {
    if (!this.isHealthy) {
      throw new Error('Ollama service is not available');
    }

    try {
      const messages: ChatMessage[] = [];
      
      if (systemPrompt) {
        messages.push({
          role: 'system',
          content: systemPrompt
        });
      }

      messages.push({
        role: 'user',
        content: prompt
      });

      const response = await (this.client as any).chat({
        model: this.config.model,
        messages,
        options: {
          temperature: options?.temperature || 0.7,
          num_predict: options?.maxTokens || 1000,
          top_p: options?.topP || 0.9
        }
      } as any);

      return response.message?.content || 'No response generated';
    } catch (error) {
      logger.error('Ollama text generation failed:', error);
      throw new Error('Failed to generate text response');
    }
  }

  /**
   * Generate embeddings for text using Ollama
   */
  public async generateEmbedding(text: string): Promise<number[]> {
    if (!this.isHealthy) {
      throw new Error('Ollama service is not available');
    }

    try {
      const response = await (this.client as any).embeddings({
        model: this.config.embeddingModel,
        prompt: text
      } as any);

      return response.embedding || [];
    } catch (error) {
      logger.error('Ollama embedding generation failed:', error);
      throw new Error('Failed to generate embeddings');
    }
  }

  /**
   * Generate AI coach response with context
   */
  public async generateCoachResponse(
    question: string,
    context?: string,
    codeContext?: string
  ): Promise<{
    explanation: string;
    patches?: Array<{ path: string; patch: string }>;
    citations?: Array<{ title: string; url: string }>;
  }> {
    const systemPrompt = `You are an AI programming coach. Help users with their coding questions by:
1. Providing clear, educational explanations
2. Suggesting code improvements when appropriate
3. Being encouraging and supportive
4. Focusing on learning and understanding

When suggesting code changes, provide them in unified diff format.
When referencing external resources, provide proper citations.`;

    let prompt = `Question: ${question}\n\n`;
    
    if (context) {
      prompt += `Context: ${context}\n\n`;
    }
    
    if (codeContext) {
      prompt += `Code Context:\n\`\`\`\n${codeContext}\n\`\`\`\n\n`;
    }

    prompt += `Please provide a helpful response that includes:
1. A clear explanation of the concept or solution
2. Any code improvements (in unified diff format if applicable)
3. References to helpful resources if relevant`;

    try {
      const response = await this.generateText(prompt, systemPrompt, {
        temperature: 0.7,
        maxTokens: 1500
      });

      // Parse response for patches and citations (basic implementation)
      const explanation = response;
      const patches: Array<{ path: string; patch: string }> = [];
      const citations: Array<{ title: string; url: string }> = [];

      // Extract patches from response (look for diff format)
      const patchRegex = /```diff\n([\s\S]*?)\n```/g;
      let patchMatch;
      while ((patchMatch = patchRegex.exec(response)) !== null) {
        patches.push({
          path: 'src/example.js', // Default path, could be extracted from context
          patch: patchMatch[1] || ''
        });
      }

      // Extract citations from response (look for markdown links)
      const citationRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
      let citationMatch;
      while ((citationMatch = citationRegex.exec(response)) !== null) {
        citations.push({
          title: citationMatch[1] || 'Unknown',
          url: citationMatch[2] || '#'
        });
      }

      const result: {
        explanation: string;
        patches?: Array<{ path: string; patch: string }>;
        citations?: Array<{ title: string; url: string }>;
      } = {
        explanation
      };

      if (patches.length > 0) {
        result.patches = patches;
      }

      if (citations.length > 0) {
        result.citations = citations;
      }

      return result;
    } catch (error) {
      logger.error('Coach response generation failed:', error);
      throw new Error('Failed to generate coach response');
    }
  }

  /**
   * Generate diagram from repository summary
   */
  public async generateDiagram(repoSummary: any): Promise<string> {
    const systemPrompt = `You are an expert at creating Mermaid diagrams from code repository summaries. 
Generate clear, well-structured Mermaid diagrams that show:
1. Architecture overview
2. Component relationships
3. Data flow
4. Key modules and their interactions

Always use proper Mermaid syntax and make diagrams readable and informative.`;

    const prompt = `Based on this repository summary, create a Mermaid diagram:

${JSON.stringify(repoSummary, null, 2)}

Please generate a comprehensive Mermaid diagram that visualizes the repository structure and relationships.`;

    try {
      const response = await this.generateText(prompt, systemPrompt, {
        temperature: 0.5,
        maxTokens: 2000
      });

      // Extract Mermaid diagram from response
      const mermaidRegex = /```mermaid\n([\s\S]*?)\n```/;
      const match = response.match(mermaidRegex);
      
      if (match && match[1]) {
        return match[1];
      }

      // If no mermaid block found, return the response as-is (might be plain text)
      return response || 'No diagram generated';
    } catch (error) {
      logger.error('Diagram generation failed:', error);
      throw new Error('Failed to generate diagram');
    }
  }

  /**
   * Generate a program outline based on a learning topic
   */
  public async generateProgramOutline(topic: string): Promise<{
    id: string;
    title: string;
    description: string;
    difficulty: string;
    estimatedHours: number;
    objectives: string[];
    syllabus: Array<{
      moduleId: string;
      title: string;
      lessons: string[];
    }>;
    tags: string[];
  }> {
    const systemPrompt = `You are an expert curriculum designer. Create comprehensive learning programs that are:
1. Well-structured with clear progression
2. Practical and hands-on
3. Suitable for self-paced learning
4. Include real-world examples and projects

Return ONLY a valid JSON object, no additional text.`;

    const prompt = `Create a detailed learning program outline for: "${topic}"

Generate a JSON object with this EXACT structure:
{
  "title": "Program Title",
  "description": "Brief program description (2-3 sentences)",
  "difficulty": "beginner|intermediate|advanced",
  "estimatedHours": <number>,
  "objectives": ["objective 1", "objective 2", "objective 3"],
  "syllabus": [
    {
      "moduleId": "module-1",
      "title": "Module Title",
      "lessons": ["lesson-id-1", "lesson-id-2"]
    }
  ],
  "tags": ["tag1", "tag2", "tag3"]
}

Make it practical, engaging, and comprehensive. Include 3-5 modules with 2-4 lessons each.`;

    try {
      const response = await this.generateText(prompt, systemPrompt, {
        temperature: 0.7,
        maxTokens: 2000
      });

      // Extract JSON from response (handle markdown code blocks)
      let jsonText = response.trim();
      if (jsonText.includes('```json')) {
        const parts = jsonText.split('```json');
        if (parts[1]) {
          const innerParts = parts[1].split('```');
          jsonText = innerParts[0]?.trim() || jsonText;
        }
      } else if (jsonText.includes('```')) {
        const parts = jsonText.split('```');
        if (parts[1]) {
          const innerParts = parts[1].split('```');
          jsonText = innerParts[0]?.trim() || jsonText;
        }
      }

      const programData = JSON.parse(jsonText);
      
      // Validate required fields
      if (!programData.title) {
        logger.error('Generated program missing title:', { programData });
        throw new Error('AI generated invalid program structure (missing title)');
      }
      
      // Generate a clean ID from the title
      const id = programData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      return {
        id: `ai-${id}`,
        title: programData.title,
        description: programData.description || 'AI-generated program',
        difficulty: programData.difficulty || 'beginner',
        estimatedHours: programData.estimatedHours || 10,
        objectives: programData.objectives || [],
        syllabus: programData.syllabus || [],
        tags: programData.tags || []
      };
    } catch (error) {
      logger.error('Program outline generation failed:', error);
      if (error instanceof SyntaxError) {
        logger.error('AI generated invalid JSON for program outline');
        throw new Error('AI generated invalid JSON. Try a simpler topic or try again.');
      }
      throw new Error('Failed to generate program outline: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  /**
   * Generate a detailed lesson for a specific topic
   */
  public async generateLesson(
    lessonTitle: string,
    programContext: string,
    lessonIndex: number
  ): Promise<{
    id: string;
    title: string;
    description: string;
    estimatedMinutes: number;
    objectives: string[];
    steps: Array<{
      id: string;
      type: string;
      title: string;
      content: string;
      actions: any[];
    }>;
    quiz?: {
      questions: Array<{
        id: string;
        type: string;
        question: string;
        options?: string[];
        correctAnswer?: number;
        explanation: string;
      }>;
    };
    tags: string[];
  }> {
    const systemPrompt = `You are an expert educational content creator. Create detailed, hands-on lessons that:
1. Break down concepts into clear steps
2. Include practical examples and code snippets
3. Provide interactive exercises
4. Build progressively on previous knowledge
5. Include knowledge checks

Return ONLY a valid JSON object, no additional text.`;

    const prompt = `Create a simple lesson about: "${lessonTitle}"

Generate ONLY valid JSON (no markdown, no extra text). Use this structure:
{
  "title": "${lessonTitle}",
  "description": "A brief 1-sentence description",
  "estimatedMinutes": 30,
  "objectives": ["Learn concept 1", "Learn concept 2"],
  "steps": [
    {
      "id": "step-1",
      "type": "instruction",
      "title": "Introduction",
      "content": "Brief explanation here",
      "actions": []
    }
  ],
  "tags": ["${programContext.toLowerCase().split(' ')[0]}"]
}

Keep it simple with 2-3 steps. No quiz needed.`;

    try {
      const response = await this.generateText(prompt, systemPrompt, {
        temperature: 0.7,
        maxTokens: 3000
      });

      // Extract JSON from response
      let jsonText = response.trim();
      if (jsonText.includes('```json')) {
        const parts = jsonText.split('```json');
        if (parts[1]) {
          const innerParts = parts[1].split('```');
          jsonText = innerParts[0]?.trim() || jsonText;
        }
      } else if (jsonText.includes('```')) {
        const parts = jsonText.split('```');
        if (parts[1]) {
          const innerParts = parts[1].split('```');
          jsonText = innerParts[0]?.trim() || jsonText;
        }
      }

      const lessonData = JSON.parse(jsonText);
      
      // Validate required fields
      if (!lessonData.title) {
        logger.error('Generated lesson missing title:', { lessonData });
        throw new Error('AI generated invalid lesson structure (missing title)');
      }
      
      // Generate a clean ID
      const id = lessonTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      return {
        id: `lesson-${id}`,
        title: lessonData.title,
        description: lessonData.description || 'AI-generated lesson',
        estimatedMinutes: lessonData.estimatedMinutes || 30,
        objectives: lessonData.objectives || [],
        steps: lessonData.steps || [],
        quiz: lessonData.quiz,
        tags: lessonData.tags || []
      };
    } catch (error) {
      logger.error('Lesson generation failed:', error);
      if (error instanceof SyntaxError) {
        logger.error(`AI generated invalid JSON for lesson: ${lessonTitle}`);
        throw new Error(`AI generated invalid JSON for lesson "${lessonTitle}". The model may be too small.`);
      }
      throw new Error('Failed to generate lesson: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  /**
   * Search and retrieve relevant content using RAG
   */
  public async searchContent(
    query: string,
    _track?: string,
    _limit: number = 5
  ): Promise<Array<{
    title: string;
    url: string;
    chunkId: string;
    score: number;
    content: string;
  }>> {
    try {
      // Generate embedding for the query
      await this.generateEmbedding(query);
      
      // For now, return mock results since we don't have a vector database set up
      // In a real implementation, you would:
      // 1. Store embeddings in a vector database (e.g., Pinecone, Weaviate, or pgvector)
      // 2. Perform similarity search
      // 3. Return the most relevant chunks
      
      logger.warn('RAG search using mock data - vector database not implemented');
      
      return [
        {
          title: 'Git Basics Tutorial',
          url: 'https://git-scm.com/docs/gittutorial',
          chunkId: 'chunk-1',
          score: 0.95,
          content: 'Git is a distributed version control system for tracking changes in source code...'
        },
        {
          title: 'Understanding Git Commits',
          url: 'https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository',
          chunkId: 'chunk-2',
          score: 0.87,
          content: 'A commit in Git is a snapshot of your working directory at a specific point in time...'
        }
      ];
    } catch (error) {
      logger.error('RAG search failed:', error);
      throw new Error('Failed to search content');
    }
  }
}

export const ollamaService = new OllamaService();
