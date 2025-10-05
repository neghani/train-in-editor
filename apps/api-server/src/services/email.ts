/**
 * Email Service
 * Implements PRINCIPLES.md standards for OTP email delivery
 */

import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';

interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

class EmailService {
  private transporter: nodemailer.Transporter | null = null;
  private isConfigured = false;

  constructor() {
    this.initializeTransporter();
  }

  private initializeTransporter(): void {
    const config: EmailConfig = {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || '',
      },
    };

    // Check if email is configured
    if (!config.auth.user || !config.auth.pass) {
      logger.warn('Email service not configured. OTP emails will be logged to console.');
      this.isConfigured = false;
      return;
    }

    try {
      this.transporter = nodemailer.createTransporter(config);
      this.isConfigured = true;
      logger.info('Email service initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize email service:', error);
      this.isConfigured = false;
    }
  }

  /**
   * Send OTP email
   */
  public async sendOTP(email: string, code: string): Promise<boolean> {
    const subject = 'Your Train-in-Editor Verification Code';
    const html = this.generateOTPEmailHTML(code);
    const text = this.generateOTPEmailText(code);

    if (!this.isConfigured) {
      // Log to console in development
      logger.info(`OTP for ${email}: ${code}`);
      logger.info('Email content:', { subject, text });
      return true;
    }

    try {
      const info = await this.transporter!.sendMail({
        from: `"Train-in-Editor" <${process.env.SMTP_USER}>`,
        to: email,
        subject,
        text,
        html,
      });

      logger.info('OTP email sent successfully', {
        messageId: info.messageId,
        to: email,
      });

      return true;
    } catch (error) {
      logger.error('Failed to send OTP email:', error);
      return false;
    }
  }

  /**
   * Send welcome email
   */
  public async sendWelcomeEmail(email: string, name: string): Promise<boolean> {
    const subject = 'Welcome to Train-in-Editor!';
    const html = this.generateWelcomeEmailHTML(name);
    const text = this.generateWelcomeEmailText(name);

    if (!this.isConfigured) {
      logger.info(`Welcome email for ${email}: ${name}`);
      return true;
    }

    try {
      const info = await this.transporter!.sendMail({
        from: `"Train-in-Editor" <${process.env.SMTP_USER}>`,
        to: email,
        subject,
        text,
        html,
      });

      logger.info('Welcome email sent successfully', {
        messageId: info.messageId,
        to: email,
      });

      return true;
    } catch (error) {
      logger.error('Failed to send welcome email:', error);
      return false;
    }
  }

  /**
   * Generate OTP email HTML template
   */
  private generateOTPEmailHTML(code: string): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Verification Code</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f8fafc; }
            .code { font-size: 32px; font-weight: bold; color: #2563eb; text-align: center; padding: 20px; background: white; border-radius: 8px; margin: 20px 0; }
            .footer { text-align: center; color: #666; font-size: 14px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Train-in-Editor</h1>
            </div>
            <div class="content">
              <h2>Your Verification Code</h2>
              <p>Use the following code to verify your email address:</p>
              <div class="code">${code}</div>
              <p>This code will expire in 10 minutes.</p>
              <p>If you didn't request this code, please ignore this email.</p>
            </div>
            <div class="footer">
              <p>© 2024 Train-in-Editor. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Generate OTP email text template
   */
  private generateOTPEmailText(code: string): string {
    return `
Train-in-Editor Verification Code

Your verification code is: ${code}

This code will expire in 10 minutes.

If you didn't request this code, please ignore this email.

© 2024 Train-in-Editor. All rights reserved.
    `.trim();
  }

  /**
   * Generate welcome email HTML template
   */
  private generateWelcomeEmailHTML(name: string): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Welcome to Train-in-Editor</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f8fafc; }
            .cta { background: #2563eb; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
            .footer { text-align: center; color: #666; font-size: 14px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to Train-in-Editor!</h1>
            </div>
            <div class="content">
              <h2>Hello ${name}!</h2>
              <p>Welcome to Train-in-Editor, your interactive programming education platform.</p>
              <p>You can now:</p>
              <ul>
                <li>Select and enroll in programming courses</li>
                <li>Practice DS&A problems with real-time feedback</li>
                <li>Learn Git and GitHub workflows</li>
                <li>Get AI-powered coaching and hints</li>
              </ul>
              <p>Ready to start learning? Open VS Code and install the Train-in-Editor extension!</p>
            </div>
            <div class="footer">
              <p>© 2024 Train-in-Editor. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Generate welcome email text template
   */
  private generateWelcomeEmailText(name: string): string {
    return `
Welcome to Train-in-Editor!

Hello ${name}!

Welcome to Train-in-Editor, your interactive programming education platform.

You can now:
- Select and enroll in programming courses
- Practice DS&A problems with real-time feedback
- Learn Git and GitHub workflows
- Get AI-powered coaching and hints

Ready to start learning? Open VS Code and install the Train-in-Editor extension!

© 2024 Train-in-Editor. All rights reserved.
    `.trim();
  }

  /**
   * Test email configuration
   */
  public async testConnection(): Promise<boolean> {
    if (!this.isConfigured) {
      return false;
    }

    try {
      await this.transporter!.verify();
      logger.info('Email service connection verified');
      return true;
    } catch (error) {
      logger.error('Email service connection failed:', error);
      return false;
    }
  }
}

export const emailService = new EmailService();
export default emailService;
