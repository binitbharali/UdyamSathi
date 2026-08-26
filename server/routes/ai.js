import { Router } from 'express';
import { checkRateLimit } from '../utils/auth.js';
import { generateAiChatReply, generateAiSchemeExplanation } from '../services/aiService.js';

export const aiRouter = Router();

/**
 * ----------------------------------------------------------------------------
 * 1. AI Assistant Chat Endpoint
 * ----------------------------------------------------------------------------
 * Method: POST /api/ai-chat
 * Description: Interacts with the "Ask UdyamSathi" AI assistant. The backend
 *              injects ground-truth verified government scheme information and
 *              the entrepreneur's context into the Gemini prompt securely.
 *              Rate limited to 30 requests per minute per IP.
 * 
 * Request Body:
 * {
 *   "message": "Which scheme is best for a female artisan in Assam?",
 *   "userProfile": { "socialCategory": "SC", "gender": "Female", ... } // optional
 * }
 * 
 * Response:
 * {
 *   "reply": "Based on verified scheme data, you are eligible for..."
 * }
 */
aiRouter.post('/ai-chat', async (req, res) => {
  try {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    
    // Enforce IP-based rate limiting (30 requests per 60 seconds)
    const rateCheck = checkRateLimit('ai_chat', clientIp, 30, 60 * 1000);
    if (!rateCheck.allowed) {
      res.status(429).json({ 
        error: `AI rate limit reached. Please wait ${rateCheck.retryAfterSeconds} seconds before sending another message.` 
      });
      return;
    }

    const { message, userProfile } = req.body;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Message is required and must be a string' });
      return;
    }

    const reply = await generateAiChatReply(message, userProfile);
    res.json({ reply });
  } catch (err) {
    console.error('Error in /api/ai-chat:', err);
    // Graceful fallback response if remote AI is unreachable
    res.json({
      reply: 'We could not reach the live AI service at this second, but you can explore verified scheme details and document checklists directly in the dashboard tabs.'
    });
  }
});

/**
 * ----------------------------------------------------------------------------
 * 2. AI Scheme Explanation Generator
 * ----------------------------------------------------------------------------
 * Method: POST /api/ai-explain
 * Description: Generates a concise, jargon-free 3-point explanation tailored to
 *              the user's profile explaining why a specific scheme fits them.
 * 
 * Request Body:
 * {
 *   "schemeId": "pm-vishwakarma",
 *   "userProfile": { ... } // optional
 * }
 * 
 * Response:
 * {
 *   "explanation": "**Key Highlights for PM Vishwakarma:**\n1. ..."
 * }
 */
aiRouter.post('/ai-explain', async (req, res) => {
  try {
    const { schemeId, userProfile } = req.body;

    if (!schemeId) {
      res.status(400).json({ error: 'Scheme ID is required' });
      return;
    }

    const explanation = await generateAiSchemeExplanation(schemeId, userProfile);
    res.json({ explanation });
  } catch (err) {
    console.error('Error in /api/ai-explain:', err);
    res.status(500).json({ error: 'Failed to generate explanation' });
  }
});

