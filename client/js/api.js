/**
 * API Service Layer for UdyamSathi Client
 */

const BASE_URL = '/api';

/**
 * Fetch all active public schemes
 * @returns {Promise<Array>}
 */
export async function fetchPublicSchemes() {
  const response = await fetch(`${BASE_URL}/schemes`);
  if (!response.ok) {
    throw new Error('Failed to fetch active government schemes');
  }
  const data = await response.json();
  return data.schemes || [];
}

/**
 * Send inquiry to Ask UdyamSathi AI
 * @param {string} message 
 * @param {object} userProfile 
 * @returns {Promise<string>}
 */
export async function sendAiChatMessage(message, userProfile) {
  const response = await fetch(`${BASE_URL}/ai-chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, userProfile })
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to get AI counseling response');
  }
  const data = await response.json();
  return data.reply;
}

/**
 * Request AI explanation for a specific scheme
 * @param {string} schemeId 
 * @param {object} userProfile 
 * @returns {Promise<string>}
 */
export async function requestAiExplanation(schemeId, userProfile) {
  const response = await fetch(`${BASE_URL}/ai-explain`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ schemeId, userProfile })
  });
  if (!response.ok) {
    throw new Error('Failed to generate scheme explanation');
  }
  const data = await response.json();
  return data.explanation;
}

// ----------------------------------------------------
// ADMINISTRATOR PORTAL API CALLS
// ----------------------------------------------------

export async function adminLogin(password) {
  const response = await fetch(`${BASE_URL}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Authentication failed');
  }
  return data;
}

export async function checkAdminSession() {
  try {
    const response = await fetch(`${BASE_URL}/admin/session`);
    if (!response.ok) return { authenticated: false };
    return await response.json();
  } catch (err) {
    return { authenticated: false };
  }
}

export async function adminLogout() {
  const response = await fetch(`${BASE_URL}/admin/logout`, { method: 'POST' });
  return await response.json();
}

export async function fetchAdminStats() {
  const response = await fetch(`${BASE_URL}/admin/stats`);
  if (!response.ok) throw new Error('Failed to fetch admin stats');
  return await response.json();
}

export async function fetchAdminSchemes() {
  const response = await fetch(`${BASE_URL}/admin/schemes`);
  if (!response.ok) throw new Error('Failed to fetch all administrative schemes');
  const data = await response.json();
  return data.schemes || [];
}

export async function saveAdminScheme(schemeData, isNew = false) {
  const url = isNew ? `${BASE_URL}/admin/schemes` : `${BASE_URL}/admin/schemes/${schemeData.id}`;
  const method = isNew ? 'POST' : 'PUT';
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(schemeData)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to save scheme');
  }
  return data.scheme;
}

export async function archiveAdminScheme(schemeId) {
  const response = await fetch(`${BASE_URL}/admin/schemes/${schemeId}/archive`, { method: 'POST' });
  if (!response.ok) throw new Error('Failed to archive scheme');
  return await response.json();
}

export async function restoreAdminScheme(schemeId) {
  const response = await fetch(`${BASE_URL}/admin/schemes/${schemeId}/restore`, { method: 'POST' });
  if (!response.ok) throw new Error('Failed to restore scheme');
  return await response.json();
}

export async function importAdminSchemes(schemesList) {
  const response = await fetch(`${BASE_URL}/admin/schemes/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ schemes: schemesList })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Bulk import failed');
  return data;
}

export async function fetchAuditLogs() {
  const response = await fetch(`${BASE_URL}/admin/audit-logs`);
  if (!response.ok) throw new Error('Failed to fetch audit logs');
  const data = await response.json();
  return data.logs || [];
}
