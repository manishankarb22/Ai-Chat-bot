const request = require('supertest');
const app = require('../backend/server');

// Test data
const testUser = {
  email: 'test@example.com',
  username: 'testuser123',
  password: 'TestPass123!'
};

let authToken;
let userId;

describe('NVIDIA Chatbot API Tests', () => {
  // Test server health
  describe('Health Check', () => {
    test('GET /health should return server status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
    });
  });

  // Authentication tests
  describe('Authentication', () => {
    test('POST /api/auth/signup should create a new user', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send(testUser)
        .expect(201);

      expect(response.body).toHaveProperty('message', 'User created successfully');
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('email', testUser.email);
      expect(response.body.user).toHaveProperty('username', testUser.username);
      expect(response.body.user).not.toHaveProperty('password');

      authToken = response.body.token;
      userId = response.body.user.id;
    });

    test('POST /api/auth/signup should reject duplicate email', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send(testUser)
        .expect(409);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('already exists');
    });

    test('POST /api/auth/signup should validate email format', async () => {
      const invalidUser = { ...testUser, email: 'invalid-email' };

      const response = await request(app)
        .post('/api/auth/signup')
        .send(invalidUser)
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation failed');
    });

    test('POST /api/auth/signup should validate password strength', async () => {
      const weakPasswordUser = { 
        ...testUser, 
        email: 'weak@example.com',
        username: 'weakuser',
        password: 'weak' 
      };

      const response = await request(app)
        .post('/api/auth/signup')
        .send(weakPasswordUser)
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation failed');
    });

    test('POST /api/auth/login should authenticate valid user', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Login successful');
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('email', testUser.email);
    });

    test('POST /api/auth/login should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongpassword'
        })
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Invalid email or password');
    });

    test('GET /api/auth/me should return user info when authenticated', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('email', testUser.email);
      expect(response.body.user).toHaveProperty('username', testUser.username);
    });

    test('GET /api/auth/me should reject unauthenticated requests', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    test('POST /api/auth/logout should succeed when authenticated', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Logout successful');
    });
  });

  // Chat functionality tests
  describe('Chat API', () => {
    test('POST /api/chat/message should require authentication', async () => {
      const response = await request(app)
        .post('/api/chat/message')
        .send({ message: 'Hello AI' })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    test('POST /api/chat/message should validate message format', async () => {
      const response = await request(app)
        .post('/api/chat/message')
        .set('Authorization', `Bearer ${authToken}`)
        .send({}) // Missing message
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation failed');
    });

    test('POST /api/chat/message should handle missing API key gracefully', async () => {
      // This test assumes NVIDIA_NIM_API_KEY is not set in test environment
      const response = await request(app)
        .post('/api/chat/message')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ message: 'Hello AI' })
        .expect(503);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('not configured');
    });

    test('GET /api/chat/models should require authentication', async () => {
      const response = await request(app)
        .get('/api/chat/models')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    test('GET /api/chat/health should require authentication', async () => {
      const response = await request(app)
        .get('/api/chat/health')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  // Rate limiting tests
  describe('Rate Limiting', () => {
    test('Should enforce rate limits on auth endpoints', async () => {
      // Make multiple rapid requests to trigger rate limit
      const promises = [];
      for (let i = 0; i < 15; i++) {
        promises.push(
          request(app)
            .post('/api/auth/login')
            .send({
              email: 'nonexistent@example.com',
              password: 'wrongpassword'
            })
        );
      }

      const responses = await Promise.all(promises);
      
      // At least one should be rate limited
      const rateLimitedResponse = responses.find(res => res.status === 429);
      expect(rateLimitedResponse).toBeDefined();
    });
  });

  // Error handling tests
  describe('Error Handling', () => {
    test('Should handle 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/api/nonexistent')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Route not found');
    });

    test('Should handle malformed JSON', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .send('{"invalid": json}')
        .expect(400);
    });
  });
});

module.exports = {
  testUser,
  authToken
};
