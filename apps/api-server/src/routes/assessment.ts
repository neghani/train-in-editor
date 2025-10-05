/**
 * Assessment Routes
 * Implements EPIC E3, T3.5 - Assessment endpoints (stubs)
 * AC: /assessments/start, /assessments/submit; return mock data behind feature flags
 */

import { Router } from 'express';
import { ApiResponse, AssessmentStartRequest, AssessmentStartResponse, AssessmentSubmitRequest, AssessmentSubmitResponse } from '@learn/types';
import { logger } from '../utils/logger';

const router = Router();

/**
 * @swagger
 * /assessments/start:
 *   post:
 *     summary: Start an assessment
 *     tags: [Assessments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               assessmentId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Assessment started successfully
 */
router.post('/start', async (req, res) => {
  try {
    const { assessmentId }: AssessmentStartRequest = req.body;
    
    if (!assessmentId) {
      const response: ApiResponse = {
        success: false,
        error: 'Missing assessment ID',
        message: 'Assessment ID is required'
      };
      return res.status(400).json(response);
    }
    
    // Mock assessment start
    const runId = `run-${Date.now()}`;
    const endsAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour from now
    
    const response: ApiResponse<AssessmentStartResponse> = {
      success: true,
      data: {
        runId,
        endsAt
      }
    };
    
    res.json(response);
  } catch (error) {
    logger.error('Assessment start failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Start failed',
      message: 'Could not start assessment'
    };
    
    res.status(500).json(response);
  }
});

/**
 * @swagger
 * /assessments/submit:
 *   post:
 *     summary: Submit assessment answers
 *     tags: [Assessments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               runId:
 *                 type: string
 *               answers:
 *                 type: object
 *     responses:
 *       200:
 *         description: Assessment submitted successfully
 */
router.post('/submit', async (req, res) => {
  try {
    const { runId, answers }: AssessmentSubmitRequest = req.body;
    
    if (!runId) {
      const response: ApiResponse = {
        success: false,
        error: 'Missing run ID',
        message: 'Run ID is required'
      };
      return res.status(400).json(response);
    }
    
    // Mock assessment submission
    const score = Math.floor(Math.random() * 40) + 60; // 60-100%
    const breakdown = {
      'problem-1': Math.floor(Math.random() * 20) + 80,
      'problem-2': Math.floor(Math.random() * 30) + 70,
      'problem-3': Math.floor(Math.random() * 40) + 60
    };
    
    const response: ApiResponse<AssessmentSubmitResponse> = {
      success: true,
      data: {
        score,
        breakdown,
        passed: score >= 80
      }
    };
    
    res.json(response);
  } catch (error) {
    logger.error('Assessment submission failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Submission failed',
      message: 'Could not submit assessment'
    };
    
    res.status(500).json(response);
  }
});

export { router as assessmentRoutes };

