/**
 * Google Gemini AI Service
 * Handles all AI operations with retry logic and error handling
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const { logger } = require('../utils/logger');
const { getCache } = require('../middleware/cache');

class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.modelName = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
    this.maxTokens = parseInt(process.env.GEMINI_MAX_TOKENS) || 2048;
    this.temperature = parseFloat(process.env.GEMINI_TEMPERATURE) || 0.7;
    this.maxRetries = 3;
    this.retryDelay = 1000;
    this._model = null;

    if (!this.apiKey) {
      logger.warn('GEMINI_API_KEY not set - AI features will not work until configured');
    } else {
      logger.info('GeminiService initialized', {
        model: this.modelName,
        maxTokens: this.maxTokens
      });
    }
  }

  _getModel() {
    if (!this.apiKey) {
      throw new Error('GEMINI_API_KEY is required - set it in .env');
    }
    if (!this._model) {
      this.genAI = new GoogleGenerativeAI(this.apiKey);
      this._model = this.genAI.getGenerativeModel({
        model: this.modelName,
        generationConfig: {
          maxOutputTokens: this.maxTokens,
          temperature: this.temperature
        }
      });
    }
    return this._model;
  }

  /**
   * Generate content with retry logic
   */
  async generate(prompt, options = {}) {
    const { retries = this.maxRetries, useCache = true } = options;
    const cacheKey = `gemini_${Buffer.from(prompt).toString('base64').slice(0, 64)}`;

    // Check cache
    if (useCache) {
      const cache = getCache();
      const cached = cache.get(cacheKey);
      if (cached) {
        logger.debug('Gemini cache hit');
        return cached;
      }
    }

    let lastError;
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        logger.info('Gemini API call', { attempt, model: this.modelName });
        const result = await this._getModel().generateContent(prompt);
        const response = result.response.text();

        // Store in cache
        if (useCache) {
          const cache = getCache();
          cache.set(cacheKey, response);
        }

        return response;
      } catch (error) {
        lastError = error;
        logger.warn('Gemini API attempt failed', {
          attempt,
          error: error.message
        });

        if (attempt < retries) {
          await this._delay(this.retryDelay * attempt);
        }
      }
    }

    logger.error('Gemini API failed after retries', {
      retries,
      error: lastError.message
    });
    throw lastError;
  }

  /**
   * Classify email content
   */
  async classifyEmail(subject, body, from) {
    const prompt = this._buildClassificationPrompt(subject, body, from);
    const response = await this.generate(prompt);

    try {
      const parsed = JSON.parse(response);
      return {
        classification: parsed.classification || 'priority',
        confidence: parsed.confidence || 0.5,
        reasoning: parsed.reasoning || '',
        suggestedAction: parsed.suggestedAction || 'review'
      };
    } catch (e) {
      logger.warn('Failed to parse classification response', { response });
      return {
        classification: 'priority',
        confidence: 0.3,
        reasoning: response,
        suggestedAction: 'review'
      };
    }
  }

  /**
   * Generate email reply
   */
  async generateReply(emailContext) {
    const prompt = this._buildReplyPrompt(emailContext);
    const response = await this.generate(prompt, { useCache: false });

    return {
      reply: response.trim(),
      generatedAt: new Date().toISOString()
    };
  }

  /**
   * Process monitoring alert
   */
  async processAlert(alertData) {
    const prompt = this._buildAlertPrompt(alertData);
    const response = await this.generate(prompt);

    try {
      return JSON.parse(response);
    } catch (e) {
      return {
        severity: 'medium',
        actionRequired: true,
        summary: response,
        recommendedAction: 'Investigate alert manually'
      };
    }
  }

  // --- Prompt Templates ---

  _buildClassificationPrompt(subject, body, from) {
    return `You are an email classifier. Analyze this email and return ONLY valid JSON.

Email:
From: ${from}
Subject: ${subject}
Body: ${body.substring(0, 2000)}

Classify into one of these categories:
- "priority": Requires personal attention or response
- "newsletter": Marketing, updates, subscriptions
- "monitoring": System alerts, infrastructure notifications

Return JSON with this exact structure:
{
  "classification": "priority|newsletter|monitoring",
  "confidence": 0.0-1.0,
  "reasoning": "brief explanation",
  "suggestedAction": "reply|archive|forward|review"
}`;
  }

  _buildReplyPrompt(context) {
    return `You are a professional email assistant. Generate a reply for this email.

Context:
- Sender: ${context.from}
- Subject: ${context.subject}
- Email body: ${context.body.substring(0, 2000)}
- Tone: ${context.tone || 'professional'}
- Key points to address: ${context.keyPoints || 'Address all points raised'}

Write a concise, professional reply. Do not include subject line or signature placeholders.
Keep the reply under 200 words.`;
  }

  _buildAlertPrompt(alertData) {
    return `Analyze this infrastructure alert and return ONLY valid JSON.

Alert: ${JSON.stringify(alertData, null, 2)}

Return JSON:
{
  "severity": "critical|high|medium|low",
  "actionRequired": true/false,
  "summary": "one-line summary",
  "rootCause": "likely cause",
  "recommendedAction": "specific action to take",
  "notionTaskTitle": "short title for task",
  "notionTaskDescription": "detailed description for Notion task"
}`;
  }

  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new GeminiService();
