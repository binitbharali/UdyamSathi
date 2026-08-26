/**
 * ============================================================================
 * UDYAMSATHI FOOTER COMPONENT
 * ============================================================================
 * 
 * Vanilla HTML/CSS/JavaScript implementation converted from React's Footer.tsx.
 * 
 * Features:
 * - Brand identity with building icon, mission description, and Hackathon badge
 * - Platform quick navigation (Check Scheme Matches, Explore Support Directory,
 *   Growth Journey, Business Readiness)
 * - Verified Official Government Portals with external links (Udyam, PM Vishwakarma,
 *   Stand-Up Mitra, JanSamarth)
 * - Civic-Tech Transparency & Advisory Notice with dynamic i18n support
 * - Responsive layout & copyright notices
 * ============================================================================
 */

import { AppState, subscribe } from '../state.js';
import { TRANSLATIONS } from '../utils/translations.js';

let onOpenExploreHandler = null;
let onStartQuestionnaireHandler = null;

/**
 * Initializes the Footer component.
 * @param {Function} [onStartQuestionnaire] - Callback to start or view questionnaire
 * @param {Function} [onOpenExplore] - Callback to open the explore directory
 */
export function initFooter(onStartQuestionnaire, onOpenExplore) {
  onStartQuestionnaireHandler = onStartQuestionnaire || (() => {
    window.location.hash = '#questionnaire';
    window.dispatchEvent(new CustomEvent('navigate', { detail: 'questionnaire' }));
  });

  onOpenExploreHandler = onOpenExplore || (() => {
    window.location.hash = '#explore';
    window.dispatchEvent(new CustomEvent('navigate', { detail: 'explore' }));
  });

  renderFooter();

  // Re-render when language changes
  subscribe((changeType) => {
    if (changeType === 'LANGUAGE') {
      renderFooter();
    }
  });
}

/**
 * Renders the footer HTML content dynamically into #app-footer-root.
 */
export function renderFooter() {
  const container = document.getElementById('app-footer-root');
  if (!container) return;

  const currentLang = AppState.currentLang || 'en';
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const currentYear = new Date().getFullYear();

  const officialDisclaimer = t.officialDisclaimer || 'UdyamSathi provides personalized guidance based on available official scheme information. Final eligibility and approval are determined by the respective government authority.';

  container.innerHTML = `
    <footer class="app-footer text-slate-400 border-t border-slate-800 pt-5 pb-4 mt-auto">
      <div class="container space-y-4">
        
        <div class="row g-4">
          
          <!-- Brand Col (Spans 2 cols on md+) -->
          <div class="col-lg-6 space-y-3">
            <div class="d-flex align-items-center gap-2.5">
              <div class="footer-brand-icon rounded-3 bg-warning text-dark d-flex align-items-center justify-content-center fw-bold">
                <i class="bi bi-building fs-6"></i>
              </div>
              <span class="fw-black fs-5 text-white tracking-wide">
                UDYAM<span class="text-warning">SAATHI</span>
              </span>
            </div>
            <p class="text-xs text-slate-400 leading-relaxed mb-0" style="max-width: 440px;">
              Empowering marginalized and underserved entrepreneurs across India with precision scheme discovery, deterministic match scoring, readiness assessments, and step-by-step application guidance.
            </p>
            <div class="d-flex align-items-center gap-2 text-xs text-warning-subtle fw-semibold pt-1">
              <i class="bi bi-shield-check text-success fs-6"></i>
              <span>Smart India Hackathon 2026 Civic-Tech Solution</span>
            </div>
          </div>

          <!-- Quick Links (Platform) -->
          <div class="col-sm-6 col-lg-3 space-y-2.5 text-xs">
            <p class="text-white fw-bold text-uppercase tracking-wider mb-2" style="font-size: 0.6875rem;">
              Platform
            </p>
            <ul class="list-unstyled space-y-2 mb-0">
              <li class="mb-2">
                <button 
                  type="button"
                  id="footer-btn-check-matches"
                  class="footer-link-btn text-start p-0 border-0 bg-transparent"
                >
                  Check Scheme Matches
                </button>
              </li>
              <li class="mb-2">
                <button 
                  type="button"
                  id="footer-btn-explore-directory"
                  class="footer-link-btn text-start p-0 border-0 bg-transparent"
                >
                  Explore Support Directory
                </button>
              </li>
              <li class="mb-2">
                <button 
                  type="button"
                  id="footer-btn-growth-journey"
                  class="footer-link-btn text-start p-0 border-0 bg-transparent"
                >
                  Growth Journey Framework
                </button>
              </li>
              <li class="mb-2">
                <button 
                  type="button"
                  id="footer-btn-readiness-diag"
                  class="footer-link-btn text-start p-0 border-0 bg-transparent"
                >
                  Business Readiness Diagnostic
                </button>
              </li>
            </ul>
          </div>

          <!-- Official Govt Portals -->
          <div class="col-sm-6 col-lg-3 space-y-2.5 text-xs">
            <p class="text-white fw-bold text-uppercase tracking-wider mb-2" style="font-size: 0.6875rem;">
              Official Portals
            </p>
            <ul class="list-unstyled space-y-2 mb-0">
              <li class="mb-2">
                <a 
                  href="https://udyamregistration.gov.in" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  class="footer-link d-inline-flex align-items-center gap-1.5"
                >
                  <span>Udyam Registration Portal</span>
                  <i class="bi bi-box-arrow-up-right text-slate-500 text-2xs"></i>
                </a>
              </li>
              <li class="mb-2">
                <a 
                  href="https://pmvishwakarma.gov.in" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  class="footer-link d-inline-flex align-items-center gap-1.5"
                >
                  <span>PM Vishwakarma Portal</span>
                  <i class="bi bi-box-arrow-up-right text-slate-500 text-2xs"></i>
                </a>
              </li>
              <li class="mb-2">
                <a 
                  href="https://standupmitra.in" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  class="footer-link d-inline-flex align-items-center gap-1.5"
                >
                  <span>Stand-Up Mitra (SUIS)</span>
                  <i class="bi bi-box-arrow-up-right text-slate-500 text-2xs"></i>
                </a>
              </li>
              <li class="mb-2">
                <a 
                  href="https://jansamarth.in" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  class="footer-link d-inline-flex align-items-center gap-1.5"
                >
                  <span>JanSamarth Portal</span>
                  <i class="bi bi-box-arrow-up-right text-slate-500 text-2xs"></i>
                </a>
              </li>
            </ul>
          </div>

        </div>

        <!-- Disclaimer Banner Box -->
        <div class="p-3.5 rounded-3 footer-disclaimer-box text-2xs text-slate-400 space-y-1 my-4">
          <p class="fw-bold text-slate-200 text-uppercase tracking-wider mb-1" style="font-size: 0.625rem;">
            Civic-Tech Transparency & Advisory Notice
          </p>
          <p class="leading-relaxed mb-0">
            ${officialDisclaimer} UdyamSathi does not charge any fee or collect sensitive applicant credentials. All final loan approvals, subsidy disbursements, and certifications are governed strictly by the respective Ministries, Banks, and authorized nodal agencies.
          </p>
        </div>

        <!-- Bottom Copyright Bar -->
        <div class="pt-3 border-top border-slate-800 d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 text-xs text-slate-500">
          <p class="mb-0">© ${currentYear} UdyamSathi — Dedicated to Marginalized & Underserved Indian Entrepreneurs.</p>
          <p class="mb-0 d-flex align-items-center gap-1">
            Built with purpose for India's grassroots creators.
          </p>
        </div>

      </div>
    </footer>
  `;

  // Attach button event listeners
  attachFooterEventListeners(container);
}

/**
 * Attaches navigation event handlers to the interactive footer buttons.
 */
function attachFooterEventListeners(container) {
  const checkMatchesBtn = container.querySelector('#footer-btn-check-matches');
  if (checkMatchesBtn) {
    checkMatchesBtn.addEventListener('click', () => {
      if (onStartQuestionnaireHandler) onStartQuestionnaireHandler();
    });
  }

  const exploreBtn = container.querySelector('#footer-btn-explore-directory');
  if (exploreBtn) {
    exploreBtn.addEventListener('click', () => {
      if (onOpenExploreHandler) onOpenExploreHandler();
    });
  }

  const journeyBtn = container.querySelector('#footer-btn-growth-journey');
  if (journeyBtn) {
    journeyBtn.addEventListener('click', () => {
      if (AppState.userProfile) {
        window.location.hash = '#dashboard';
        window.dispatchEvent(new CustomEvent('navigate', { detail: 'dashboard' }));
      } else {
        if (onStartQuestionnaireHandler) onStartQuestionnaireHandler();
      }
    });
  }

  const readinessBtn = container.querySelector('#footer-btn-readiness-diag');
  if (readinessBtn) {
    readinessBtn.addEventListener('click', () => {
      if (AppState.userProfile) {
        window.location.hash = '#dashboard';
        window.dispatchEvent(new CustomEvent('navigate', { detail: 'dashboard' }));
      } else {
        if (onStartQuestionnaireHandler) onStartQuestionnaireHandler();
      }
    });
  }
}
