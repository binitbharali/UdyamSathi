import crypto from 'crypto';

// In-memory active administrator sessions: Token -> { createdAt: number, expiresAt: number, user: string }
export const activeAdminSessions = new Map();

// IP-based Rate Limiter Store
const rateLimitStores = new Map();

/**
 * Check IP-based rate limiting
 * @param {string} storeKey - Identifier for rate limit bucket
 * @param {string} ip - Client IP
 * @param {number} maxRequests - Max requests allowed
 * @param {number} windowMs - Time window in milliseconds
 * @returns {{ allowed: boolean, retryAfterSeconds?: number }}
 */
export function checkRateLimit(storeKey, ip, maxRequests, windowMs) {
  if (!rateLimitStores.has(storeKey)) {
    rateLimitStores.set(storeKey, new Map());
  }
  const store = rateLimitStores.get(storeKey);
  const now = Date.now();
  const entry = store.get(ip);

  if (!entry || now - entry.firstRequestTime > windowMs) {
    store.set(ip, { count: 1, firstRequestTime: now });
    return { allowed: true };
  }

  if (entry.count >= maxRequests) {
    const retryAfterSeconds = Math.ceil((entry.firstRequestTime + windowMs - now) / 1000);
    return { allowed: false, retryAfterSeconds };
  }

  entry.count += 1;
  return { allowed: true };
}

/**
 * Clear rate limit for an IP on successful auth
 */
export function clearRateLimit(storeKey, ip) {
  const store = rateLimitStores.get(storeKey);
  if (store) {
    store.delete(ip);
  }
}

/**
 * Compare password in constant time to prevent timing attacks
 * @param {string} inputPassword 
 * @param {string} configuredPassword 
 * @returns {boolean}
 */
export function verifyPassword(inputPassword, configuredPassword) {
  if (!inputPassword || typeof inputPassword !== 'string') return false;
  const inputBuffer = Buffer.from(inputPassword);
  const configuredBuffer = Buffer.from(configuredPassword || 'BINIT@2007');

  if (inputBuffer.length !== configuredBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(inputBuffer, configuredBuffer);
}

/**
 * Create a new admin session token
 * @param {string} user 
 * @returns {{ token: string, expiresAt: number }}
 */
export function createAdminSession(user = 'Administrator') {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

  activeAdminSessions.set(token, {
    createdAt: Date.now(),
    expiresAt,
    user
  });

  return { token, expiresAt };
}

/**
 * Validate an existing admin session token
 * @param {string} token 
 * @returns {{ valid: boolean, user?: string, expiresAt?: number }}
 */
export function validateAdminSession(token) {
  if (!token) return { valid: false };

  const session = activeAdminSessions.get(token);
  if (!session || Date.now() > session.expiresAt) {
    if (session) activeAdminSessions.delete(token);
    return { valid: false };
  }

  // Refresh sliding expiration
  session.expiresAt = Date.now() + 24 * 60 * 60 * 1000;
  return { valid: true, user: session.user, expiresAt: session.expiresAt };
}

/**
 * Destroy an admin session
 * @param {string} token 
 */
export function destroyAdminSession(token) {
  if (token) {
    activeAdminSessions.delete(token);
  }
}

/**
 * Express middleware to protect administrative endpoints
 */
export function requireAdmin(req, res, next) {
  const token = req.cookies?.udyam_admin_session || 
    (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null);

  const sessionStatus = validateAdminSession(token);

  if (!sessionStatus.valid) {
    res.clearCookie('udyam_admin_session');
    res.status(401).json({ error: 'Authentication required. Please log in as administrator.' });
    return;
  }

  req.adminUser = sessionStatus.user;
  next();
}
