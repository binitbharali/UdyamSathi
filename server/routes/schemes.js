import { Router } from 'express';
import { getAllSchemes, getSchemeById } from '../services/schemeService.js';
import { calculateSchemeMatches } from '../utils/matchingEngine.js';
import { buildGrowthJourney } from '../utils/journeyEngine.js';
import { calculateBusinessReadiness } from '../utils/readinessEngine.js';

export const schemesRouter = Router();

/**
 * ----------------------------------------------------------------------------
 * 1. Health Check Endpoint
 * ----------------------------------------------------------------------------
 * Method: GET /api/health
 * Description: Quick probe to check if the server is alive, healthy, and responsive.
 * Response: { status: 'ok', service: 'UdyamSathi Backend', timestamp: '...' }
 */
schemesRouter.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'UdyamSathi Backend',
    timestamp: new Date().toISOString()
  });
});

/**
 * ----------------------------------------------------------------------------
 * 2. Public Active Schemes List
 * ----------------------------------------------------------------------------
 * Method: GET /api/schemes
 * Description: Returns all currently active and verified government schemes.
 * Query Parameters (optional):
 *   - category: Filter by target category (e.g. SC, ST, Women, PwD)
 *   - sector: Filter by sector (e.g. Handicrafts, Food Processing)
 * Response: { schemes: [...], total: number }
 */
schemesRouter.get('/schemes', (req, res) => {
  try {
    const activeSchemes = getAllSchemes(false);
    res.json({ schemes: activeSchemes, total: activeSchemes.length });
  } catch (err) {
    console.error('Error fetching public schemes:', err);
    res.status(500).json({ error: 'Failed to fetch active schemes' });
  }
});

/**
 * ----------------------------------------------------------------------------
 * 3. Specific Scheme Details by ID
 * ----------------------------------------------------------------------------
 * Method: GET /api/schemes/:id
 * Description: Retrieves full information, documents checklist, application roadmap,
 *              subsidy percentages, and eligibility rules for a single scheme.
 * Params:
 *   - id: Unique scheme ID (e.g. 'pm-vishwakarma', 'stand-up-india')
 * Response: { scheme: { ... } } or 404 error if not found
 */
schemesRouter.get('/schemes/:id', (req, res) => {
  try {
    const { id } = req.params;
    const scheme = getSchemeById(id);

    if (!scheme) {
      return res.status(404).json({ error: `Scheme with ID "${id}" was not found.` });
    }

    res.json({ scheme });
  } catch (err) {
    console.error(`Error fetching scheme with ID ${req.params.id}:`, err);
    res.status(500).json({ error: 'Failed to fetch scheme details' });
  }
});

/**
 * ----------------------------------------------------------------------------
 * 4. Recommendation & Scheme Matching Engine
 * ----------------------------------------------------------------------------
 * Method: POST /api/schemes/match (or POST /api/match)
 * Description: Evaluates an entrepreneur's profile against all verified schemes.
 *              Calculates deterministic scores (0-100), generates match reasons,
 *              creates a 5-stage growth journey, and computes business readiness.
 * Body Payload: {
 *   socialCategory: 'SC' | 'ST' | 'OBC' | 'Minority' | 'General',
 *   gender: 'Female' | 'Male' | 'Other',
 *   businessSector: 'Handicrafts' | 'Manufacturing' | 'Services' | ...,
 *   businessStage: 'Planning' | 'Starting' | 'Existing' | 'Expanding',
 *   enterpriseType: 'Informal' | 'Micro' | 'Small' | ...,
 *   state: 'Assam' | 'Maharashtra' | ...,
 *   supportNeeds: ['LOANS_CREDIT', 'SUBSIDIES', ...]
 * }
 * Response: {
 *   matches: [ { scheme, matchScore, matchConfidence, scoreBreakdown, matchReasons, ... } ],
 *   journey: [ { id: 'START', schemes: [...], milestones: [...] }, ... ],
 *   readiness: { overall: 78, dimensions: { ... }, recommendations: [...] },
 *   total: number
 * }
 */
const handleMatchCalculation = (req, res) => {
  try {
    const userProfile = req.body;
    if (!userProfile || Object.keys(userProfile).length === 0) {
      return res.status(400).json({ error: 'User profile payload is required' });
    }
    const activeSchemes = getAllSchemes(false);
    const matches = calculateSchemeMatches(userProfile, activeSchemes);
    const journey = buildGrowthJourney(matches);
    const readiness = calculateBusinessReadiness(userProfile);
    res.json({ matches, journey, readiness, total: matches.length });
  } catch (err) {
    console.error('Error computing scheme matches:', err);
    res.status(500).json({ error: 'Failed to calculate matches' });
  }
};

schemesRouter.post('/schemes/match', handleMatchCalculation);
schemesRouter.post('/match', handleMatchCalculation);

/**
 * ----------------------------------------------------------------------------
 * 5. Standalone Business Readiness Diagnostic
 * ----------------------------------------------------------------------------
 * Method: POST /api/readiness
 * Description: Computes a 5-pillar business readiness score (Formalisation,
 *              Financial, Digital, Skills, Market) and returns tailored tips.
 * Body Payload: UserProfile object
 * Response: { readiness: { overall: number, dimensions: { ... }, recommendations: [...] } }
 */
schemesRouter.post('/readiness', (req, res) => {
  try {
    const userProfile = req.body;
    if (!userProfile || Object.keys(userProfile).length === 0) {
      return res.status(400).json({ error: 'User profile payload is required' });
    }
    const readiness = calculateBusinessReadiness(userProfile);
    res.json({ readiness });
  } catch (err) {
    console.error('Error computing readiness score:', err);
    res.status(500).json({ error: 'Failed to compute readiness score' });
  }
});

/**
 * ----------------------------------------------------------------------------
 * 6. Standalone 5-Stage Growth Journey Builder
 * ----------------------------------------------------------------------------
 * Method: POST /api/journey
 * Description: Maps matched schemes or a user profile into a chronological roadmap:
 *              1. START -> 2. FUND -> 3. BUILD -> 4. GROW -> 5. SCALE
 * Body Payload: { matches: Array } OR { userProfile: Object }
 * Response: { journey: [ { id: 'START', title: '...', schemes: [...], milestones: [...] }, ... ] }
 */
schemesRouter.post('/journey', (req, res) => {
  try {
    const { matches, userProfile } = req.body;
    if (matches && Array.isArray(matches)) {
      const journey = buildGrowthJourney(matches);
      return res.json({ journey });
    }
    if (userProfile) {
      const activeSchemes = getAllSchemes(false);
      const computedMatches = calculateSchemeMatches(userProfile, activeSchemes);
      const journey = buildGrowthJourney(computedMatches);
      return res.json({ journey, matches: computedMatches });
    }
    return res.status(400).json({ error: 'Provide either "matches" array or "userProfile" in request body' });
  } catch (err) {
    console.error('Error computing growth journey:', err);
    res.status(500).json({ error: 'Failed to build growth journey' });
  }
});

