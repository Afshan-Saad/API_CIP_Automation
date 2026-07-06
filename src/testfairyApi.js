const client = require('./apiClient');

/**
 * TestFairy API wrapper for build operations
 */

/**
 * Copy a build to a new build
 * POST /api/1/projects/{project-id}/builds/{build-id}/copy
 * 
 * @param {string} projectId - The project ID
 * @param {string} buildId - The build ID to copy
 * @returns {Promise} - Response with copied build details
 */
async function copyBuild(projectId, buildId) {
  try {
    const response = await client.post(`/api/1/projects/${projectId}/builds/${buildId}/copy`);
    return response.data;
  } catch (error) {
    throw new Error(`Failed to copy build: ${error.message}`);
  }
}

/**
 * Get build details
 * GET /api/1/projects/{project-id}/builds/{build-id}
 * 
 * @param {string} projectId - The project ID
 * @param {string} buildId - The build ID
 * @returns {Promise} - Build details
 */
async function getBuild(projectId, buildId) {
  try {
    const response = await client.get(`/api/1/projects/${projectId}/builds/${buildId}`);
    return response.data;
  } catch (error) {
    throw new Error(`Failed to get build: ${error.message}`);
  }
}

/**
 * Get all builds for a project
 * GET /api/1/projects/{project-id}/builds
 * 
 * @param {string} projectId - The project ID
 * @returns {Promise} - List of builds
 */
async function listBuilds(projectId) {
  try {
    const response = await client.get(`/api/1/projects/${projectId}/builds`);
    return response.data;
  } catch (error) {
    throw new Error(`Failed to list builds: ${error.message}`);
  }
}

/**
 * List all webhooks
 * GET /api/1/webhooks
 * 
 * @returns {Promise} - List of all webhooks
 */
async function listWebhooks() {
  try {
    const response = await client.get('/api/1/webhooks');
    return response.data;
  } catch (error) {
    throw new Error(`Failed to list webhooks: ${error.message}`);
  }
}

/**
 * Get webhook details
 * GET /api/1/webhooks/{webhook-id}
 * 
 * @param {string} webhookId - The webhook ID
 * @returns {Promise} - Webhook details
 */
async function getWebhook(webhookId) {
  try {
    const response = await client.get(`/api/1/webhooks/${webhookId}`);
    return response.data;
  } catch (error) {
    throw new Error(`Failed to get webhook: ${error.message}`);
  }
}

/**
 * Create a new webhook
 * POST /api/1/webhooks
 * 
 * @param {Object} webhookData - Webhook configuration (url, events, etc.)
 * @returns {Promise} - Created webhook details with ID
 */
async function createWebhook(webhookData) {
  try {
    const response = await client.post('/api/1/webhooks', webhookData);
    return response.data;
  } catch (error) {
    throw new Error(`Failed to create webhook: ${error.message}`);
  }
}

/**
 * Update webhook
 * PUT /api/1/webhooks/{webhook-id}
 * 
 * @param {string} webhookId - The webhook ID
 * @param {Object} webhookData - Updated webhook configuration
 * @returns {Promise} - Updated webhook details
 */
async function updateWebhook(webhookId, webhookData) {
  try {
    const response = await client.put(`/api/1/webhooks/${webhookId}`, webhookData);
    return response.data;
  } catch (error) {
    throw new Error(`Failed to update webhook: ${error.message}`);
  }
}

/**
 * Delete webhook
 * DELETE /api/1/webhooks/{webhook-id}
 * 
 * @param {string} webhookId - The webhook ID
 * @returns {Promise} - Deletion confirmation
 */
async function deleteWebhook(webhookId) {
  try {
    const response = await client.delete(`/api/1/webhooks/${webhookId}`);
    return response.data;
  } catch (error) {
    throw new Error(`Failed to delete webhook: ${error.message}`);
  }
}

module.exports = {
  copyBuild,
  getBuild,
  listBuilds,
  listWebhooks,
  getWebhook,
  createWebhook,
  updateWebhook,
  deleteWebhook
};
