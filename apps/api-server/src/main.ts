/**
 * Train-in-Editor API Server
 * 
 * Implements EPIC E3 - API Server (Auth, Content, Progress)
 * Based on implementation_plan.md specifications
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import rateLimit from 'express-rate-limit';
import { ApiResponse, HealthResponse } from '@learn/types';
import { authRoutes } from './routes/auth';
import { contentRoutes } from './routes/content';
import { progressRoutes } from './routes/progress';
import { ragRoutes } from './routes/rag';
import { dsaRoutes } from './routes/dsa';
import { assessmentRoutes } from './routes/assessment';
import { errorHandler } from './middleware/errorHandler';
import { logger } from './utils/logger';
import { database } from './services/database';
import { emailService } from './services/email';
import { ollamaService } from './services/ollama';

const app = express();
const PORT = parseInt(process.env['PORT'] || '3000');

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env['RATE_LIMIT_WINDOW_MS'] || '900000'), // 15 minutes
  max: parseInt(process.env['RATE_LIMIT_MAX_REQUESTS'] || '100'), // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: 'Too Many Requests',
    message: 'Too many requests from this IP, please try again later.'
  }
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env['CORS_ORIGIN'] || 'http://localhost:3000',
  credentials: true
}));
app.use(compression());
app.use(limiter);
app.use(express.json({ limit: process.env['MAX_FILE_SIZE'] || '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Train-in-Editor API',
      version: '0.1.0',
      description: 'API for interactive programming education with DS&A, Git, and AI coaching'
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Development server'
      }
    ]
  },
  apis: ['./src/routes/*.ts']
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check endpoint
// AC: health endpoint /healthz, OpenAPI at /docs
app.get('/healthz', async (_req, res) => {
  try {
    const dbHealthy = await database.healthCheck();
    const emailHealthy = await emailService.testConnection();
    const ollamaHealthy = await ollamaService.healthCheck();
    
    const health: HealthResponse = {
      status: dbHealthy ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      services: {
        database: dbHealthy ? 'up' : 'down',
        email: emailHealthy ? 'up' : 'down',
        storage: 'up',
        ai: ollamaHealthy ? 'up' : 'down'
      },
      version: '0.1.0'
    };

    res.status(dbHealthy ? 200 : 503).json(health);
  } catch (error) {
    logger.error('Health check failed:', error);
    
    const health: HealthResponse = {
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'down',
        email: 'down',
        storage: 'down',
        ai: 'down'
      },
      version: '0.1.0'
    };

    res.status(503).json(health);
  }
});

// API Routes
app.use('/auth', authRoutes);
app.use('/content', contentRoutes);
app.use('/progress', progressRoutes);
app.use('/rag', ragRoutes);
app.use('/dsa', dsaRoutes);
app.use('/assessments', assessmentRoutes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  const response: ApiResponse = {
    success: false,
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`
  };
  res.status(404).json(response);
});

// Initialize services and start server
async function startServer() {
  try {
    // Connect to database
    await database.connect();
    logger.info('✅ Database connected successfully');

    // Test email service
    const emailWorking = await emailService.testConnection();
    if (emailWorking) {
      logger.info('✅ Email service configured successfully');
    } else {
      logger.warn('⚠️ Email service not configured - OTP emails will be logged to console');
    }

    // Test Ollama service
    const ollamaWorking = await ollamaService.healthCheck();
    if (ollamaWorking) {
      logger.info('✅ Ollama AI service configured successfully');
    } else {
      logger.warn('⚠️ Ollama AI service not available - AI features will be limited');
    }

    // Start server
    const host = process.env['API_HOST'] || '0.0.0.0';
    app.listen(PORT, host, () => {
      logger.info(`🚀 Train-in-Editor API Server running on ${host}:${PORT}`);
      logger.info(`📚 API Documentation available at http://${host}:${PORT}/docs`);
      logger.info(`🏥 Health check available at http://${host}:${PORT}/healthz`);
      logger.info(`🌍 Environment: ${process.env['NODE_ENV'] || 'development'}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Received SIGINT, shutting down gracefully...');
  await database.disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, shutting down gracefully...');
  await database.disconnect();
  process.exit(0);
});

// Start the server
startServer();

export default app;

