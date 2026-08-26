/**
 * ============================================================================
 * UDYAMSATHI HERO SECTION CONTROLLER (Vanilla JavaScript Implementation)
 * ============================================================================
 * 
 * What this module does:
 * ---------------------
 * This module converts the React `src/components/HeroSection.tsx` component
 * into a clean, accessible, and reactive Vanilla JavaScript controller.
 * 
 * Key Responsibilities:
 * ---------------------
 * 1. Action Event Handlers:
 *    - "CHECK MY SCHEME MATCHES" CTA: Launches the step-by-step questionnaire
 *      (or navigates to the personalized dashboard if a profile already exists).
 *    - "EXPLORE SUPPORT" CTA: Opens the complete public government scheme directory.
 * 
 * 2. Multilingual State Synchronization:
 *    - Automatically updates headline, subhead, tagline, CTA labels, and the
 *      3-step discovery flow cards whenever the active language is changed
 *      (English, Hindi, or Assamese).
 * 
 * 3. Accessibility & Hover Animations:
 *    - Preserves interactive micro-interactions (e.g., arrow transition, card elevation).
 * ============================================================================
 */

import { AppState, subscribe } from '../state.js';
import { translate } from '../utils/translations.js';

/**
 * Initializes the Hero Section by binding event listeners and subscribing
 * to application state changes.
 * 
 * @param {Function} onNavigate - Route navigation handler: (viewName) => void
 */
export function initHeroPage(onNavigate) {
  // --------------------------------------------------------------------------
  // 1. DOM Element References
  // --------------------------------------------------------------------------
  const btnCheckMatches = document.getElementById('hero-btn-check-matches');
  const btnExplore = document.getElementById('hero-btn-explore');

  // --------------------------------------------------------------------------
  // 2. Primary CTA: Check Matches Navigation
  // --------------------------------------------------------------------------
  if (btnCheckMatches) {
    btnCheckMatches.addEventListener('click', (e) => {
      e.preventDefault();
      
      // If user profile is already completed, show dashboard; else start questionnaire
      if (AppState && AppState.userProfile) {
        if (typeof onNavigate === 'function') {
          onNavigate('dashboard');
        }
      } else {
        if (typeof onNavigate === 'function') {
          onNavigate('questionnaire');
        }
      }
    });
  }

  // --------------------------------------------------------------------------
  // 3. Secondary CTA: Explore Directory Navigation
  // --------------------------------------------------------------------------
  if (btnExplore) {
    btnExplore.addEventListener('click', (e) => {
      e.preventDefault();
      if (typeof onNavigate === 'function') {
        onNavigate('explore');
      }
    });
  }

  // --------------------------------------------------------------------------
  // 4. Subscribe to Language State Changes
  // --------------------------------------------------------------------------
  subscribe((changeType, state) => {
    if (changeType === 'LANGUAGE') {
      updateHeroLanguageUI(state ? state.currentLang : 'en');
    }
  });

  // --------------------------------------------------------------------------
  // 5. Initial Render with Current Language
  // --------------------------------------------------------------------------
  const initialLang = (AppState && AppState.currentLang) || 'en';
  updateHeroLanguageUI(initialLang);
}

/**
 * Updates all localized text elements across the Hero Section based on
 * the selected language ('en' | 'hi' | 'as').
 * 
 * @param {string} lang - 'en' | 'hi' | 'as'
 */
export function updateHeroLanguageUI(lang = 'en') {
  const safeLang = lang || 'en';

  // 1. Tagline
  const taglineElem = document.getElementById('hero-tagline-text');
  if (taglineElem) {
    taglineElem.textContent = translate('tagline', safeLang);
  }

  // 2. Hero Headline
  const headlineElem = document.getElementById('hero-headline');
  if (headlineElem) {
    headlineElem.textContent = translate('heroHeadline', safeLang);
  }

  // 3. Hero Subhead
  const subheadElem = document.getElementById('hero-subhead');
  if (subheadElem) {
    subheadElem.textContent = translate('heroSubhead', safeLang);
  }

  // 4. Action CTA Buttons
  const ctaCheckText = document.getElementById('hero-cta-check-text');
  if (ctaCheckText) {
    ctaCheckText.textContent = translate('ctaCheckMatches', safeLang);
  }

  const ctaExploreText = document.getElementById('hero-cta-explore-text');
  if (ctaExploreText) {
    ctaExploreText.textContent = translate('ctaExploreSupport', safeLang);
  }

  // 5. Discovery Flow Header
  const howItWorksTitle = document.getElementById('hero-how-it-works-title');
  if (howItWorksTitle) {
    howItWorksTitle.textContent = translate('howItWorksTitle', safeLang);
  }

  // 6. 3-Step Flow Cards (Removing '01 — ' prefix from titles if present)
  const step1TitleElem = document.getElementById('hero-step1-title');
  if (step1TitleElem) {
    const rawTitle = translate('step1Title', safeLang) || 'Tell Us';
    step1TitleElem.textContent = rawTitle.replace(/^01\s*—\s*/, '');
  }

  const step1DescElem = document.getElementById('hero-step1-desc');
  if (step1DescElem) {
    step1DescElem.textContent = translate('step1Desc', safeLang);
  }

  const step2TitleElem = document.getElementById('hero-step2-title');
  if (step2TitleElem) {
    const rawTitle = translate('step2Title', safeLang) || 'Get Matched';
    step2TitleElem.textContent = rawTitle.replace(/^02\s*—\s*/, '');
  }

  const step2DescElem = document.getElementById('hero-step2-desc');
  if (step2DescElem) {
    step2DescElem.textContent = translate('step2Desc', safeLang);
  }

  const step3TitleElem = document.getElementById('hero-step3-title');
  if (step3TitleElem) {
    const rawTitle = translate('step3Title', safeLang) || 'Take Action';
    step3TitleElem.textContent = rawTitle.replace(/^03\s*—\s*/, '');
  }

  const step3DescElem = document.getElementById('hero-step3-desc');
  if (step3DescElem) {
    step3DescElem.textContent = translate('step3Desc', safeLang);
  }
}

export default {
  initHeroPage,
  updateHeroLanguageUI
};
