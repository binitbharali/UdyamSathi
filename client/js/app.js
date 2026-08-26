import { AppState, setLanguage, subscribe } from './state.js';
import { fetchPublicSchemes, checkAdminSession } from './api.js';
import { initNavbar, updateActiveLanguageUI, updateNavbarActiveView } from './components/navbar.js';
import { initSchemeDetailModal } from './components/schemeDetailModal.js';
import { initAiDrawer, openAiDrawer } from './components/aiDrawer.js';
import { initFooter } from './components/footer.js';
import { initHeroPage } from './pages/hero.js';
import { initQuestionnairePage } from './pages/questionnaire.js';
import { initDashboardPage, renderDashboard } from './pages/dashboard.js';
import { initExplorePage, renderExploreGrid } from './pages/explore.js';
import { initAdminPage, loadAdminDashboard } from './pages/admin.js';

/**
 * Main Client Application Controller
 */
async function initApp() {
  console.log('[UdyamSathi] Initializing Vanilla JS Architecture...');

  // Initialize UI components
  initNavbar(navigateToView, () => openAiDrawer());
  initSchemeDetailModal();
  initAiDrawer();
  initFooter(
    () => navigateToView('questionnaire'),
    () => navigateToView('explore')
  );
  
  // Initialize Pages
  initHeroPage(navigateToView);
  initQuestionnairePage(
    () => navigateToView('dashboard'),
    () => navigateToView('home')
  );
  initDashboardPage(() => navigateToView('questionnaire'));
  initExplorePage();
  initAdminPage(navigateToView);

  // Check Admin Session
  try {
    const session = await checkAdminSession();
    if (session.authenticated) {
      AppState.adminAuthenticated = true;
      AppState.adminUser = session.user || 'Administrator';
    }
  } catch (e) {
    AppState.adminAuthenticated = false;
  }

  // Load Public Schemes
  try {
    const schemes = await fetchPublicSchemes();
    AppState.allSchemes = schemes;
    const exploreCount = document.getElementById('hero-total-schemes-count');
    if (exploreCount) exploreCount.textContent = schemes.length;
  } catch (err) {
    console.error('Failed to load initial schemes:', err);
  }

  // Subscribe to navigation events
  window.addEventListener('navigate', (e) => {
    if (e.detail) navigateToView(e.detail);
  });

  // Handle URL hash changes
  window.addEventListener('hashchange', () => {
    handleHashRoute();
  });

  // Initial Route
  handleHashRoute();
}

/**
 * Switch views
 * @param {string} viewName - 'home' | 'questionnaire' | 'dashboard' | 'explore' | 'admin_login' | 'admin_dashboard'
 */
export function navigateToView(viewName) {
  window.location.hash = `#${viewName}`;
}

function handleHashRoute() {
  const hash = window.location.hash.replace('#', '') || 'home';
  const validViews = ['home', 'questionnaire', 'dashboard', 'explore', 'admin_login', 'admin_dashboard'];
  
  let targetView = validViews.includes(hash) ? hash : 'home';

  // Guard admin dashboard
  if (targetView === 'admin_dashboard' && !AppState.adminAuthenticated) {
    targetView = 'admin_login';
  }

  // Guard user dashboard if no profile exists
  if (targetView === 'dashboard' && !AppState.userProfile) {
    targetView = 'questionnaire';
  }

  AppState.activeView = targetView;
  updateNavbarActiveView(targetView);

  // Toggle View sections in DOM
  validViews.forEach(v => {
    const viewSection = document.getElementById(`view-${v}`);
    if (viewSection) {
      if (v === targetView) {
        viewSection.classList.remove('d-none');
      } else {
        viewSection.classList.add('d-none');
      }
    }
  });

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // View specific activations
  if (targetView === 'dashboard') {
    renderDashboard();
  } else if (targetView === 'explore') {
    renderExploreGrid();
  } else if (targetView === 'admin_dashboard') {
    loadAdminDashboard();
  }
}

// Boot on DOMContentLoaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
