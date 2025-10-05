/**
 * Authentication Routes
 * Implements EPIC E3, T3.2 - Auth with email OTP, JWT issuance, roles
 * AC: /auth/otp, /auth/verify return JWT; RBAC middleware
 */

import { Router } from 'express';
import { z } from 'zod';
import { ApiResponse, OTPRequest, OTPResponse, VerifyRequest, VerifyResponse } from '@learn/types';
import { logger } from '../utils/logger';
import { database } from '../services/database';
import { jwtService } from '../services/jwt';
import { emailService } from '../services/email';

const router = Router();

// Validation schemas
const otpRequestSchema = z.object({
  email: z.string().email('Invalid email format')
});

const verifyRequestSchema = z.object({
  email: z.string().email('Invalid email format'),
  code: z.string().min(6, 'Code must be at least 6 characters')
});

// OTP expiration time (10 minutes)
const OTP_EXPIRY_MINUTES = 10;

/**
 * @swagger
 * /auth/otp:
 *   post:
 *     summary: Request OTP for authentication
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: OTP sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     ok:
 *                       type: boolean
 */
router.post('/otp', async (req, res) => {
  try {
    const { email } = otpRequestSchema.parse(req.body);
    
    // Generate 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    
    // Store OTP in database (upsert)
    await database.prisma.oTP.upsert({
      where: { email },
      update: {
        code,
        expires_at: expiresAt,
      },
      create: {
        email,
        code,
        expires_at: expiresAt,
      },
    });
    
    // Send OTP email
    const emailSent = await emailService.sendOTP(email, code);
    
    if (!emailSent) {
      logger.warn(`Failed to send OTP email to ${email}, but OTP was generated: ${code}`);
    }
    
    const response: ApiResponse<OTPResponse> = {
      success: true,
      data: {
        ok: true,
        message: 'OTP sent to your email'
      }
    };
    
    res.json(response);
  } catch (error) {
    logger.error('OTP request failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Invalid request',
      message: error instanceof Error ? error.message : 'Unknown error'
    };
    
    res.status(400).json(response);
  }
});

/**
 * @swagger
 * /auth/verify:
 *   post:
 *     summary: Verify OTP and get JWT token
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               code:
 *                 type: string
 *     responses:
 *       200:
 *         description: Authentication successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     jwt:
 *                       type: string
 *                     refreshToken:
 *                       type: string
 *                     user:
 *                       type: object
 */
router.post('/verify', async (req, res) => {
  try {
    const { email, code } = verifyRequestSchema.parse(req.body);
    
    // Check OTP in database
    const storedOtp = await database.prisma.oTP.findUnique({
      where: { email }
    });
    
    if (!storedOtp) {
      const response: ApiResponse = {
        success: false,
        error: 'OTP not found',
        message: 'Please request a new OTP'
      };
      return res.status(400).json(response);
    }
    
    if (storedOtp.expires_at < new Date()) {
      // Clean up expired OTP
      await database.prisma.oTP.delete({
        where: { email }
      });
      
      const response: ApiResponse = {
        success: false,
        error: 'OTP expired',
        message: 'Please request a new OTP'
      };
      return res.status(400).json(response);
    }
    
    if (storedOtp.code !== code) {
      const response: ApiResponse = {
        success: false,
        error: 'Invalid OTP',
        message: 'Please check your code and try again'
      };
      return res.status(400).json(response);
    }
    
    // Remove used OTP
    await database.prisma.oTP.delete({
      where: { email }
    });
    
    // Find or create user
    let user = await database.prisma.user.findUnique({
      where: { email }
    });
    
    if (!user) {
      // Create new user
      user = await database.prisma.user.create({
        data: {
          email,
          role: 'STUDENT',
        }
      });
      
      // Send welcome email
      await emailService.sendWelcomeEmail(email, email.split('@')[0]);
    }
    
    // Generate JWT tokens
    const userData = {
      id: user.id,
      email: user.email,
      role: user.role.toLowerCase() as 'student' | 'instructor' | 'admin',
      cohort_id: user.cohort_id || undefined,
      created_at: user.created_at.toISOString()
    };
    
    const jwt = jwtService.generateAccessToken(userData);
    const refreshToken = jwtService.generateRefreshToken(userData);
    
    const response: ApiResponse<VerifyResponse> = {
      success: true,
      data: {
        jwt,
        refreshToken,
        user: userData
      }
    };
    
    res.json(response);
  } catch (error) {
    logger.error('OTP verification failed:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Invalid request',
      message: error instanceof Error ? error.message : 'Unknown error'
    };
    
    res.status(400).json(response);
  }
});

export { router as authRoutes };

