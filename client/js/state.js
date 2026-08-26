/**
 * Central State Management for Vanilla JS UdyamSathi Client
 */

const SAVED_SCHEMES_KEY = 'udyam_saved_schemes';
const DOC_CHECKLIST_KEY = 'udyam_doc_checklist';

function getStoredJson(key, fallback) {
  if (typeof localStorage !== 'undefined') {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  return fallback;
}

function setStoredJson(key, value) {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('LocalStorage write failed:', e);
    }
  }
}

export const AppState = {
  currentLang: 'en',
  activeView: 'home', // 'home' | 'questionnaire' | 'dashboard' | 'explore' | 'admin_login' | 'admin_dashboard'
  dashboardTab: 'matches', // 'matches' | 'journey' | 'readiness' | 'checklist' | 'saved'
  
  // Data
  allSchemes: [],
  userProfile: null,
  matches: [],
  readiness: null,
  
  // Persisted
  savedSchemeIds: getStoredJson(SAVED_SCHEMES_KEY, []),
  checkedDocs: getStoredJson(DOC_CHECKLIST_KEY, {}),
  
  // Admin
  adminAuthenticated: false,
  adminUser: null,
  adminStats: null,
  adminSchemes: [],
  auditLogs: [],
  editingScheme: null,

  // UI state
  activeModalScheme: null,
  aiDrawerOpen: false,
  aiChatHistory: [],
  aiInitialQuestion: null
};

// Event listeners for state changes
const listeners = new Set();

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function notifyStateChange(changeType) {
  listeners.forEach(fn => fn(changeType, AppState));
}

// State Mutation Helpers
export function toggleSaveScheme(schemeId) {
  if (!schemeId) return;
  const idx = AppState.savedSchemeIds.indexOf(schemeId);
  if (idx >= 0) {
    AppState.savedSchemeIds.splice(idx, 1);
  } else {
    AppState.savedSchemeIds.push(schemeId);
  }
  setStoredJson(SAVED_SCHEMES_KEY, AppState.savedSchemeIds);
  notifyStateChange('SAVED_SCHEMES');
}

export function isSchemeSaved(schemeId) {
  return AppState.savedSchemeIds.includes(schemeId);
}

export function toggleDocCheck(docId) {
  if (!docId) return;
  AppState.checkedDocs[docId] = !AppState.checkedDocs[docId];
  setStoredJson(DOC_CHECKLIST_KEY, AppState.checkedDocs);
  notifyStateChange('DOC_CHECKLIST');
}

export function setLanguage(lang) {
  AppState.currentLang = lang;
  notifyStateChange('LANGUAGE');
}

export function setUserProfile(profile) {
  AppState.userProfile = profile;
  notifyStateChange('PROFILE');
}

export function setMatches(matches) {
  AppState.matches = matches;
  notifyStateChange('MATCHES');
}

export function setReadiness(readiness) {
  AppState.readiness = readiness;
  notifyStateChange('READINESS');
}
