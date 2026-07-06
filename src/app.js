const express = require('express');

const app = express();

// Middleware to parse JSON
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/projects', (req, res) => {
  res.json([{ id: 'p1', name: 'Demo Project' }]);
});

app.get('/users/:id', (req, res) => {
  res.json({ id: req.params.id, name: 'Sample User' });
});

// Mock TestFairy API endpoints for local testing
app.get('/api/1/projects/:projectId/builds', (req, res) => {
  res.json({
    builds: [
      { id: 'build-1', name: 'Build 1', status: 'completed' },
      { id: 'build-2', name: 'Build 2', status: 'completed' }
    ]
  });
});

app.get('/api/1/projects/:projectId/builds/:buildId', (req, res) => {
  res.json({
    id: req.params.buildId,
    projectId: req.params.projectId,
    name: `Build ${req.params.buildId}`,
    status: 'completed',
    createdAt: new Date().toISOString()
  });
});

app.post('/api/1/projects/:projectId/builds/:buildId/copy', (req, res) => {
  res.status(201).json({
    success: true,
    message: `Build ${req.params.buildId} copied successfully`,
    newBuildId: `build-${Date.now()}`,
    projectId: req.params.projectId,
    originalBuildId: req.params.buildId
  });
});

// Mock Webhook API endpoints
app.get('/api/1/webhooks', (req, res) => {
  res.json({
    webhooks: [
      {
        id: 'webhook-1',
        url: 'https://example.com/webhook',
        events: ['build.completed', 'test.finished'],
        enabled: true,
        createdAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 'webhook-2',
        url: 'https://example.com/notify',
        events: ['build.started'],
        enabled: false,
        createdAt: new Date(Date.now() - 172800000).toISOString()
      }
    ]
  });
});

app.get('/api/1/webhooks/:webhookId', (req, res) => {
  res.json({
    id: req.params.webhookId,
    url: `https://example.com/webhook/${req.params.webhookId}`,
    events: ['build.completed', 'test.finished'],
    enabled: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });
});

app.post('/api/1/webhooks', (req, res) => {
  res.status(201).json({
    id: `webhook-${Date.now()}`,
    url: req.body.url || 'https://example.com/webhook',
    events: req.body.events || ['build.completed'],
    enabled: true,
    createdAt: new Date().toISOString()
  });
});

app.put('/api/1/webhooks/:webhookId', (req, res) => {
  res.json({
    id: req.params.webhookId,
    url: req.body.url || 'https://example.com/webhook',
    events: req.body.events || ['build.completed'],
    enabled: req.body.enabled !== undefined ? req.body.enabled : true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date().toISOString()
  });
});

app.delete('/api/1/webhooks/:webhookId', (req, res) => {
  res.status(204).send();
});

module.exports = app;
