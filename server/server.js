/**
 * ============================================================================
 * UDYAMSATHI BACKEND SERVER (Node.js + Express.js)
 * ============================================================================
 * 
 * Welcome to the UdyamSathi backend server architecture!
 * 
 * Architecture Overview:
 * ----------------------
 * 1. Express Framework: Handles routing, middleware, and request/response lifecycles.
 * 2. CORS & Security: Configured to allow cross-origin browser requests while securing
 *    sensitive credentials and session cookies.
 * 3. Modular Routers:
 *    - /api (Schemes, Match, Journey, Readiness, Health)
 *    - /api (AI Assistant Chat & Scheme Explanations via Google Gemini)
 *    - /api/admin (Protected Scheme Management, Auditing & Authentication)
 * 4. Deterministic Engines:
 *    - Matching Engine: 100-point social & demographic compatibility scoring
 *    - Journey Engine: 5-stage sequential growth progression (Start->Fund->Build->Grow->Scale)
 *    - Readiness Engine: 5-pillar business operational diagnostic
 * 5. Secure AI Pipeline:
 *    - Uses the official @google/genai SDK strictly server-side with process.env.GEMINI_API_KEY.
 *    - Browser clients NEVER receive or store API keys.
 * ============================================================================
 */

import express from 'express';
import path from 'path';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';

// Import Modular Route Handlers
import { schemesRouter } from './routes/schemes.js';
import { adminRouter } from './routes/admin.js';
import { aiRouter } from './routes/ai.js';

// Import Data Repository Initializer
import { initRepository } from './services/schemeService.js';

// Load environment variables from .env if present
dotenv.config();

/**
 * Creates and configures the Express application instance.
 * @returns {express.Application} Configured Express app
 */
export function createApp() {
  const app = express();

  /**
   * 1. CORS Configuration:
   * Enables browsers to make API requests while allowing credentials (cookies/auth headers).
   */
  app.use(cors({
    origin: true, // Echoes the request origin, allowing cross-origin requests
    credentials: true, // Allows cookies and authorization headers to be transmitted
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  }));

  /**
   * 2. Body Parsers & Cookie Parser:
   * - express.json(): Parses incoming application/json payloads (up to 10MB for bulk imports).
   * - express.urlencoded(): Parses standard form submissions.
   * - cookieParser(): Parses cookies (used for udyam_admin_session token).
   */
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());

  /**
   * 3. Scheme Database Initialization:
   * Seeds scheme repository from data/schemes.json if first boot or file missing.
   */
  try {
    initRepository();
  } catch (err) {
    console.error('[UdyamSathi] Repository initialization notice:', err.message);
  }

  /**
   * 4. Mount API Routes:
   * - /api -> Health check, Scheme queries, Deterministic Matcher, Readiness, Journey
   * - /api -> AI Chat Assistant, AI Scheme Explainer (Gemini API)
   * - /api/admin -> Admin Authentication, CRUD operations, Audit logs, KPI metrics
   */
  app.use('/api', schemesRouter);
  app.use('/api', aiRouter);
  app.use('/api/admin', adminRouter);

  /**
   * 5. Static Asset Serving:
   * Serves static frontend assets (HTML, CSS, JS, Images) from the /client directory.
   */
  const clientPath = path.join(process.cwd(), 'client');
  app.use(express.static(clientPath));

  /**
   * 6. Global Error Handling Middleware:
   * Catches uncaught errors and JSON syntax errors gracefully.
   */
  app.use((err, req, res, next) => {
    console.error('[Server Error]', err);
    if (res.headersSent) {
      return next(err);
    }
    const statusCode = err.status || 500;
    res.status(statusCode).json({
      error: err.message || 'Internal Server Error',
      timestamp: new Date().toISOString()
    });
  });

  return app;
}

/**
 * Starts a standalone Express HTTP server listening on the specified port.
 * @param {number} [port] Port number (defaults to 3000)
 * @returns {import('http').Server}
 */
export function startStandaloneServer(port = 3000) {
  const app = createApp();
  const clientPath = path.join(process.cwd(), 'client');

  // SPA Fallback: Routes all unhandled GET requests to client/index.html
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientPath, 'index.html'));
  });

  const serverPort = process.env.PORT || port;
  const server = app.listen(serverPort, '0.0.0.0', () => {
    console.log(`[UdyamSathi Backend] Listening on http://0.0.0.0:${serverPort}`);
    console.log(`[UdyamSathi Backend] Environment: ${process.env.NODE_ENV || 'development'}`);
  });

  return server;
}

// Auto-run if executed directly via `node server/server.js`
if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  startStandaloneServer();
}

export default createApp;
