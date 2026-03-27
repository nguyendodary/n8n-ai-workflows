/**
 * AI Routes
 * Endpoints for AI operations
 */

const express = require('express');
const router = express.Router();
const geminiService = require('../services/gemini.service');
const { logger } = require('../utils/logger');

/**
 * POST /api/ai/classify-email
 * Classify an email into priority/newsletter/monitoring
 */
router.post('/classify-email', async (req, res) => {
  try {
    const { subject, body, from } = req.body;

    if (!subject || !body || !from) {
      return res.status(400).json({
        error: 'Missing required fields: subject, body, from'
      });
    }

    const result = await geminiService.classifyEmail(subject, body, from);
    logger.info('Email classified', { classification: result.classification });

    res.json(result);
  } catch (error) {
    logger.error('Email classification failed', { error: error.message });
    res.status(500).json({ error: 'Classification failed' });
  }
});

/**
 * POST /api/ai/generate-reply
 * Generate an email reply
 */
router.post('/generate-reply', async (req, res) => {
  try {
    const emailContext = req.body;

    if (!emailContext.subject || !emailContext.body || !emailContext.from) {
      return res.status(400).json({
        error: 'Missing required fields: subject, body, from'
      });
    }

    const result = await geminiService.generateReply(emailContext);
    logger.info('Reply generated');

    res.json(result);
  } catch (error) {
    logger.error('Reply generation failed', { error: error.message });
    res.status(500).json({ error: 'Reply generation failed' });
  }
});

/**
 * POST /api/ai/process-alert
 * Process a monitoring alert
 */
router.post('/process-alert', async (req, res) => {
  try {
    const alertData = req.body;

    if (!alertData || Object.keys(alertData).length === 0) {
      return res.status(400).json({ error: 'Alert data is required' });
    }

    const result = await geminiService.processAlert(alertData);
    logger.info('Alert processed', { severity: result.severity });

    res.json(result);
  } catch (error) {
    logger.error('Alert processing failed', { error: error.message });
    res.status(500).json({ error: 'Alert processing failed' });
  }
});

/**
 * POST /api/ai/generate
 * Generic text generation endpoint
 */
router.post('/generate', async (req, res) => {
  try {
    const { prompt, options } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const result = await geminiService.generate(prompt, options || {});
    res.json({ result });
  } catch (error) {
    logger.error('Generation failed', { error: error.message });
    res.status(500).json({ error: 'Generation failed' });
  }
});

module.exports = router;
