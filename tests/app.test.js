const request = require('supertest');
const app = require('../src/app');

describe('API smoke tests', () => {
  it('returns a healthy status from /health', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('returns a project list from /projects', async () => {
    const response = await request(app).get('/projects');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([{ id: 'p1', name: 'Demo Project' }]);
  });

  it('returns a sample user from /users/:id', async () => {
    const response = await request(app).get('/users/123');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ id: '123', name: 'Sample User' });
  });
});
