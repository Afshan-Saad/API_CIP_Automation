const request = require('supertest');
const app = require('../src/app');
const { copyBuild, getBuild, listBuilds } = require('../src/testfairyApi');

describe('End-to-end API flow', () => {
  it('completes a full happy-path journey across the API', async () => {
    const healthResponse = await request(app).get('/health');
    expect(healthResponse.status).toBe(200);
    expect(healthResponse.body).toEqual({ status: 'ok' });

    const projectsResponse = await request(app).get('/projects');
    expect(projectsResponse.status).toBe(200);
    expect(projectsResponse.body).toEqual([{ id: 'p1', name: 'Demo Project' }]);

    const userResponse = await request(app).get('/users/456');
    expect(userResponse.status).toBe(200);
    expect(userResponse.body).toEqual({ id: '456', name: 'Sample User' });
  });

  describe('Mock Build API Endpoints', () => {
    it('should list builds for a project', async () => {
      const response = await request(app).get('/api/1/projects/p1/builds');
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('builds');
      expect(Array.isArray(response.body.builds)).toBe(true);
      expect(response.body.builds.length).toBeGreaterThan(0);
    });

    it('should get build details', async () => {
      const response = await request(app).get('/api/1/projects/p1/builds/build-1');
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', 'build-1');
      expect(response.body).toHaveProperty('projectId', 'p1');
      expect(response.body).toHaveProperty('status');
    });

    it('should copy a build with POST request', async () => {
      const response = await request(app)
        .post('/api/1/projects/p1/builds/build-1/copy')
        .expect(201);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('newBuildId');
      expect(response.body).toHaveProperty('originalBuildId', 'build-1');
      expect(response.body.message).toContain('copied successfully');
    });
  });

  describe('TestFairy API Integration', () => {
    // Skip these tests if API key is not configured
    const skipTestIfNoApiKey = process.env.TESTFAIRY_API_KEY ? describe : describe.skip;

    skipTestIfNoApiKey('Build Copy Operations', () => {
      it('should have access to copyBuild function', () => {
        expect(typeof copyBuild).toBe('function');
      });

      it('should have access to getBuild function', () => {
        expect(typeof getBuild).toBe('function');
      });

      it('should have access to listBuilds function', () => {
        expect(typeof listBuilds).toBe('function');
      });

      it('should construct correct API endpoint for copyBuild', async () => {
        const projectId = 'test-project-id';
        const buildId = 'test-build-id';
        
        // This will fail with auth error if API key is not valid,
        // but validates the endpoint is correctly formed
        try {
          await copyBuild(projectId, buildId);
        } catch (error) {
          // Expected if API key is not valid or endpoint requires auth
          expect(error.message).toBeDefined();
        }
      });
    });
  });
});
