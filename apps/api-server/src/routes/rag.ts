/**
 * RAG Routes
 * Implements EPIC E3, T3.5 - RAG + Coach + Diagram endpoints (stubs)
 * AC: /rag/search, /coach/answer, /diagram/synthesize; return mock data behind feature flags
 */

import { Router } from 'express';
import { ApiResponse, RAGSearchRequest, RAGSearchResponse, CoachAnswerRequest, CoachAnswerResponse, DiagramSynthesizeRequest, DiagramSynthesizeResponse } from '@learn/types';
import { logger } from '../utils/logger';
import { ollamaService } from '../services/ollama';
import { aiService } from '../services/aiService';

const router = Router();

/**
 * @swagger
 * /rag/search:
 *   get:
 *     summary: Search RAG knowledge base
 *     tags: [RAG]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: track
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Search results retrieved successfully
 */
router.get('/search', async (req, res): Promise<void> => {
  try {
    const { q, track }: RAGSearchRequest = req.query as any;
    
    if (!q) {
      const response: ApiResponse = {
        success: false,
        error: 'Missing query',
        message: 'Search query is required'
      };
      res.status(400).json(response);
      return;
    }
    
    // Use Ollama service for RAG search
    const hits = await ollamaService.searchContent(q, track);
    
    const response: ApiResponse<RAGSearchResponse> = {
      success: true,
      data: { hits }
    };
    
    res.json(response);
  } catch (error) {
    logger.error('RAG search failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Search failed',
      message: 'Could not search the knowledge base'
    };
    
    res.status(500).json(response);
  }
});

/**
 * @swagger
 * /coach/answer:
 *   post:
 *     summary: Ask AI coach a question
 *     tags: [RAG]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               question:
 *                 type: string
 *               croId:
 *                 type: string
 *               repoState:
 *                 type: object
 *     responses:
 *       200:
 *         description: Coach response generated successfully
 */
router.post('/coach/answer', async (req, res): Promise<void> => {
  try {
    const { question, croId, repoState }: CoachAnswerRequest = req.body;
    
    if (!question) {
      const response: ApiResponse = {
        success: false,
        error: 'Missing question',
        message: 'Question is required'
      };
      res.status(400).json(response);
      return;
    }
    
    // Use Ollama service for AI coach response
    const context = croId ? `Content ID: ${croId}` : undefined;
    const codeContext = repoState ? JSON.stringify(repoState, null, 2) : undefined;
    
    const coachResponse = await ollamaService.generateCoachResponse(
      question,
      context,
      codeContext
    );
    
    const response: ApiResponse<CoachAnswerResponse> = {
      success: true,
      data: {
        explanation: coachResponse.explanation,
        patches: coachResponse.patches || [],
        citations: coachResponse.citations || []
      }
    };
    
    res.json(response);
  } catch (error) {
    logger.error('Coach answer failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Coach failed',
      message: 'Could not generate coach response'
    };
    
    res.status(500).json(response);
  }
});

/**
 * @swagger
 * /generate-program:
 *   post:
 *     summary: Generate a learning program using AI
 *     tags: [RAG]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               topic:
 *                 type: string
 *     responses:
 *       200:
 *         description: Program generated successfully
 */
router.post('/generate-program', async (req, res): Promise<void> => {
  try {
    const { topic } = req.body;
    
    if (!topic) {
      const response: ApiResponse = {
        success: false,
        error: 'Missing topic',
        message: 'Topic is required to generate a program'
      };
      res.status(400).json(response);
      return;
    }
    
    logger.info(`Generating program for topic: ${topic}`);
    
    // Generate program outline using AI
    const programOutline = await aiService.generateProgramOutline(topic);
    
    // Generate all lessons for the program
    const lessons: any[] = [];
    let lessonIndex = 0;
    
    for (const module of programOutline.syllabus) {
      for (const lessonTitle of module.lessons) {
        logger.info(`Generating lesson: ${lessonTitle}`);
        const lesson = await aiService.generateLesson(
          lessonTitle,
          programOutline.title,
          lessonIndex++
        );
        lesson.id = lessonTitle; // Use the lesson ID from syllabus
        lessons.push(lesson);
      }
    }
    
    // Construct the complete program CRO
    const programCRO = {
      id: programOutline.id,
      type: 'Program',
      title: programOutline.title,
      description: programOutline.description,
      difficulty: programOutline.difficulty,
      estimatedHours: programOutline.estimatedHours,
      objectives: programOutline.objectives,
      syllabus: programOutline.syllabus,
      tags: programOutline.tags,
      version: '1.0.0',
      prerequisites: []
    };
    
    const response: ApiResponse = {
      success: true,
      data: {
        program: programCRO,
        lessons: lessons
      }
    };
    
    logger.info(`Successfully generated program: ${programCRO.id} with ${lessons.length} lessons`);
    res.json(response);
  } catch (error) {
    logger.error('Program generation failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Program generation failed',
      message: error instanceof Error ? error.message : 'Could not generate program'
    };
    
    res.status(500).json(response);
  }
});

/**
 * @swagger
 * /diagram/synthesize:
 *   post:
 *     summary: Synthesize diagram from repo summary
 *     tags: [RAG]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               repoSummary:
 *                 type: object
 *     responses:
 *       200:
 *         description: Diagram synthesized successfully
 */
router.post('/diagram/synthesize', async (req, res): Promise<void> => {
  try {
    const { repoSummary }: DiagramSynthesizeRequest = req.body;
    
    if (!repoSummary) {
      const response: ApiResponse = {
        success: false,
        error: 'Missing repo summary',
        message: 'Repository summary is required'
      };
      res.status(400).json(response);
      return;
    }
    
    // Use Ollama service for diagram synthesis
    const mermaid = await ollamaService.generateDiagram(repoSummary);
    
    const response: ApiResponse<DiagramSynthesizeResponse> = {
      success: true,
      data: { mermaid }
    };
    
    res.json(response);
  } catch (error) {
    logger.error('Diagram synthesis failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Synthesis failed',
      message: 'Could not synthesize diagram'
    };
    
    res.status(500).json(response);
  }
});

export { router as ragRoutes };

