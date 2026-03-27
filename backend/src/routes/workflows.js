/**
 * Workflow Routes
 * Control and monitor n8n workflows
 */

const express = require('express');
const router = express.Router();
const { logger } = require('../utils/logger');

const N8N_BASE_URL = process.env.N8N_BASE_URL || 'http://n8n:5678';

/**
 * GET /api/workflows
 * List all workflows
 */
router.get('/', async (req, res) => {
  try {
    const response = await fetch(`${N8N_BASE_URL}/api/v1/workflows`, {
      headers: { 'Accept': 'application/json' }
    });

    if (!response.ok) {
      throw new Error(`n8n returned ${response.status}`);
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    logger.error('Failed to fetch workflows', { error: error.message });
    res.status(502).json({ error: 'Failed to communicate with n8n' });
  }
});

/**
 * POST /api/workflows/:id/activate
 * Activate a workflow
 */
router.post('/:id/activate', async (req, res) => {
  try {
    const response = await fetch(`${N8N_BASE_URL}/api/v1/workflows/${req.params.id}/activate`, {
      method: 'POST'
    });

    if (!response.ok) {
      throw new Error(`n8n returned ${response.status}`);
    }

    logger.info('Workflow activated', { workflowId: req.params.id });
    res.json({ success: true, message: 'Workflow activated' });
  } catch (error) {
    logger.error('Failed to activate workflow', {
      workflowId: req.params.id,
      error: error.message
    });
    res.status(502).json({ error: 'Failed to activate workflow' });
  }
});

/**
 * POST /api/workflows/:id/deactivate
 * Deactivate a workflow
 */
router.post('/:id/deactivate', async (req, res) => {
  try {
    const response = await fetch(`${N8N_BASE_URL}/api/v1/workflows/${req.params.id}/deactivate`, {
      method: 'POST'
    });

    if (!response.ok) {
      throw new Error(`n8n returned ${response.status}`);
    }

    logger.info('Workflow deactivated', { workflowId: req.params.id });
    res.json({ success: true, message: 'Workflow deactivated' });
  } catch (error) {
    logger.error('Failed to deactivate workflow', {
      workflowId: req.params.id,
      error: error.message
    });
    res.status(502).json({ error: 'Failed to deactivate workflow' });
  }
});

/**
 * GET /api/workflows/executions
 * List recent executions
 */
router.get('/executions', async (req, res) => {
  try {
    const limit = req.query.limit || 20;
    const response = await fetch(`${N8N_BASE_URL}/api/v1/executions?limit=${limit}`, {
      headers: { 'Accept': 'application/json' }
    });

    if (!response.ok) {
      throw new Error(`n8n returned ${response.status}`);
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    logger.error('Failed to fetch executions', { error: error.message });
    res.status(502).json({ error: 'Failed to fetch executions' });
  }
});

module.exports = router;
