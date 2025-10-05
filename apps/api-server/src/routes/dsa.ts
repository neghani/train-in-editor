/**
 * DS&A Routes
 * Implements EPIC E3, T3.5 - DS&A endpoints (stubs)
 * AC: /dsa/submit; return mock data behind feature flags
 */

import { Router } from 'express';
import { ApiResponse, DSASubmitRequest, DSASubmitResponse } from '@learn/types';
import { logger } from '../utils/logger';

const router = Router();

/**
 * @swagger
 * /dsa/submit:
 *   post:
 *     summary: Submit DS&A solution
 *     tags: [DS&A]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               croId:
 *                 type: string
 *               lang:
 *                 type: string
 *               source:
 *                 type: string
 *     responses:
 *       200:
 *         description: Solution submitted successfully
 */
router.post('/submit', async (req, res) => {
  try {
    const { croId, lang, source }: DSASubmitRequest = req.body;
    
    if (!croId || !lang || !source) {
      const response: ApiResponse = {
        success: false,
        error: 'Missing required fields',
        message: 'croId, lang, and source are required'
      };
      return res.status(400).json(response);
    }
    
    // Mock DS&A submission processing
    const verdict = Math.random() > 0.3 ? 'AC' : 'WA'; // 70% success rate for demo
    
    const metrics = {
      runtime: Math.floor(Math.random() * 1000) + 100, // 100-1100ms
      memory: Math.floor(Math.random() * 50) + 10, // 10-60MB
      tests_passed: verdict === 'AC' ? 10 : Math.floor(Math.random() * 8) + 1,
      total_tests: 10
    };
    
    const hints = verdict === 'AC' 
      ? ['Great job! Your solution passed all test cases.']
      : [
          'Consider edge cases in your solution.',
          'Check for off-by-one errors in your loops.',
          'Make sure you handle empty input correctly.'
        ];
    
    const response: ApiResponse<DSASubmitResponse> = {
      success: true,
      data: {
        verdict: verdict as 'AC' | 'WA' | 'TLE' | 'RE' | 'CE',
        metrics,
        hints
      }
    };
    
    res.json(response);
  } catch (error) {
    logger.error('DS&A submission failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Submission failed',
      message: 'Could not process DS&A submission'
    };
    
    res.status(500).json(response);
  }
});

export { router as dsaRoutes };

