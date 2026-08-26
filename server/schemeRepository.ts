import fs from 'fs';
import path from 'path';
import { Scheme, AuditLogEntry, AdminStats } from '../src/types';
import { SCHEMES_DATABASE } from '../src/data/schemes';

const DATA_DIR = path.join(process.cwd(), 'data');
const SERVER_DATA_DIR = path.join(process.cwd(), 'server', 'data');
const SCHEMES_JSON_FILE = path.join(SERVER_DATA_DIR, 'schemes.json');
const SCHEMES_FILE = path.join(DATA_DIR, 'schemes-db.json');
const AUDIT_LOGS_FILE = path.join(DATA_DIR, 'audit-logs.json');

// Ensure directory exists
function ensureDataDirectory() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(SERVER_DATA_DIR)) {
    fs.mkdirSync(SERVER_DATA_DIR, { recursive: true });
  }
}

// Initialize seed data if file doesn't exist
function initRepository() {
  ensureDataDirectory();

  if (!fs.existsSync(SCHEMES_FILE) || fs.readFileSync(SCHEMES_FILE, 'utf-8').trim() === '' || fs.readFileSync(SCHEMES_FILE, 'utf-8').trim() === '[]') {
    let sourceList: Scheme[] = SCHEMES_DATABASE;
    if (fs.existsSync(SCHEMES_JSON_FILE)) {
      try {
        sourceList = JSON.parse(fs.readFileSync(SCHEMES_JSON_FILE, 'utf-8'));
      } catch (e) {
        console.error('[Repository] Error reading schemes.json:', e);
      }
    }

    const seededSchemes: Scheme[] = sourceList.map(scheme => ({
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

    fs.writeFileSync(SCHEMES_FILE, JSON.stringify(seededSchemes, null, 2), 'utf-8');
    console.log(`[Repository] Seeded ${seededSchemes.length} schemes into ${SCHEMES_FILE}`);
  }

  if (!fs.existsSync(AUDIT_LOGS_FILE)) {
    const initialLog: AuditLogEntry[] = [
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

// Read all schemes from disk
export function getAllSchemes(includeDraftsAndArchived: boolean = true): Scheme[] {
  initRepository();
  try {
    const data = fs.readFileSync(SCHEMES_FILE, 'utf-8');
    const schemes: Scheme[] = JSON.parse(data);
    if (includeDraftsAndArchived) {
      return schemes;
    }
    return schemes.filter(s => (s.status || 'ACTIVE') === 'ACTIVE');
  } catch (err) {
    console.error('[Repository] Error reading schemes:', err);
    return SCHEMES_DATABASE;
  }
}

// Read scheme by ID
export function getSchemeById(id: string): Scheme | null {
  const schemes = getAllSchemes(true);
  return schemes.find(s => s.id === id) || null;
}

// Append an audit log entry
export function appendAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) {
  initRepository();
  try {
    const raw = fs.readFileSync(AUDIT_LOGS_FILE, 'utf-8');
    const logs: AuditLogEntry[] = JSON.parse(raw);
    const newEntry: AuditLogEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      ...entry
    };
    logs.unshift(newEntry);
    // Keep max 500 logs
    const trimmed = logs.slice(0, 500);
    fs.writeFileSync(AUDIT_LOGS_FILE, JSON.stringify(trimmed, null, 2), 'utf-8');
  } catch (err) {
    console.error('[Repository] Error writing audit log:', err);
  }
}

export function getAuditLogs(): AuditLogEntry[] {
  initRepository();
  try {
    const raw = fs.readFileSync(AUDIT_LOGS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('[Repository] Error reading audit logs:', err);
    return [];
  }
}

// Save (create or update) a scheme
export function saveScheme(schemeData: Partial<Scheme> & { id: string }, adminUser: string, changeSummary?: string): Scheme {
  initRepository();
  const schemes = getAllSchemes(true);
  const existingIndex = schemes.findIndex(s => s.id === schemeData.id);

  let updatedScheme: Scheme;
  const now = new Date().toISOString();

  if (existingIndex >= 0) {
    const prev = schemes[existingIndex];
    const newVersion = (prev.version || 1) + 1;
    
    // Find changed fields
    const changedFields: string[] = [];
    Object.keys(schemeData).forEach(k => {
      const key = k as keyof Scheme;
      if (JSON.stringify(prev[key]) !== JSON.stringify(schemeData[key])) {
        changedFields.push(key);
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
      id: prev.id, // Ensure ID remains immutable on update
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
    } as Scheme;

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

  fs.writeFileSync(SCHEMES_FILE, JSON.stringify(schemes, null, 2), 'utf-8');
  return updatedScheme;
}

// Archive a scheme (soft delete)
export function archiveScheme(id: string, adminUser: string): boolean {
  initRepository();
  const schemes = getAllSchemes(true);
  const target = schemes.find(s => s.id === id);
  if (!target) return false;

  target.status = 'ARCHIVED';
  target.updated_at = new Date().toISOString();

  fs.writeFileSync(SCHEMES_FILE, JSON.stringify(schemes, null, 2), 'utf-8');

  appendAuditLog({
    action: 'SCHEME_ARCHIVED',
    schemeId: target.id,
    schemeName: target.official_name,
    details: `Scheme "${target.official_name}" was archived. It will no longer appear in public matching.`,
    adminUser
  });

  return true;
}

// Restore an archived scheme
export function restoreScheme(id: string, adminUser: string): boolean {
  initRepository();
  const schemes = getAllSchemes(true);
  const target = schemes.find(s => s.id === id);
  if (!target) return false;

  target.status = 'ACTIVE';
  target.updated_at = new Date().toISOString();

  fs.writeFileSync(SCHEMES_FILE, JSON.stringify(schemes, null, 2), 'utf-8');

  appendAuditLog({
    action: 'SCHEME_RESTORED',
    schemeId: target.id,
    schemeName: target.official_name,
    details: `Scheme "${target.official_name}" was restored to ACTIVE status.`,
    adminUser
  });

  return true;
}

// Bulk import schemes
export function importSchemes(newSchemesList: Partial<Scheme>[], adminUser: string): { imported: number; errors: any[] } {
  initRepository();
  const schemes = getAllSchemes(true);
  const now = new Date().toISOString();
  let importedCount = 0;
  const errors: any[] = [];

  newSchemesList.forEach((raw, idx) => {
    if (!raw.id || !raw.official_name) {
      errors.push({ index: idx, id: raw.id || 'N/A', reason: 'Missing mandatory Scheme ID or Official Name' });
      return;
    }

    const existingIdx = schemes.findIndex(s => s.id === raw.id);
    const sanitizedScheme: Scheme = {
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
      max_age: raw.max_age,
      applicable_states: Array.isArray(raw.applicable_states) ? raw.applicable_states : ['ALL'],
      applicable_sectors: Array.isArray(raw.applicable_sectors) ? raw.applicable_sectors : ['ALL'],
      eligible_enterprise_types: Array.isArray(raw.eligible_enterprise_types) ? raw.eligible_enterprise_types : ['Micro', 'Small'],
      max_turnover_limit: raw.max_turnover_limit,
      support_types: Array.isArray(raw.support_types) ? raw.support_types : ['LOANS_CREDIT', 'SUBSIDIES'],
      benefits_summary: raw.benefits_summary || 'Government assistance and financial support.',
      detailed_benefits: Array.isArray(raw.detailed_benefits) ? raw.detailed_benefits : ['Financial credit and capacity building.'],
      subsidy_percentage: raw.subsidy_percentage,
      max_loan_amount: raw.max_loan_amount,
      interest_subvention: raw.interest_subvention,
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

  fs.writeFileSync(SCHEMES_FILE, JSON.stringify(schemes, null, 2), 'utf-8');

  appendAuditLog({
    action: 'SCHEMES_IMPORTED',
    details: `Bulk import completed: ${importedCount} schemes imported/updated (${errors.length} skipped).`,
    adminUser
  });

  return { imported: importedCount, errors };
}

// Compute real-time admin statistics
export function getAdminStats(): AdminStats {
  const schemes = getAllSchemes(true);
  const active = schemes.filter(s => (s.status || 'ACTIVE') === 'ACTIVE');
  const draft = schemes.filter(s => s.status === 'DRAFT');
  const archived = schemes.filter(s => s.status === 'ARCHIVED');
  const needsVerification = schemes.filter(s => s.verification_status === 'NEEDS_VERIFICATION' || s.verification_status === 'OUTDATED');
  const verified = schemes.filter(s => (s.verification_status || 'VERIFIED') === 'VERIFIED');
  const outdated = schemes.filter(s => s.verification_status === 'OUTDATED');

  const sectorsSet = new Set<string>();
  const categoriesSet = new Set<string>();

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
