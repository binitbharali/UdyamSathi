/**
 * ============================================================================
 * UDYAMSATHI DASHBOARD PAGE CONTROLLER
 * ============================================================================
 * 
 * Bridges navigation, state management, and backend API integration with the
 * DashboardView component.
 * ============================================================================
 */

import { AppState, subscribe, setMatches, setReadiness } from '../state.js';
import { fetchPublicSchemes } from '../api.js';
import { calculateSchemeMatches } from '../utils/matchingEngine.js';
import { calculateBusinessReadiness } from '../utils/readinessEngine.js';
import { renderDashboardView } from '../components/dashboardView.js';

let editProfileHandler = null;

/**
 * Initializes the Dashboard page lifecycle
 * @param {Function} onEditProfile - Callback when user clicks 'Update Profile'
 */
export function initDashboardPage(onEditProfile) {
  editProfileHandler = onEditProfile;

  // Subscribe to central state modifications (e.g. language change, saved schemes toggle)
  subscribe((changeType) => {
    if (AppState.activeView === 'dashboard') {
      if (['SAVED_SCHEMES', 'DOC_CHECKLIST', 'LANGUAGE', 'PROFILE', 'MATCHES', 'READINESS'].includes(changeType)) {
        renderDashboard();
      }
    }
  });
}

/**
 * Renders the dashboard page, fetching fresh data from backend API if needed
 */
export async function renderDashboard() {
  const container = document.getElementById('dashboard-view-root');
  if (!container) return;

  const profile = AppState.userProfile;
  if (!profile) {
    renderDashboardView(container, {
      userProfile: null,
      onEditProfile: editProfileHandler
    });
    return;
  }

  // Ensure schemes are loaded from backend API
  if (!AppState.allSchemes || AppState.allSchemes.length === 0) {
    try {
      container.innerHTML = `
        <div class="card border rounded-4 p-5 text-center bg-white shadow-xs my-4">
          <div class="spinner-border text-primary mb-3" role="status">
            <span class="visually-hidden">Loading schemes from official database...</span>
          </div>
          <h5 class="fw-bold text-dark mb-1">Evaluating Government Schemes...</h5>
          <p class="text-secondary small mb-0">Fetching latest verified criteria from UdyamSathi repository...</p>
        </div>
      `;
      const schemes = await fetchPublicSchemes();
      AppState.allSchemes = schemes;
    } catch (err) {
      console.error('Error fetching schemes from API:', err);
    }
  }

  // Calculate matches and readiness dynamically if not yet computed
  if (!AppState.matches || AppState.matches.length === 0) {
    const matches = calculateSchemeMatches(profile, AppState.allSchemes);
    AppState.matches = matches;
  }

  if (!AppState.readiness) {
    const readiness = calculateBusinessReadiness(profile);
    AppState.readiness = readiness;
  }

  // Render Dashboard View component
  renderDashboardView(container, {
    userProfile: AppState.userProfile,
    matches: AppState.matches,
    readiness: AppState.readiness,
    currentLang: AppState.currentLang,
    onEditProfile: editProfileHandler
  });
}
