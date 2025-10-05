/**
 * AI Service
 * Unified interface for multiple AI providers (OpenAI, Ollama, etc.)
 * Implements EPIC E8 - AI Coach + Content Generation
 */

import OpenAI from 'openai';
import { logger } from '../utils/logger';

export interface AIProvider {
  generateText(prompt: string, systemPrompt?: string, options?: any): Promise<string>;
  generateProgramOutline(topic: string): Promise<any>;
  generateLesson(lessonTitle: string, programContext: string, lessonIndex: number): Promise<any>;
}

class OpenAIService implements AIProvider {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async generateText(prompt: string, systemPrompt?: string, options?: any): Promise<string> {
    try {
      const response = await this.client.chat.completions.create({
        model: options?.model || 'gpt-3.5-turbo',
        messages: [
          ...(systemPrompt ? [{ role: 'system' as const, content: systemPrompt }] : []),
          { role: 'user' as const, content: prompt }
        ],
        temperature: options?.temperature || 0.7,
        max_tokens: options?.maxTokens || 2000
      });

      return response.choices[0]?.message?.content || '';
    } catch (error) {
      logger.error('OpenAI generation failed:', error);
      throw new Error('Failed to generate text with OpenAI');
    }
  }

  async generateProgramOutline(topic: string): Promise<any> {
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
        model: 'gpt-3.5-turbo',
        temperature: 0.7,
        maxTokens: 2000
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

      const programData = JSON.parse(jsonText);
      
      // Validate required fields
      if (!programData.title) {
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
        throw new Error('AI generated invalid JSON. Try a simpler topic or try again.');
      }
      throw new Error('Failed to generate program outline: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  async generateLesson(lessonTitle: string, programContext: string, lessonIndex: number): Promise<any> {
    const systemPrompt = `You are an expert educational content creator. Create detailed, hands-on lessons that:
1. Break down concepts into clear steps
2. Include practical examples and code snippets
3. Provide interactive exercises
4. Build progressively on previous knowledge

Return ONLY a valid JSON object, no additional text.`;

    const prompt = `Create a detailed lesson for: "${lessonTitle}"

Context: This is lesson ${lessonIndex + 1} in a program about "${programContext}"

Generate a JSON object with this EXACT structure:
{
  "title": "${lessonTitle}",
  "description": "A brief 2-3 sentence description",
  "estimatedMinutes": 30,
  "objectives": ["Learn concept 1", "Learn concept 2"],
  "steps": [
    {
      "id": "step-1",
      "type": "instruction",
      "title": "Introduction",
      "content": "Detailed explanation with examples",
      "actions": []
    },
    {
      "id": "step-2", 
      "type": "instruction",
      "title": "Practice",
      "content": "Hands-on exercise",
      "actions": []
    }
  ],
  "quiz": {
    "questions": [
      {
        "id": "q1",
        "type": "multiple-choice",
        "question": "What is the main concept?",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correctAnswer": 0,
        "explanation": "Why this is correct"
      }
    ]
  },
  "tags": ["${programContext.toLowerCase().split(' ')[0]}"]
}

Make it educational with 3-4 steps and 1-2 quiz questions.`;

    try {
      const response = await this.generateText(prompt, systemPrompt, {
        model: 'gpt-3.5-turbo',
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
        throw new Error(`AI generated invalid JSON for lesson "${lessonTitle}".`);
      }
      throw new Error('Failed to generate lesson: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }
}

// Factory function to create AI service
export function createAIService(): AIProvider {
  const openaiKey = process.env['OPENAI_API_KEY'];
  
  if (openaiKey) {
    logger.info('Using OpenAI for AI generation');
    return new OpenAIService(openaiKey);
  }
  
  // Fallback to Ollama if no OpenAI key
  logger.warn('No OpenAI API key found, falling back to Ollama');
  const { ollamaService } = require('./ollama');
  return ollamaService;
}

export const aiService = createAIService();
