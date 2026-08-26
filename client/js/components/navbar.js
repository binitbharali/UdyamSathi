/**
 * ============================================================================
 * UDYAMSATHI NAVBAR COMPONENT (Vanilla JavaScript Implementation)
 * ============================================================================
 * 
 * What this module does:
 * ---------------------
 * This module converts the React `src/components/Navbar.tsx` component into a
 * clean, accessible, and reactive Vanilla JavaScript navbar controller.
 * 
 * Key Responsibilities:
 * ---------------------
 * 1. Brand Navigation:
 *    - Clicking the UdyamSathi logo/brand returns the user to the Home view.
 * 
 * 2. Primary & Secondary Navigation:
 *    - Explore Support: Opens the government scheme directory / explore view.
 *    - Ask UdyamSathi: Opens the interactive AI Assistant drawer.
 *    - Saved Schemes: Navigates to user's saved schemes (with real-time count badge).
 *    - Check Matches CTA: Launches the questionnaire or navigates to matched schemes.
 *    - Admin Portal: Routes to admin login or admin management dashboard.
 * 
 * 3. Multilingual Translation Updates:
 *    - Allows switching between English ('en'), Hindi ('hi'), and Assamese ('as').
 *    - Immediately updates all localized navbar text labels, buttons, and taglines.
 * 
 * 4. Responsive Mobile Drawer:
 *    - Smooth mobile menu toggle with animated hamburger/close icon.
 *    - Quick mobile "Check Matches" button for 1-tap eligibility discovery.
 *    - Mobile-optimized language pill switcher.
 *    - Automatically closes the mobile drawer upon selecting any action.
 * 
 * 5. State Synchronization:
 *    - Subscribes to `AppState` changes (saved schemes, active language, active view).
 * ============================================================================
 */

import { AppState, setLanguage, subscribe } from '../state.js';
import { translate, t } from '../utils/translations.js';

/**
 * Initializes the Navbar component by binding all DOM event listeners
 * and setting up real-time state change subscriptions.
 * 
 * @param {Function} onNavigate - Callback function to transition between views: (viewName) => void
 * @param {Function} onOpenAi   - Callback function to trigger opening the AI Assistant drawer
 */
export function initNavbar(onNavigate, onOpenAi) {
  // --------------------------------------------------------------------------
  // 1. DOM Element References
  // --------------------------------------------------------------------------
  
  // Brand Logo
  const brandLogo = document.getElementById('nav-brand-logo');
  
  // Desktop Navigation Buttons
  const btnExplore = document.getElementById('nav-btn-explore');
  const btnAi = document.getElementById('nav-btn-ai');
  const btnSaved = document.getElementById('nav-btn-saved');
  const btnCheckMatches = document.getElementById('nav-btn-check-matches');
  const btnAdmin = document.getElementById('nav-btn-admin');
  
  // Mobile Header Controls
  const mobileCheckMatches = document.getElementById('nav-mobile-check-matches');
  const mobileToggleBtn = document.getElementById('nav-btn-mobile-toggle');
  const mobileToggleIcon = document.getElementById('nav-mobile-toggle-icon');
  const mobileMenuDrawer = document.getElementById('nav-mobile-menu');
  
  // Mobile Navigation Links
  const mobileBtnExplore = document.getElementById('nav-mobile-btn-explore');
  const mobileBtnAi = document.getElementById('nav-mobile-btn-ai');
  const mobileBtnSaved = document.getElementById('nav-mobile-btn-saved');
  const mobileBtnAdmin = document.getElementById('nav-mobile-btn-admin');

  // --------------------------------------------------------------------------
  // 2. Helper: Close Mobile Menu Drawer
  // --------------------------------------------------------------------------
  function closeMobileMenu() {
    if (mobileMenuDrawer && mobileMenuDrawer.classList.contains('show')) {
      // If Bootstrap Collapse is available on window, hide via instance
      if (typeof window.bootstrap !== 'undefined' && window.bootstrap.Collapse) {
        const bsCollapse = window.bootstrap.Collapse.getInstance(mobileMenuDrawer);
        if (bsCollapse) {
          bsCollapse.hide();
        } else {
          mobileMenuDrawer.classList.remove('show');
        }
      } else {
        mobileMenuDrawer.classList.remove('show');
      }
    }
    if (mobileToggleIcon) {
      mobileToggleIcon.className = 'bi bi-list';
    }
  }

  // --------------------------------------------------------------------------
  // 3. Brand & Home Navigation
  // --------------------------------------------------------------------------
  if (brandLogo) {
    brandLogo.addEventListener('click', (e) => {
      e.preventDefault();
      closeMobileMenu();
      if (typeof onNavigate === 'function') {
        onNavigate('home');
      }
    });

    // Keyboard accessibility for brand logo
    brandLogo.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        closeMobileMenu();
        if (typeof onNavigate === 'function') {
          onNavigate('home');
        }
      }
    });
  }

  // --------------------------------------------------------------------------
  // 4. Explore Support Navigation (Desktop & Mobile)
  // --------------------------------------------------------------------------
  function handleExploreClick(e) {
    if (e) e.preventDefault();
    closeMobileMenu();
    if (typeof onNavigate === 'function') {
      onNavigate('explore');
    }
  }

  if (btnExplore) btnExplore.addEventListener('click', handleExploreClick);
  if (mobileBtnExplore) mobileBtnExplore.addEventListener('click', handleExploreClick);

  // --------------------------------------------------------------------------
  // 5. Ask UdyamSathi AI Assistant (Desktop & Mobile)
  // --------------------------------------------------------------------------
  function handleAiClick(e) {
    if (e) e.preventDefault();
    closeMobileMenu();
    if (typeof onOpenAi === 'function') {
      onOpenAi();
    }
  }

  if (btnAi) btnAi.addEventListener('click', handleAiClick);
  if (mobileBtnAi) mobileBtnAi.addEventListener('click', handleAiClick);

  // --------------------------------------------------------------------------
  // 6. Saved Schemes Navigation (Desktop & Mobile)
  // --------------------------------------------------------------------------
  function handleSavedClick(e) {
    if (e) e.preventDefault();
    closeMobileMenu();
    
    // If the user has completed a profile, go to the Saved tab on Dashboard
    if (AppState && AppState.userProfile) {
      AppState.dashboardTab = 'saved';
      if (typeof onNavigate === 'function') {
        onNavigate('dashboard');
      }
    } else {
      // Otherwise open the Explore directory to allow discovering schemes
      if (typeof onNavigate === 'function') {
        onNavigate('explore');
      }
    }
  }

  if (btnSaved) btnSaved.addEventListener('click', handleSavedClick);
  if (mobileBtnSaved) mobileBtnSaved.addEventListener('click', handleSavedClick);

  // --------------------------------------------------------------------------
  // 7. Check Matches Primary CTA (Desktop & Mobile)
  // --------------------------------------------------------------------------
  function handleCheckMatchesClick(e) {
    if (e) e.preventDefault();
    closeMobileMenu();
    
    // If user already has matches, take them straight to dashboard matches tab
    if (AppState && AppState.userProfile) {
      AppState.dashboardTab = 'matches';
      if (typeof onNavigate === 'function') {
        onNavigate('dashboard');
      }
    } else {
      // Otherwise open the step-by-step questionnaire
      if (typeof onNavigate === 'function') {
        onNavigate('questionnaire');
      }
    }
  }

  if (btnCheckMatches) btnCheckMatches.addEventListener('click', handleCheckMatchesClick);
  if (mobileCheckMatches) mobileCheckMatches.addEventListener('click', handleCheckMatchesClick);

  // --------------------------------------------------------------------------
  // 8. Admin Portal Access (Desktop & Mobile)
  // --------------------------------------------------------------------------
  function handleAdminClick(e) {
    if (e) e.preventDefault();
    closeMobileMenu();
    
    const targetAdminView = (AppState && AppState.adminAuthenticated) 
      ? 'admin_dashboard' 
      : 'admin_login';
      
    if (typeof onNavigate === 'function') {
      onNavigate(targetAdminView);
    }
  }

  if (btnAdmin) btnAdmin.addEventListener('click', handleAdminClick);
  if (mobileBtnAdmin) mobileBtnAdmin.addEventListener('click', handleAdminClick);

  // --------------------------------------------------------------------------
  // 9. Mobile Menu Toggle Icon Synchronization
  // --------------------------------------------------------------------------
  if (mobileMenuDrawer && mobileToggleIcon) {
    mobileMenuDrawer.addEventListener('show.bs.collapse', () => {
      mobileToggleIcon.className = 'bi bi-x-lg';
    });
    mobileMenuDrawer.addEventListener('hide.bs.collapse', () => {
      mobileToggleIcon.className = 'bi bi-list';
    });
  }

  // --------------------------------------------------------------------------
  // 10. Language Switcher Buttons (Desktop Dropdown & Mobile Pills)
  // --------------------------------------------------------------------------
  document.querySelectorAll('.lang-select-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const selectedLang = btn.getAttribute('data-lang');
      if (selectedLang) {
        setLanguage(selectedLang);
        updateActiveLanguageUI(selectedLang);
        closeMobileMenu();
      }
    });
  });

  // --------------------------------------------------------------------------
  // 11. State Change Subscriptions
  // --------------------------------------------------------------------------
  subscribe((changeType, state) => {
    if (changeType === 'SAVED_SCHEMES') {
      updateSavedCountUI(state ? state.savedSchemeIds : []);
    } else if (changeType === 'LANGUAGE') {
      updateActiveLanguageUI(state ? state.currentLang : 'en');
    }
  });

  // --------------------------------------------------------------------------
  // 12. Initial Render State Setup
  // --------------------------------------------------------------------------
  const initialLang = (AppState && AppState.currentLang) || 'en';
  const initialSaved = (AppState && AppState.savedSchemeIds) || [];
  
  updateActiveLanguageUI(initialLang);
  updateSavedCountUI(initialSaved);
}

/**
 * Updates all localized text strings, active language dropdown states,
 * and mobile language pills based on the currently selected language.
 * 
 * @param {string} lang - 'en' | 'hi' | 'as'
 */
export function updateActiveLanguageUI(lang = 'en') {
  const safeLang = lang || 'en';

  // 1. Update Language Code in Desktop Dropdown Button
  const langCodeElem = document.getElementById('nav-current-lang-code');
  if (langCodeElem) {
    langCodeElem.textContent = safeLang.toUpperCase();
  }

  // 2. Update Brand Tagline
  const brandTaglineElem = document.getElementById('nav-brand-tagline');
  if (brandTaglineElem) {
    brandTaglineElem.textContent = translate('tagline', safeLang);
  }

  // 3. Update Explore Button Label
  const textExploreElem = document.getElementById('nav-text-explore');
  if (textExploreElem) {
    textExploreElem.textContent = translate('ctaExploreSupport', safeLang);
  }
  const mobileTextExplore = document.getElementById('nav-mobile-text-explore');
  if (mobileTextExplore) {
    mobileTextExplore.textContent = translate('ctaExploreSupport', safeLang);
  }

  // 4. Update Check Matches CTA Labels
  const textCheckMatches = document.getElementById('nav-text-check-matches');
  if (textCheckMatches) {
    textCheckMatches.textContent = translate('ctaCheckMatches', safeLang);
  }
  const mobileTextCheckMatches = document.getElementById('nav-mobile-text-check-matches');
  if (mobileTextCheckMatches) {
    // Shorter label for mobile quick CTA
    const mobileLabel = safeLang === 'hi' 
      ? 'योजनाएं खोजें' 
      : safeLang === 'as' 
        ? 'আঁচনি চাওক' 
        : 'CHECK MATCHES';
    mobileTextCheckMatches.textContent = mobileLabel;
  }

  // 5. Update Desktop Dropdown Items Active Highlight
  document.querySelectorAll('.nav-lang-item').forEach((item) => {
    const itemLang = item.getAttribute('data-lang');
    if (itemLang === safeLang) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // 6. Update Mobile Language Pills Active State
  document.querySelectorAll('.nav-mobile-lang-pill').forEach((pill) => {
    const pillLang = pill.getAttribute('data-lang');
    if (pillLang === safeLang) {
      pill.classList.add('active');
    } else {
      pill.classList.remove('active');
    }
  });
}

/**
 * Updates the saved schemes count badge on both desktop and mobile headers.
 * 
 * @param {Array<string>} savedSchemeIds - Array of saved scheme IDs
 */
export function updateSavedCountUI(savedSchemeIds = []) {
  const count = Array.isArray(savedSchemeIds) ? savedSchemeIds.length : 0;
  
  const desktopBadge = document.getElementById('nav-saved-count');
  const mobileBadge = document.getElementById('nav-mobile-saved-count');

  [desktopBadge, mobileBadge].forEach((badge) => {
    if (!badge) return;
    badge.textContent = count.toString();
    if (count > 0) {
      badge.classList.remove('d-none');
    } else {
      badge.classList.add('d-none');
    }
  });
}

/**
 * Highlights the active navigation item in the header based on the active view.
 * 
 * @param {string} activeView - 'home' | 'questionnaire' | 'dashboard' | 'explore' | 'admin_login' | 'admin_dashboard'
 */
export function updateNavbarActiveView(activeView = 'home') {
  const btnExplore = document.getElementById('nav-btn-explore');
  const btnAdmin = document.getElementById('nav-btn-admin');

  // Explore Active State
  if (btnExplore) {
    if (activeView === 'explore') {
      btnExplore.classList.add('active');
    } else {
      btnExplore.classList.remove('active');
    }
  }

  // Admin Active State
  if (btnAdmin) {
    if (activeView === 'admin_login' || activeView === 'admin_dashboard') {
      btnAdmin.classList.add('active');
    } else {
      btnAdmin.classList.remove('active');
    }
  }
}

export default {
  initNavbar,
  updateActiveLanguageUI,
  updateSavedCountUI,
  updateNavbarActiveView
};
