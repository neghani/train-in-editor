/**
 * Progress Routes
 * Implements EPIC E3, T3.4 - Progress + Enrollment
 * AC: /programs, /enroll, /progress/me; progress upserts; server emits checkpoints
 */

import { Router } from 'express';
import { ApiResponse, ProgramsResponse, EnrollRequest, EnrollResponse, ProgressResponse } from '@learn/types';
import { logger } from '../utils/logger';
import { database } from '../services/database';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * @swagger
 * /programs:
 *   get:
 *     summary: Get available programs
 *     tags: [Progress]
 *     responses:
 *       200:
 *         description: Programs retrieved successfully
 */
router.get('/programs', async (req, res) => {
  try {
    // Get programs from database (CROs with type PROGRAM)
    const programCROs = await database.prisma.cRO.findMany({
      where: { type: 'PROGRAM' },
      orderBy: { created_at: 'desc' }
    });
    
    // Transform CRO data to program format
    const programs = programCROs.map(cro => {
      const json = cro.json as any;
      return {
        id: cro.id,
        title: json.title || 'Untitled Program',
        description: json.description || 'No description available',
        difficulty: json.difficulty || 'beginner',
        estimated_duration: json.estimated_duration || 60,
        lessons: json.lessons || [],
        prerequisites: json.prerequisites || [],
        tags: json.tags || [],
        version: cro.version,
        created_at: cro.created_at.toISOString()
      };
    });
    
    // If no programs in database, return sample data
    if (programs.length === 0) {
      const samplePrograms = [
        {
          id: 'git-101',
          title: 'Git Basics',
          description: 'Learn the fundamentals of Git version control',
          difficulty: 'beginner',
          estimated_duration: 120,
          lessons: ['git-init', 'git-commit', 'git-branch'],
          prerequisites: [],
          tags: ['git', 'version-control', 'beginner'],
          version: '1.0.0',
          created_at: new Date().toISOString()
        },
        {
          id: 'github-flow',
          title: 'GitHub Flow',
          description: 'Master collaborative development with GitHub',
          difficulty: 'intermediate',
          estimated_duration: 180,
          lessons: ['github-setup', 'pull-requests', 'code-review'],
          prerequisites: ['git-101'],
          tags: ['github', 'collaboration', 'intermediate'],
          version: '1.0.0',
          created_at: new Date().toISOString()
        },
        {
          id: 'dsa-fundamentals',
          title: 'Data Structures & Algorithms',
          description: 'Core DS&A concepts and problem solving',
          difficulty: 'advanced',
          estimated_duration: 300,
          lessons: ['arrays', 'trees', 'graphs'],
          prerequisites: [],
          tags: ['algorithms', 'data-structures', 'advanced'],
          version: '1.0.0',
          created_at: new Date().toISOString()
        }
      ];
      
      const response: ApiResponse<ProgramsResponse> = {
        success: true,
        data: { programs: samplePrograms }
      };
      
      return res.json(response);
    }
    
    const response: ApiResponse<ProgramsResponse> = {
      success: true,
      data: { programs }
    };
    
    res.json(response);
  } catch (error) {
    logger.error('Get programs failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Failed to retrieve programs',
      message: 'Could not fetch available programs'
    };
    
    res.status(500).json(response);
  }
});

/**
 * @swagger
 * /enroll:
 *   post:
 *     summary: Enroll in a program
 *     tags: [Progress]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               programId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Enrollment successful
 */
router.post('/enroll', authenticate, async (req, res) => {
  try {
    const { programId }: EnrollRequest = req.body;
    
    if (!programId) {
      const response: ApiResponse = {
        success: false,
        error: 'Missing program ID',
        message: 'Program ID is required for enrollment'
      };
      return res.status(400).json(response);
    }

    if (!req.user) {
      const response: ApiResponse = {
        success: false,
        error: 'Unauthorized',
        message: 'Authentication required'
      };
      return res.status(401).json(response);
    }
    
    // Check if program exists
    const program = await database.prisma.cRO.findUnique({
      where: { 
        id: programId,
        type: 'PROGRAM'
      }
    });
    
    if (!program) {
      const response: ApiResponse = {
        success: false,
        error: 'Program not found',
        message: 'The requested program does not exist'
      };
      return res.status(404).json(response);
    }
    
    // Check if user is already enrolled
    const existingEnrollment = await database.prisma.enrollment.findUnique({
      where: {
        user_id_program_id: {
          user_id: req.user.id,
          program_id: programId
        }
      }
    });
    
    if (existingEnrollment) {
      const response: ApiResponse = {
        success: false,
        error: 'Already enrolled',
        message: 'You are already enrolled in this program'
      };
      return res.status(409).json(response);
    }
    
    // Create enrollment record
    const enrollment = await database.prisma.enrollment.create({
      data: {
        user_id: req.user.id,
        program_id: programId,
        progress: {}
      }
    });
    
    const response: ApiResponse<EnrollResponse> = {
      success: true,
      data: {
        success: true,
        enrollment: {
          user_id: enrollment.user_id,
          program_id: enrollment.program_id,
          enrolled_at: enrollment.enrolled_at.toISOString()
        }
      }
    };
    
    res.status(201).json(response);
  } catch (error) {
    logger.error('Enrollment failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Enrollment failed',
      message: error instanceof Error ? error.message : 'Could not enroll in the program'
    };
    
    res.status(400).json(response);
  }
});

/**
 * @swagger
 * /progress/me:
 *   get:
 *     summary: Get user progress
 *     tags: [Progress]
 *     responses:
 *       200:
 *         description: Progress retrieved successfully
 */
router.get('/progress/me', authenticate, async (req, res) => {
  try {
    if (!req.user) {
      const response: ApiResponse = {
        success: false,
        error: 'Unauthorized',
        message: 'Authentication required'
      };
      return res.status(401).json(response);
    }

    // Get user's enrollments
    const enrollments = await database.prisma.enrollment.findMany({
      where: { user_id: req.user.id },
      include: {
        // Note: We can't directly join with CRO due to the way we're storing program_id as string
        // In a real implementation, you might want to store program_id as a foreign key
      }
    });

    // Get progress events for the user
    const progressEvents = await database.prisma.progress.findMany({
      where: { user_id: req.user.id },
      orderBy: { created_at: 'desc' },
      take: 100 // Limit to last 100 events
    });

    // Transform progress events to transcript format
    const transcript = progressEvents.map(event => ({
      timestamp: event.created_at.toISOString(),
      event: event.event,
      data: event.data as Record<string, unknown>
    }));

    // For now, return the first enrollment's program ID or a default
    const programId = enrollments.length > 0 ? enrollments[0].program_id : 'git-101';
    
    const progress: ProgressResponse = {
      programId,
      transcript
    };
    
    const response: ApiResponse<ProgressResponse> = {
      success: true,
      data: progress
    };
    
    res.json(response);
  } catch (error) {
    logger.error('Get progress failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Failed to retrieve progress',
      message: error instanceof Error ? error.message : 'Could not fetch user progress'
    };
    
    res.status(500).json(response);
  }
});

export { router as progressRoutes };

