import fs from 'fs';
import path from 'path';

// Primary data paths for schemes and audit logs
const PRIMARY_SCHEMES_JSON = path.join(process.cwd(), 'server', 'data', 'schemes.json');
const FALLBACK_SCHEMES_JSON = path.join(process.cwd(), 'data', 'schemes.json');
const SERVER_DATA_DIR = path.join(process.cwd(), 'server', 'data');
const DATA_DIR = path.join(process.cwd(), 'data');
const SCHEMES_DB_FILE = path.join(DATA_DIR, 'schemes-db.json');
const AUDIT_LOGS_FILE = path.join(DATA_DIR, 'audit-logs.json');

/**
 * Ensure storage data directory exists
 */
function ensureDataDirectory() {
  if (!fs.existsSync(SERVER_DATA_DIR)) {
    fs.mkdirSync(SERVER_DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

/**
 * Initialize repository if files do not exist
 */
export function initRepository() {
  ensureDataDirectory();

  // If schemes-db.json does not exist or is empty, load from schemes.json
  if (!fs.existsSync(SCHEMES_DB_FILE) || fs.readFileSync(SCHEMES_DB_FILE, 'utf-8').trim() === '' || fs.readFileSync(SCHEMES_DB_FILE, 'utf-8').trim() === '[]') {
    let sourceSchemes = [];
    if (fs.existsSync(PRIMARY_SCHEMES_JSON)) {
      try {
        sourceSchemes = JSON.parse(fs.readFileSync(PRIMARY_SCHEMES_JSON, 'utf-8'));
      } catch (e) {
        console.error('[SchemeService] Error parsing PRIMARY_SCHEMES_JSON:', e);
      }
    } else if (fs.existsSync(FALLBACK_SCHEMES_JSON)) {
      try {
        sourceSchemes = JSON.parse(fs.readFileSync(FALLBACK_SCHEMES_JSON, 'utf-8'));
      } catch (e) {
        console.error('[SchemeService] Error parsing FALLBACK_SCHEMES_JSON:', e);
      }
    }

    const seededSchemes = sourceSchemes.map((scheme, idx) => ({
      ...scheme,
      status: scheme.status || 'ACTIVE',
      verification_status: scheme.verification_status || 'VERIFIED',
      verified_by: scheme.verified_by || 'Ministry Nodal Desk',
      version: scheme.version || 1,
      created_at: scheme.created_at || new Date().toISOString(),
      updated_at: scheme.updated_at || new Date().toISOString(),
      version_history: scheme.version_history || [
        {
          version: 1,
          updatedDate: new Date().toISOString().split('T')[0],
          updatedBy: 'System Seed',
          changesSummary: 'Initial verified scheme onboarding'
        }
      ]
    }));

    fs.writeFileSync(SCHEMES_DB_FILE, JSON.stringify(seededSchemes, null, 2), 'utf-8');
    console.log(`[SchemeService] Initialized database with ${seededSchemes.length} schemes.`);
  }

  if (!fs.existsSync(AUDIT_LOGS_FILE)) {
    const initialLog = [
      {
        id: `audit-${Date.now()}`,
        action: 'STATUS_CHANGED',
        details: 'UdyamSathi Scheme Repository initialized with verified central/state schemes.',
        timestamp: new Date().toISOString(),
        adminUser: 'System'
      }
    ];
    fs.writeFileSync(AUDIT_LOGS_FILE, JSON.stringify(initialLog, null, 2), 'utf-8');
  }
}

/**
 * Get all schemes
 * @param {boolean} includeDraftsAndArchived 
 * @returns {Array}
 */
export function getAllSchemes(includeDraftsAndArchived = true) {
  initRepository();
  try {
    const data = fs.readFileSync(SCHEMES_DB_FILE, 'utf-8');
    const schemes = JSON.parse(data);
    if (includeDraftsAndArchived) {
      return schemes;
    }
    return schemes.filter(s => (s.status || 'ACTIVE') === 'ACTIVE');
  } catch (err) {
    console.error('[SchemeService] Error reading schemes:', err);
    // Fallback directly to schemes.json if db read encounters an issue
    try {
      if (fs.existsSync(PRIMARY_SCHEMES_JSON)) {
        const raw = fs.readFileSync(PRIMARY_SCHEMES_JSON, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.error('[SchemeService] Direct fallback read error:', e);
    }
    return [];
  }
}

/**
 * Get scheme by unique ID
 * @param {string} id 
 * @returns {object|null}
 */
export function getSchemeById(id) {
  const schemes = getAllSchemes(true);
  return schemes.find(s => s.id === id) || null;
}

/**
 * Append an audit log entry
 * @param {object} entry 
 */
export function appendAuditLog(entry) {
  initRepository();
  try {
    const raw = fs.readFileSync(AUDIT_LOGS_FILE, 'utf-8');
    const logs = JSON.parse(raw);
    const newEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      ...entry
    };
    logs.unshift(newEntry);
    const trimmed = logs.slice(0, 500);
    fs.writeFileSync(AUDIT_LOGS_FILE, JSON.stringify(trimmed, null, 2), 'utf-8');
  } catch (err) {
    console.error('[SchemeService] Error writing audit log:', err);
  }
}

/**
 * Get audit activity logs
 * @returns {Array}
 */
export function getAuditLogs() {
  initRepository();
  try {
    const raw = fs.readFileSync(AUDIT_LOGS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('[SchemeService] Error reading audit logs:', err);
    return [];
  }
}

/**
 * Create or update a scheme
 * @param {object} schemeData 
 * @param {string} adminUser 
 * @param {string} changeSummary 
 * @returns {object}
 */
export function saveScheme(schemeData, adminUser = 'Administrator', changeSummary) {
  initRepository();
  const schemes = getAllSchemes(true);
  const existingIndex = schemes.findIndex(s => s.id === schemeData.id);

  let updatedScheme;
  const now = new Date().toISOString();

  if (existingIndex >= 0) {
    const prev = schemes[existingIndex];
    const newVersion = (prev.version || 1) + 1;
    
    const changedFields = [];
    Object.keys(schemeData).forEach(k => {
      if (JSON.stringify(prev[k]) !== JSON.stringify(schemeData[k])) {
        changedFields.push(k);
      }
    });

    const newHistory = [
      {
        version: newVersion,
        updatedDate: now.split('T')[0],
        updatedBy: adminUser,
        changesSummary: changeSummary || `Updated fields: ${changedFields.join(', ')}`,
        changedFields
      },
      ...(prev.version_history || [])
    ];

    updatedScheme = {
      ...prev,
      ...schemeData,
      id: prev.id, // ID remains immutable
      version: newVersion,
      updated_at: now,
      version_history: newHistory
    };

    schemes[existingIndex] = updatedScheme;

    appendAuditLog({
      action: schemeData.status === 'ARCHIVED' ? 'SCHEME_ARCHIVED' : (schemeData.status === 'DRAFT' ? 'SCHEME_DRAFTED' : 'SCHEME_UPDATED'),
      schemeId: updatedScheme.id,
      schemeName: updatedScheme.official_name,
      details: changeSummary || `Scheme "${updatedScheme.official_name}" updated to version v${newVersion} (Status: ${updatedScheme.status || 'ACTIVE'}).`,
      adminUser,
      changedFields,
      previousValues: { status: prev.status, verification_status: prev.verification_status, version: prev.version },
      newValues: { status: updatedScheme.status, verification_status: updatedScheme.verification_status, version: updatedScheme.version }
    });
  } else {
    // Create new scheme
    const newVersion = 1;
    updatedScheme = {
      ...schemeData,
      status: schemeData.status || 'ACTIVE',
      verification_status: schemeData.verification_status || 'VERIFIED',
      verified_by: schemeData.verified_by || adminUser,
      version: newVersion,
      created_at: now,
      updated_at: now,
      version_history: [
        {
          version: newVersion,
          updatedDate: now.split('T')[0],
          updatedBy: adminUser,
          changesSummary: changeSummary || 'Initial scheme creation'
        }
      ]
    };

    schemes.unshift(updatedScheme);

    appendAuditLog({
      action: 'SCHEME_CREATED',
      schemeId: updatedScheme.id,
      schemeName: updatedScheme.official_name,
      details: `New scheme "${updatedScheme.official_name}" created with ID: ${updatedScheme.id} (Status: ${updatedScheme.status}).`,
      adminUser,
      newValues: { id: updatedScheme.id, name: updatedScheme.official_name, status: updatedScheme.status }
    });
  }

  fs.writeFileSync(SCHEMES_DB_FILE, JSON.stringify(schemes, null, 2), 'utf-8');
  return updatedScheme;
}

/**
 * Archive a scheme (soft-delete)
 * @param {string} id 
 * @param {string} adminUser 
 * @returns {boolean}
 */
export function archiveScheme(id, adminUser = 'Administrator') {
  initRepository();
  const schemes = getAllSchemes(true);
  const target = schemes.find(s => s.id === id);
  if (!target) return false;

  target.status = 'ARCHIVED';
  target.updated_at = new Date().toISOString();

  fs.writeFileSync(SCHEMES_DB_FILE, JSON.stringify(schemes, null, 2), 'utf-8');

  appendAuditLog({
    action: 'SCHEME_ARCHIVED',
    schemeId: target.id,
    schemeName: target.official_name,
    details: `Scheme "${target.official_name}" was archived. It will no longer appear in public matching.`,
    adminUser
  });

  return true;
}

/**
 * Restore an archived scheme
 * @param {string} id 
 * @param {string} adminUser 
 * @returns {boolean}
 */
export function restoreScheme(id, adminUser = 'Administrator') {
  initRepository();
  const schemes = getAllSchemes(true);
  const target = schemes.find(s => s.id === id);
  if (!target) return false;

  target.status = 'ACTIVE';
  target.updated_at = new Date().toISOString();

  fs.writeFileSync(SCHEMES_DB_FILE, JSON.stringify(schemes, null, 2), 'utf-8');

  appendAuditLog({
    action: 'SCHEME_RESTORED',
    schemeId: target.id,
    schemeName: target.official_name,
    details: `Scheme "${target.official_name}" was restored to ACTIVE status.`,
    adminUser
  });

  return true;
}

/**
 * Bulk import schemes
 * @param {Array} newSchemesList 
 * @param {string} adminUser 
 * @returns {{ imported: number, errors: Array }}
 */
export function importSchemes(newSchemesList, adminUser = 'Administrator') {
  initRepository();
  const schemes = getAllSchemes(true);
  const now = new Date().toISOString();
  let importedCount = 0;
  const errors = [];

  newSchemesList.forEach((raw, idx) => {
    if (!raw.id || !raw.official_name) {
      errors.push({ index: idx, id: raw.id || 'N/A', reason: 'Missing mandatory Scheme ID or Official Name' });
      return;
    }

    const existingIdx = schemes.findIndex(s => s.id === raw.id);
    const sanitizedScheme = {
      id: raw.id,
      official_name: raw.official_name,
      short_code: raw.short_code || raw.id.toUpperCase(),
      ministry_department: raw.ministry_department || 'Government of India',
      description: raw.description || 'Government support scheme.',
      target_beneficiaries: Array.isArray(raw.target_beneficiaries) ? raw.target_beneficiaries : ['Entrepreneurs'],
      status: raw.status || 'ACTIVE',
      verification_status: raw.verification_status || 'VERIFIED',
      verified_by: raw.verified_by || adminUser,
      eligible_statuses: Array.isArray(raw.eligible_statuses) ? raw.eligible_statuses : ['Aspiring entrepreneur', 'New entrepreneur', 'Existing entrepreneur', 'Expanding entrepreneur'],
      eligible_stages: Array.isArray(raw.eligible_stages) ? raw.eligible_stages : ['Planning', 'Starting', 'Existing', 'Expanding'],
      eligible_genders: Array.isArray(raw.eligible_genders) ? raw.eligible_genders : ['Female', 'Male', 'Transgender'],
      eligible_categories: Array.isArray(raw.eligible_categories) ? raw.eligible_categories : ['General', 'OBC', 'SC', 'ST', 'Minority'],
      disability_specific: Boolean(raw.disability_specific),
      min_age: raw.min_age || 18,
      max_age: raw.max_age || null,
      applicable_states: Array.isArray(raw.applicable_states) ? raw.applicable_states : ['ALL'],
      applicable_sectors: Array.isArray(raw.applicable_sectors) ? raw.applicable_sectors : ['ALL'],
      eligible_enterprise_types: Array.isArray(raw.eligible_enterprise_types) ? raw.eligible_enterprise_types : ['Micro', 'Small'],
      max_turnover_limit: raw.max_turnover_limit || null,
      support_types: Array.isArray(raw.support_types) ? raw.support_types : ['LOANS_CREDIT', 'SUBSIDIES'],
      benefits_summary: raw.benefits_summary || 'Government assistance and financial support.',
      detailed_benefits: Array.isArray(raw.detailed_benefits) ? raw.detailed_benefits : ['Financial credit and capacity building.'],
      subsidy_percentage: raw.subsidy_percentage || null,
      max_loan_amount: raw.max_loan_amount || null,
      interest_subvention: raw.interest_subvention || null,
      documents: Array.isArray(raw.documents) ? raw.documents : [
        { id: 'doc-1', name: 'Aadhaar Card', isMandatory: true, purpose: 'Identity Verification' }
      ],
      application_roadmap: Array.isArray(raw.application_roadmap) ? raw.application_roadmap : [
        { stepNumber: 1, title: 'Check Eligibility', description: 'Confirm scheme criteria', channel: 'Online Portal' }
      ],
      official_source: raw.official_source || 'Government Gazette / Portal',
      official_application_url: raw.official_application_url || 'https://www.india.gov.in',
      deadline_status: raw.deadline_status || 'OPEN',
      deadline_text: raw.deadline_text || 'Ongoing enrollment',
      last_verified: raw.last_verified || now.split('T')[0],
      growth_stage: raw.growth_stage || 'START',
      tags: Array.isArray(raw.tags) ? raw.tags : ['Government Scheme'],
      version: 1,
      created_at: now,
      updated_at: now
    };

    if (existingIdx >= 0) {
      schemes[existingIdx] = {
        ...schemes[existingIdx],
        ...sanitizedScheme,
        version: (schemes[existingIdx].version || 1) + 1,
        updated_at: now
      };
    } else {
      schemes.unshift(sanitizedScheme);
    }
    importedCount++;
  });

  fs.writeFileSync(SCHEMES_DB_FILE, JSON.stringify(schemes, null, 2), 'utf-8');

  appendAuditLog({
    action: 'SCHEMES_IMPORTED',
    details: `Bulk import completed: ${importedCount} schemes imported/updated (${errors.length} skipped).`,
    adminUser
  });

  return { imported: importedCount, errors };
}

/**
 * Compute real-time admin metrics
 * @returns {object}
 */
export function getAdminStats() {
  const schemes = getAllSchemes(true);
  const active = schemes.filter(s => (s.status || 'ACTIVE') === 'ACTIVE');
  const draft = schemes.filter(s => s.status === 'DRAFT');
  const archived = schemes.filter(s => s.status === 'ARCHIVED');
  const needsVerification = schemes.filter(s => s.verification_status === 'NEEDS_VERIFICATION' || s.verification_status === 'OUTDATED');
  const verified = schemes.filter(s => (s.verification_status || 'VERIFIED') === 'VERIFIED');
  const outdated = schemes.filter(s => s.verification_status === 'OUTDATED');

  const sectorsSet = new Set();
  const categoriesSet = new Set();

  schemes.forEach(s => {
    (s.applicable_sectors || []).forEach(sec => sectorsSet.add(sec));
    (s.eligible_categories || []).forEach(cat => categoriesSet.add(cat));
  });

  const latestUpdated = schemes.reduce((latest, s) => {
    const d = s.updated_at || s.last_verified || '';
    return d > latest ? d : latest;
  }, '');

  return {
    totalSchemes: schemes.length,
    activeSchemes: active.length,
    draftSchemes: draft.length,
    archivedSchemes: archived.length,
    needsVerification: needsVerification.length,
    verifiedSchemes: verified.length,
    outdatedSchemes: outdated.length,
    lastUpdated: latestUpdated || new Date().toISOString(),
    totalSectorsCovered: sectorsSet.size,
    totalCategoriesCovered: categoriesSet.size
  };
}
