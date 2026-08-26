import { Router } from 'express';
import { 
  checkRateLimit, 
  clearRateLimit, 
  verifyPassword, 
  createAdminSession, 
  validateAdminSession, 
  destroyAdminSession, 
  requireAdmin 
} from '../utils/auth.js';
import { 
  getAdminStats, 
  getAuditLogs, 
  getAllSchemes, 
  getSchemeById, 
  saveScheme, 
  archiveScheme, 
  restoreScheme, 
  importSchemes, 
  appendAuditLog 
} from '../services/schemeService.js';

export const adminRouter = Router();

/**
 * ----------------------------------------------------------------------------
 * 1. Admin Authentication / Login
 * ----------------------------------------------------------------------------
 * Method: POST /api/admin/login
 * Description: Validates the administrator password in constant time (protecting
 *              against timing attacks). Applies IP-based brute-force protection
 *              (max 5 attempts per 15 minutes). Sets an HTTP-only session cookie.
 * 
 * Body: { "password": "..." }
 * Response: { "success": true, "message": "...", "expiresAt": "..." }
 */
adminRouter.post('/login', (req, res) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';

  // Rate limit: 5 attempts per 15 minutes to thwart brute force attempts
  const rateCheck = checkRateLimit('admin_login', clientIp, 5, 15 * 60 * 1000);
  if (!rateCheck.allowed) {
    res.status(429).json({ 
      error: `Too many login attempts. Please try again in ${rateCheck.retryAfterSeconds} seconds.` 
    });
    return;
  }

  const { password } = req.body;
  const configuredPassword = process.env.ADMIN_PASSWORD || 'BINIT@2007';

  if (!password || typeof password !== 'string') {
    res.status(400).json({ error: 'Password is required' });
    return;
  }

  const isMatch = verifyPassword(password, configuredPassword);

  if (!isMatch) {
    res.status(401).json({ error: 'Incorrect password. Please try again.' });
    return;
  }

  clearRateLimit('admin_login', clientIp);

  const { token, expiresAt } = createAdminSession('Administrator');

  res.cookie('udyam_admin_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/'
  });

  appendAuditLog({
    action: 'STATUS_CHANGED',
    details: 'Administrator logged in successfully.',
    adminUser: 'Administrator'
  });

  res.json({ 
    success: true, 
    message: 'Authenticated successfully as Administrator',
    expiresAt: new Date(expiresAt).toISOString()
  });
});

/**
 * ----------------------------------------------------------------------------
 * 2. Admin Session Status Check
 * ----------------------------------------------------------------------------
 * Method: GET /api/admin/session
 * Description: Checks if the current client holds an active, valid admin session token.
 * Response: { "authenticated": true, "user": "Administrator", "expiresAt": "..." }
 */
adminRouter.get('/session', (req, res) => {
  const token = req.cookies?.udyam_admin_session || 
    (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null);

  const sessionStatus = validateAdminSession(token);

  if (!sessionStatus.valid) {
    res.json({ authenticated: false });
    return;
  }

  res.json({ 
    authenticated: true, 
    user: sessionStatus.user,
    expiresAt: new Date(sessionStatus.expiresAt).toISOString()
  });
});

/**
 * ----------------------------------------------------------------------------
 * 3. Admin Logout
 * ----------------------------------------------------------------------------
 * Method: POST /api/admin/logout
 * Description: Invalidates the active session token in memory and clears the cookie.
 * Response: { "success": true, "message": "Logged out successfully" }
 */
adminRouter.post('/logout', (req, res) => {
  const token = req.cookies?.udyam_admin_session;
  destroyAdminSession(token);
  res.clearCookie('udyam_admin_session');
  
  appendAuditLog({
    action: 'STATUS_CHANGED',
    details: 'Administrator logged out.',
    adminUser: 'Administrator'
  });

  res.json({ success: true, message: 'Logged out successfully' });
});

/**
 * ----------------------------------------------------------------------------
 * 4. Admin Portal KPI Statistics
 * ----------------------------------------------------------------------------
 * Method: GET /api/admin/stats
 * Description: Calculates real-time system metrics (total schemes, active,
 *              drafts, archived, verification queue, sectors, and categories).
 * Response: { "totalSchemes": 12, "activeSchemes": 11, ... }
 */
adminRouter.get('/stats', requireAdmin, (req, res) => {
  try {
    const stats = getAdminStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: 'Failed to compute admin statistics' });
  }
});

/**
 * ----------------------------------------------------------------------------
 * 5. Scheme Management Audit Logs
 * ----------------------------------------------------------------------------
 * Method: GET /api/admin/audit-logs
 * Description: Retrieves timestamped history of scheme creation, version bumps,
 *              field edits, imports, archive, and restore actions.
 * Response: { "logs": [ { "id": "...", "action": "...", "timestamp": "..." } ] }
 */
adminRouter.get('/audit-logs', requireAdmin, (req, res) => {
  try {
    const logs = getAuditLogs();
    res.json({ logs });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve audit logs' });
  }
});

/**
 * ----------------------------------------------------------------------------
 * 6. Admin Schemes Catalog (Includes Active, Drafts & Archived)
 * ----------------------------------------------------------------------------
 * Method: GET /api/admin/schemes
 * Description: Returns complete schemes repository for editing & verification.
 * Response: { "schemes": [...], "total": number }
 */
adminRouter.get('/schemes', requireAdmin, (req, res) => {
  try {
    const schemes = getAllSchemes(true);
    res.json({ schemes, total: schemes.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve schemes' });
  }
});

/**
 * ----------------------------------------------------------------------------
 * 7. Create New Scheme
 * ----------------------------------------------------------------------------
 * Method: POST /api/admin/schemes
 * Description: Creates a new scheme definition with initial version v1.
 * Body: Full Scheme JSON Object
 * Response: { "success": true, "scheme": { ... } }
 */
adminRouter.post('/schemes', requireAdmin, (req, res) => {
  try {
    const adminUser = req.adminUser || 'Administrator';
    const schemeData = req.body;

    if (!schemeData.id || !schemeData.official_name) {
      res.status(400).json({ error: 'Scheme ID and Official Name are required' });
      return;
    }

    const existing = getSchemeById(schemeData.id);
    if (existing) {
      res.status(409).json({ error: `Scheme with ID "${schemeData.id}" already exists.` });
      return;
    }

    const saved = saveScheme(schemeData, adminUser, 'Created new scheme via Admin Portal');
    res.status(201).json({ success: true, scheme: saved });
  } catch (err) {
    console.error('Error creating scheme:', err);
    res.status(500).json({ error: 'Failed to save scheme' });
  }
});

/**
 * ----------------------------------------------------------------------------
 * 8. Update Existing Scheme
 * ----------------------------------------------------------------------------
 * Method: PUT /api/admin/schemes/:id
 * Description: Updates scheme attributes, automatically bumps version number,
 *              records diff fields, and appends an audit trail entry.
 * Params: id (Scheme ID)
 * Body: Full or partial Scheme JSON Object
 * Response: { "success": true, "scheme": { ... } }
 */
adminRouter.put('/schemes/:id', requireAdmin, (req, res) => {
  try {
    const adminUser = req.adminUser || 'Administrator';
    const { id } = req.params;
    const schemeData = req.body;

    const existing = getSchemeById(id);
    if (!existing) {
      res.status(404).json({ error: `Scheme "${id}" not found` });
      return;
    }

    const changeSummary = req.body._changeSummary || 'Updated scheme configuration and rules';
    delete schemeData._changeSummary;

    const updated = saveScheme({ ...schemeData, id }, adminUser, changeSummary);
    res.json({ success: true, scheme: updated });
  } catch (err) {
    console.error('Error updating scheme:', err);
    res.status(500).json({ error: 'Failed to update scheme' });
  }
});

/**
 * ----------------------------------------------------------------------------
 * 9. Archive Scheme (Soft Delete)
 * ----------------------------------------------------------------------------
 * Method: POST /api/admin/schemes/:id/archive
 * Description: Sets scheme status to ARCHIVED. Hides it from public recommendation.
 * Response: { "success": true, "message": "..." }
 */
adminRouter.post('/schemes/:id/archive', requireAdmin, (req, res) => {
  try {
    const adminUser = req.adminUser || 'Administrator';
    const { id } = req.params;
    const success = archiveScheme(id, adminUser);
    if (!success) {
      res.status(404).json({ error: `Scheme "${id}" not found` });
      return;
    }
    res.json({ success: true, message: `Scheme "${id}" archived successfully.` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to archive scheme' });
  }
});

/**
 * ----------------------------------------------------------------------------
 * 10. Restore Archived Scheme
 * ----------------------------------------------------------------------------
 * Method: POST /api/admin/schemes/:id/restore
 * Description: Restores an archived scheme back to ACTIVE status.
 * Response: { "success": true, "message": "..." }
 */
adminRouter.post('/schemes/:id/restore', requireAdmin, (req, res) => {
  try {
    const adminUser = req.adminUser || 'Administrator';
    const { id } = req.params;
    const success = restoreScheme(id, adminUser);
    if (!success) {
      res.status(404).json({ error: `Scheme "${id}" not found` });
      return;
    }
    res.json({ success: true, message: `Scheme "${id}" restored to ACTIVE.` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to restore scheme' });
  }
});

/**
 * ----------------------------------------------------------------------------
 * 11. Bulk Import Schemes
 * ----------------------------------------------------------------------------
 * Method: POST /api/admin/schemes/import
 * Description: Bulk parses and imports an array of scheme objects in JSON.
 * Body: { "schemes": [ { "id": "...", "official_name": "...", ... } ] }
 * Response: { "success": true, "importedCount": number, "errors": [] }
 */
adminRouter.post('/schemes/import', requireAdmin, (req, res) => {
  try {
    const adminUser = req.adminUser || 'Administrator';
    const { schemes } = req.body;

    if (!Array.isArray(schemes) || schemes.length === 0) {
      res.status(400).json({ error: 'Payload must contain a non-empty array of schemes in "schemes" field.' });
      return;
    }

    const result = importSchemes(schemes, adminUser);
    res.json({ 
      success: true, 
      importedCount: result.imported, 
      errors: result.errors,
      totalSubmitted: schemes.length 
    });
  } catch (err) {
    console.error('Error importing schemes:', err);
    res.status(500).json({ error: 'Failed to import schemes' });
  }
});

