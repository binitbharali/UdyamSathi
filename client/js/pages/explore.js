/**
 * ============================================================================
 * UDYAMSATHI EXPLORE PAGE CONTROLLER
 * ============================================================================
 * 
 * Manages the scheme directory explorer view, coordinating backend API fetches,
 * state synchronization (language, saved schemes), and rendering via the 
 * exploreDirectory component.
 * ============================================================================
 */

import { AppState, subscribe } from '../state.js';
import { fetchPublicSchemes } from '../api.js';
import { renderExploreDirectory, renderExploreGridContent, exploreState } from '../components/exploreDirectory.js';

let startQuestionnaireHandler = null;

/**
 * Initializes the Explore page controller.
 * @param {Function} [onStartQuestionnaire] - Callback to transition to questionnaire
 */
export function initExplorePage(onStartQuestionnaire) {
  startQuestionnaireHandler = onStartQuestionnaire || (() => {
    window.location.hash = '#questionnaire';
    window.dispatchEvent(new CustomEvent('navigate', { detail: 'questionnaire' }));
  });

  // Subscribe to state changes (language changes, bookmarks, or scheme catalog updates)
  subscribe((changeType) => {
    if (AppState.activeView === 'explore') {
      if (['LANGUAGE', 'SAVED_SCHEMES', 'SCHEMES'].includes(changeType)) {
        renderExploreGrid();
      }
    }
  });
}

/**
 * Renders the Explore Directory view, fetching fresh scheme records from the backend API if needed.
 */
export async function renderExploreGrid() {
  const container = document.getElementById('explore-directory-root');
  if (!container) return;

  // If schemes haven't been fetched from backend API yet, trigger fetch with loading state
  if (!AppState.allSchemes || AppState.allSchemes.length === 0) {
    exploreState.isLoading = true;
    renderExploreDirectory(container, {
      schemes: [],
      currentLang: AppState.currentLang,
      onStartQuestionnaire: startQuestionnaireHandler
    });

    try {
      const schemes = await fetchPublicSchemes();
      AppState.allSchemes = schemes;
    } catch (err) {
      console.error('Failed to load schemes from backend API:', err);
    } finally {
      exploreState.isLoading = false;
    }
  }

  // Render directory
  renderExploreDirectory(container, {
    schemes: AppState.allSchemes,
    currentLang: AppState.currentLang,
    onStartQuestionnaire: startQuestionnaireHandler
  });
}
