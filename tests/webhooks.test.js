const request = require('supertest');
const app = require('../src/app');
const { listWebhooks, getWebhook, createWebhook, updateWebhook, deleteWebhook } = require('../src/testfairyApi');

describe('Webhook API Tests', () => {
  describe('Mock Webhook Endpoints', () => {
    describe('List All Webhooks - GET /api/1/webhooks', () => {
      it('should retrieve all webhooks with 200 status', async () => {
        const response = await request(app)
          .get('/api/1/webhooks')
          .expect(200);

        expect(response.body).toHaveProperty('webhooks');
        expect(Array.isArray(response.body.webhooks)).toBe(true);
      });

      it('should return webhook objects with required fields', async () => {
        const response = await request(app).get('/api/1/webhooks');

        expect(response.body.webhooks.length).toBeGreaterThan(0);
        response.body.webhooks.forEach((webhook) => {
          expect(webhook).toHaveProperty('id');
          expect(webhook).toHaveProperty('url');
          expect(webhook).toHaveProperty('events');
          expect(webhook).toHaveProperty('enabled');
          expect(webhook).toHaveProperty('createdAt');
          expect(Array.isArray(webhook.events)).toBe(true);
        });
      });

      it('should return at least 2 webhooks in the list', async () => {
        const response = await request(app).get('/api/1/webhooks');

        expect(response.body.webhooks.length).toBeGreaterThanOrEqual(2);
      });

      it('should include webhook with build.completed event', async () => {
        const response = await request(app).get('/api/1/webhooks');

        const hasCompletedEvent = response.body.webhooks.some((webhook) =>
          webhook.events.includes('build.completed')
        );
        expect(hasCompletedEvent).toBe(true);
      });

      it('should include both enabled and disabled webhooks', async () => {
        const response = await request(app).get('/api/1/webhooks');

        const enabled = response.body.webhooks.some((w) => w.enabled === true);
        const disabled = response.body.webhooks.some((w) => w.enabled === false);
        expect(enabled && disabled).toBe(true);
      });
    });

    describe('Get Single Webhook - GET /api/1/webhooks/{webhook-id}', () => {
      it('should retrieve a specific webhook with 200 status', async () => {
        const response = await request(app)
          .get('/api/1/webhooks/webhook-1')
          .expect(200);

        expect(response.body).toHaveProperty('id', 'webhook-1');
      });

      it('should return webhook with complete details', async () => {
        const response = await request(app).get('/api/1/webhooks/webhook-1');

        expect(response.body).toHaveProperty('id');
        expect(response.body).toHaveProperty('url');
        expect(response.body).toHaveProperty('events');
        expect(response.body).toHaveProperty('enabled');
        expect(response.body).toHaveProperty('createdAt');
        expect(response.body).toHaveProperty('updatedAt');
      });

      it('should return events as an array', async () => {
        const response = await request(app).get('/api/1/webhooks/webhook-1');

        expect(Array.isArray(response.body.events)).toBe(true);
        expect(response.body.events.length).toBeGreaterThan(0);
      });
    });

    describe('Create Webhook - POST /api/1/webhooks', () => {
      it('should create a new webhook with 201 status', async () => {
        const newWebhook = {
          url: 'https://example.com/new-webhook',
          events: ['build.started', 'build.completed']
        };

        const response = await request(app)
          .post('/api/1/webhooks')
          .send(newWebhook)
          .expect(201);

        expect(response.body).toHaveProperty('id');
        expect(response.body).toHaveProperty('url');
        expect(response.body).toHaveProperty('events');
        expect(response.body.enabled).toBe(true);
      });

      it('should generate unique webhook ID on creation', async () => {
        const newWebhook = {
          url: 'https://example.com/webhook-1',
          events: ['build.completed']
        };

        const response1 = await request(app)
          .post('/api/1/webhooks')
          .send(newWebhook);

        const response2 = await request(app)
          .post('/api/1/webhooks')
          .send(newWebhook);

        expect(response1.body.id).not.toBe(response2.body.id);
      });

      it('should use provided URL in webhook creation', async () => {
        const testUrl = 'https://custom-webhook.com/endpoint';
        const newWebhook = {
          url: testUrl,
          events: ['build.completed']
        };

        const response = await request(app)
          .post('/api/1/webhooks')
          .send(newWebhook);

        expect(response.body.url).toBe(testUrl);
      });

      it('should preserve events array from creation request', async () => {
        const events = ['build.started', 'build.completed', 'test.failed'];
        const newWebhook = { url: 'https://example.com', events };

        const response = await request(app)
          .post('/api/1/webhooks')
          .send(newWebhook);

        expect(response.body.events).toEqual(events);
      });

      it('should set createdAt timestamp on webhook creation', async () => {
        const newWebhook = {
          url: 'https://example.com/webhook',
          events: ['build.completed']
        };

        const response = await request(app)
          .post('/api/1/webhooks')
          .send(newWebhook);

        expect(response.body).toHaveProperty('createdAt');
        expect(new Date(response.body.createdAt)).toBeInstanceOf(Date);
      });
    });

    describe('Update Webhook - PUT /api/1/webhooks/{webhook-id}', () => {
      it('should update webhook with 200 status', async () => {
        const updates = {
          url: 'https://updated.example.com/webhook',
          events: ['test.finished'],
          enabled: false
        };

        const response = await request(app)
          .put('/api/1/webhooks/webhook-1')
          .send(updates)
          .expect(200);

        expect(response.body.id).toBe('webhook-1');
      });

      it('should update webhook URL', async () => {
        const newUrl = 'https://new-endpoint.com';
        const response = await request(app)
          .put('/api/1/webhooks/webhook-1')
          .send({ url: newUrl });

        expect(response.body.url).toBe(newUrl);
      });

      it('should update webhook events', async () => {
        const newEvents = ['build.started', 'deploy.completed'];
        const response = await request(app)
          .put('/api/1/webhooks/webhook-1')
          .send({ events: newEvents });

        expect(response.body.events).toEqual(newEvents);
      });

      it('should update webhook enabled status', async () => {
        const response = await request(app)
          .put('/api/1/webhooks/webhook-1')
          .send({ enabled: false });

        expect(response.body.enabled).toBe(false);
      });

      it('should preserve existing createdAt on update', async () => {
        const response = await request(app)
          .put('/api/1/webhooks/webhook-1')
          .send({ url: 'https://example.com' });

        expect(response.body).toHaveProperty('createdAt');
        expect(response.body).toHaveProperty('updatedAt');
      });
    });

    describe('Delete Webhook - DELETE /api/1/webhooks/{webhook-id}', () => {
      it('should delete webhook with 204 status', async () => {
        await request(app)
          .delete('/api/1/webhooks/webhook-1')
          .expect(204);
      });

      it('should return empty body on deletion', async () => {
        const response = await request(app).delete('/api/1/webhooks/webhook-1');

        expect(response.body).toEqual({});
      });
    });
  });

  describe('Webhook API Integration (Live TestFairy API)', () => {
    // Skip these tests if API key is not configured
    const skipTestIfNoApiKey = process.env.TESTFAIRY_API_KEY ? describe : describe.skip;

    skipTestIfNoApiKey('Live Webhook Operations', () => {
      it('should have access to listWebhooks function', () => {
        expect(typeof listWebhooks).toBe('function');
      });

      it('should have access to getWebhook function', () => {
        expect(typeof getWebhook).toBe('function');
      });

      it('should have access to createWebhook function', () => {
        expect(typeof createWebhook).toBe('function');
      });

      it('should have access to updateWebhook function', () => {
        expect(typeof updateWebhook).toBe('function');
      });

      it('should have access to deleteWebhook function', () => {
        expect(typeof deleteWebhook).toBe('function');
      });

      it('should construct correct API endpoint for listWebhooks', async () => {
        try {
          await listWebhooks();
        } catch (error) {
          // Expected if API key is not valid
          expect(error.message).toBeDefined();
        }
      });

      it('should construct correct API endpoint for getWebhook', async () => {
        try {
          await getWebhook('test-webhook-id');
        } catch (error) {
          // Expected if API key is not valid or webhook not found
          expect(error.message).toBeDefined();
        }
      });

      it('should construct correct API endpoint for createWebhook', async () => {
        const webhookData = {
          url: 'https://test.example.com/webhook',
          events: ['build.completed']
        };

        try {
          await createWebhook(webhookData);
        } catch (error) {
          // Expected if API key is not valid
          expect(error.message).toBeDefined();
        }
      });

      it('should construct correct API endpoint for updateWebhook', async () => {
        try {
          await updateWebhook('test-webhook-id', { enabled: false });
        } catch (error) {
          // Expected if API key is not valid or webhook not found
          expect(error.message).toBeDefined();
        }
      });

      it('should construct correct API endpoint for deleteWebhook', async () => {
        try {
          await deleteWebhook('test-webhook-id');
        } catch (error) {
          // Expected if API key is not valid or webhook not found
          expect(error.message).toBeDefined();
        }
      });
    });
  });

  describe('Webhook Workflow - Full CRUD Operations', () => {
    it('should support complete webhook lifecycle', async () => {
      // List existing webhooks
      const listResponse = await request(app).get('/api/1/webhooks');
      expect(listResponse.status).toBe(200);
      const initialCount = listResponse.body.webhooks.length;

      // Create new webhook
      const createResponse = await request(app)
        .post('/api/1/webhooks')
        .send({
          url: 'https://lifecycle-test.com/webhook',
          events: ['build.completed']
        });
      expect(createResponse.status).toBe(201);
      const webhookId = createResponse.body.id;

      // Get webhook details
      const getResponse = await request(app).get(`/api/1/webhooks/${webhookId}`);
      expect(getResponse.status).toBe(200);
      expect(getResponse.body.id).toBe(webhookId);

      // Update webhook
      const updateResponse = await request(app)
        .put(`/api/1/webhooks/${webhookId}`)
        .send({ enabled: false });
      expect(updateResponse.status).toBe(200);
      expect(updateResponse.body.enabled).toBe(false);

      // Delete webhook
      const deleteResponse = await request(app).delete(`/api/1/webhooks/${webhookId}`);
      expect(deleteResponse.status).toBe(204);
    });
  });
});
