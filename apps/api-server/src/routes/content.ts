/**
 * Content Routes
 * Implements EPIC E3, T3.3 - Content CRUD
 * AC: /content/:id, /packs/import, /packs/export; schema-validated; versioned; ownerId required
 */

import { Router, Request, Response } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { ApiResponse } from '@learn/types';
import { logger } from '../utils/logger';
import { database } from '../services/database';
import { authenticate } from '../middleware/auth';

const router = Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760'), // 10MB
  },
  fileFilter: (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    if (file.mimetype === 'application/zip' || file.originalname.endsWith('.zip')) {
      cb(null, true);
    } else {
      cb(new Error('Only ZIP files are allowed'));
    }
  },
});

// Validation schemas
const contentRequestSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['PROGRAM', 'LESSON', 'QUIZ', 'DSA_PROBLEM', 'ASSESSMENT', 'REFERENCE']),
  json: z.record(z.unknown()),
  version: z.string().regex(/^\d+\.\d+\.\d+$/, 'Version must be in semver format'),
});

/**
 * @swagger
 * /content/{id}:
 *   get:
 *     summary: Get content by ID
 *     tags: [Content]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Content retrieved successfully
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const content = await database.prisma.cRO.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            email: true,
            role: true,
          }
        }
      }
    });
    
    if (!content) {
      const response: ApiResponse = {
        success: false,
        error: 'Content not found',
        message: 'The requested content could not be found'
      };
      return res.status(404).json(response);
    }
    
    const response: ApiResponse = {
      success: true,
      data: {
        id: content.id,
        type: content.type,
        json: content.json as Record<string, unknown>,
        version: content.version,
        owner_id: content.owner_id,
        created_at: content.created_at.toISOString(),
        updated_at: content.updated_at.toISOString(),
        owner: content.owner
      }
    };
    
    res.json(response);
  } catch (error) {
    logger.error('Get content failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Internal server error',
      message: 'Failed to retrieve content'
    };
    
    res.status(500).json(response);
  }
});

/**
 * @swagger
 * /content:
 *   post:
 *     summary: Create or update content
 *     tags: [Content]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Content created successfully
 */
router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    const contentData = contentRequestSchema.parse(req.body);
    
    if (!req.user) {
      const response: ApiResponse = {
        success: false,
        error: 'Unauthorized',
        message: 'Authentication required'
      };
      return res.status(401).json(response);
    }
    
    // Check if content already exists
    const existingContent = await database.prisma.cRO.findUnique({
      where: { id: contentData.id }
    });
    
    if (existingContent) {
      // Update existing content
      const updatedContent = await database.prisma.cRO.update({
        where: { id: contentData.id },
        data: {
          type: contentData.type,
          json: contentData.json,
          version: contentData.version,
          updated_at: new Date(),
        }
      });
      
      const response: ApiResponse = {
        success: true,
        data: {
          id: updatedContent.id,
          type: updatedContent.type,
          json: updatedContent.json as Record<string, unknown>,
          version: updatedContent.version,
          owner_id: updatedContent.owner_id,
          created_at: updatedContent.created_at.toISOString(),
          updated_at: updatedContent.updated_at.toISOString()
        }
      };
      
      res.json(response);
    } else {
      // Create new content
      const newContent = await database.prisma.cRO.create({
        data: {
          id: contentData.id,
          type: contentData.type,
          json: contentData.json,
          version: contentData.version,
          owner_id: req.user.id,
        }
      });
      
      const response: ApiResponse = {
        success: true,
        data: {
          id: newContent.id,
          type: newContent.type,
          json: newContent.json as Record<string, unknown>,
          version: newContent.version,
          owner_id: newContent.owner_id,
          created_at: newContent.created_at.toISOString(),
          updated_at: newContent.updated_at.toISOString()
        }
      };
      
      res.status(201).json(response);
    }
  } catch (error) {
    logger.error('Create/Update content failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Invalid content',
      message: error instanceof Error ? error.message : 'The content could not be created'
    };
    
    res.status(400).json(response);
  }
});

/**
 * @swagger
 * /packs/import:
 *   post:
 *     summary: Import content pack
 *     tags: [Content]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Pack imported successfully
 */
router.post('/packs/import', authenticate, upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      const response: ApiResponse = {
        success: false,
        error: 'No file uploaded',
        message: 'Please upload a ZIP file'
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

    // TODO: Implement ZIP extraction and CRO validation
    // For now, return mock response
    const packId = `pack-${Date.now()}`;
    
    // In a real implementation, you would:
    // 1. Extract ZIP file
    // 2. Validate manifest.json
    // 3. Validate each CRO against schema
    // 4. Import CROs to database
    // 5. Handle conflicts and versioning
    
    const response: ApiResponse = {
      success: true,
      data: {
        pack_id: packId,
        cros_imported: 0, // Will be actual count after implementation
        message: 'Pack import functionality will be implemented in next iteration'
      }
    };
    
    res.json(response);
  } catch (error) {
    logger.error('Import pack failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Import failed',
      message: error instanceof Error ? error.message : 'The pack could not be imported'
    };
    
    res.status(400).json(response);
  }
});

/**
 * @swagger
 * /packs/export:
 *   get:
 *     summary: Export content pack
 *     tags: [Content]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pack exported successfully
 */
router.get('/packs/export', authenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.query;
    
    if (!id || typeof id !== 'string') {
      const response: ApiResponse = {
        success: false,
        error: 'Missing pack ID',
        message: 'Pack ID is required'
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
    
    // TODO: Implement pack export functionality
    // For now, return mock response
    // In a real implementation, you would:
    // 1. Query CROs by pack/program ID
    // 2. Generate manifest.json
    // 3. Create ZIP file with CROs and assets
    // 4. Return file download
    
    const response: ApiResponse = {
      success: true,
      data: {
        message: 'Pack export functionality will be implemented in next iteration',
        pack_id: id,
        download_url: `/api/content/packs/download/${id}`
      }
    };
    
    res.json(response);
  } catch (error) {
    logger.error('Export pack failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Export failed',
      message: error instanceof Error ? error.message : 'The pack could not be exported'
    };
    
    res.status(400).json(response);
  }
});

export { router as contentRoutes };

