/**
 * API Server Tests
 * Basic integration tests for the API endpoints
 */

import request from 'supertest';
import app from '../main';

describe('API Server', () => {
  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/healthz')
        .expect(200);

      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('services');
      expect(response.body).toHaveProperty('version');
    });
  });

  describe('Authentication', () => {
    it('should request OTP for valid email', async () => {
      const response = await request(app)
        .post('/auth/otp')
        .send({ email: 'test@example.com' })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('ok', true);
    });

    it('should reject invalid email format', async () => {
      const response = await request(app)
        .post('/auth/otp')
        .send({ email: 'invalid-email' })
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('Content Management', () => {
    it('should return 404 for non-existent content', async () => {
      const response = await request(app)
        .get('/content/non-existent-id')
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error', 'Content not found');
    });
  });

  describe('Progress', () => {
    it('should return programs list', async () => {
      const response = await request(app)
        .get('/progress/programs')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('programs');
      expect(Array.isArray(response.body.data.programs)).toBe(true);
    });

    it('should require authentication for enrollment', async () => {
      const response = await request(app)
        .post('/progress/enroll')
        .send({ programId: 'test-program' })
        .expect(401);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error', 'Unauthorized');
    });
  });

  describe('RAG', () => {
    it('should return search results', async () => {
      const response = await request(app)
        .get('/rag/search?q=git')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('hits');
      expect(Array.isArray(response.body.data.hits)).toBe(true);
    });

    it('should require query parameter', async () => {
      const response = await request(app)
        .get('/rag/search')
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error', 'Missing query');
    });
  });

  describe('DS&A', () => {
    it('should process code submission', async () => {
      const response = await request(app)
        .post('/dsa/submit')
        .send({
          croId: 'test-problem',
          lang: 'typescript',
          source: 'function twoSum(nums, target) { return [0, 1]; }'
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('verdict');
      expect(response.body.data).toHaveProperty('metrics');
      expect(response.body.data).toHaveProperty('hints');
    });

    it('should require all submission fields', async () => {
      const response = await request(app)
        .post('/dsa/submit')
        .send({
          croId: 'test-problem'
          // missing lang and source
        })
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error', 'Missing required fields');
    });
  });

  describe('Assessments', () => {
    it('should start assessment', async () => {
      const response = await request(app)
        .post('/assessments/start')
        .send({ assessmentId: 'test-assessment' })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('runId');
      expect(response.body.data).toHaveProperty('endsAt');
    });

    it('should require assessment ID', async () => {
      const response = await request(app)
        .post('/assessments/start')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error', 'Missing assessment ID');
    });
  });
});
