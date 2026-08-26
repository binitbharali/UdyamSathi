/**
 * ============================================================================
 * UDYAMSATHI SCHEME CARD COMPONENT (Vanilla JavaScript Implementation)
 * ============================================================================
 * 
 * What this module does:
 * ---------------------
 * Converts `src/components/SchemeCard.tsx` into a reusable Vanilla JavaScript
 * component and HTML renderer for displaying government scheme cards across
 * the UdyamSathi platform (Match Dashboard, Growth Journey, Explore Directory,
 * and Saved Schemes).
 * 
 * Key Features & Responsibilities:
 * --------------------------------
 * 1. Scheme Information:
 *    - Official scheme name & short code
 *    - Sponsoring ministry / department
 *    - Growth stage badge (Ideation, Early Growth, Scaling, Mature)
 *    - Target category and sector badges
 * 
 * 2. Potential Benefits & Support:
 *    - Prominent potential support summary box with coins icon
 *    - Financial indicators (Max Loan, Subsidy percentage, Interest subvention)
 * 
 * 3. Match Scoring & Rule-Based Compatibility:
 *    - Match confidence badge (>75% High Match with emerald dot, 50-74% Potential Match with amber dot)
 *    - "Why You Match" personalized compatibility reasons list
 *    - Verification condition warning notes
 *    - Transparent 4-pillar score breakdown (Profile /40, Business /30, Location /15, Need /15)
 * 
 * 4. Interactive Actions:
 *    - Save / Bookmark toggle with real-time UI synchronization
 *    - View Full Scheme Details modal trigger
 *    - Direct AI Assistant query launcher
 *    - Official verification timestamp
 * ============================================================================
 */

import { AppState, isSchemeSaved, toggleSaveScheme } from '../state.js';
import { translate, t } from '../utils/translations.js';

/**
 * Generates the clean, responsive HTML markup for a single Scheme Card.
 * 
 * @param {Object} schemeOrMatch - Scheme object or SchemeMatch object from scoring engine
 * @param {string} [currentLang='en'] - 'en' | 'hi' | 'as'
 * @param {Object} [options={}] - Additional rendering options
 * @returns {string} HTML string representation of the scheme card
 */
export function renderSchemeCardHTML(schemeOrMatch, currentLang = 'en', options = {}) {
  if (!schemeOrMatch) return '';

  const safeLang = currentLang || (AppState && AppState.currentLang) || 'en';

  // Normalize Scheme and Match properties
  const scheme = schemeOrMatch.scheme || schemeOrMatch;
  const matchScore = typeof schemeOrMatch.matchScore === 'number' ? schemeOrMatch.matchScore : null;
  const matchConfidence = schemeOrMatch.matchConfidence || null;
  const matchReasons = Array.isArray(schemeOrMatch.matchReasons) ? schemeOrMatch.matchReasons : [];
  const scoreBreakdown = schemeOrMatch.scoreBreakdown || null;
  const isHighMatch = matchConfidence === 'MATCH' || (matchScore !== null && matchScore >= 75);

  const schemeId = scheme.id || '';
  const isSaved = isSchemeSaved(schemeId);

  // --------------------------------------------------------------------------
  // 1. Top Badges: Match Score & Growth Stage
  // --------------------------------------------------------------------------
  let scoreBadgeHtml = '';
  if (matchScore !== null) {
    if (isHighMatch) {
      scoreBadgeHtml = `
        <span class="scheme-score-badge high-match">
          <span class="scheme-score-dot emerald"></span>
          <span>${matchScore}% MATCH</span>
        </span>
      `;
    } else {
      scoreBadgeHtml = `
        <span class="scheme-score-badge potential-match">
          <span class="scheme-score-dot amber"></span>
          <span>${matchScore}% MATCH</span>
        </span>
      `;
    }
  } else if (scheme.category) {
    // If no score (e.g. explore directory), show category badge
    scoreBadgeHtml = `
      <span class="badge bg-light text-dark border px-2.5 py-1 text-xs font-semibold">
        ${escapeHTML(scheme.category)}
      </span>
    `;
  }

  // Growth Stage Tag
  const growthStageHtml = scheme.growth_stage ? `
    <span class="scheme-stage-tag">
      STAGE: ${escapeHTML(scheme.growth_stage)}
    </span>
  ` : '';

  // --------------------------------------------------------------------------
  // 2. Bookmark Button
  // --------------------------------------------------------------------------
  const bookmarkBtnHtml = `
    <button
      id="btn-save-${escapeHTML(schemeId)}"
      class="scheme-btn-bookmark btn-bookmark ${isSaved ? 'saved' : ''}"
      data-scheme-id="${escapeHTML(schemeId)}"
      type="button"
      title="${isSaved ? 'Remove from Saved' : 'Save Scheme'}"
      aria-label="${isSaved ? 'Remove from Saved' : 'Save Scheme'}"
    >
      <i class="bi ${isSaved ? 'bi-bookmark-fill' : 'bi-bookmark'} fs-6"></i>
    </button>
  `;

  // --------------------------------------------------------------------------
  // 3. Scheme Name, Ministry, & Tags
  // --------------------------------------------------------------------------
  const officialName = scheme.official_name || 'Government Scheme';
  const ministry = scheme.ministry_department || 'Government of India';
  const shortCodeBadge = scheme.short_code ? `
    <span class="badge bg-secondary-subtle text-secondary small ms-1">${escapeHTML(scheme.short_code)}</span>
  ` : '';

  // --------------------------------------------------------------------------
  // 4. Potential Support Box
  // --------------------------------------------------------------------------
  const benefitsSummary = scheme.benefits_summary || scheme.description || 'Comprehensive financial and technical assistance for micro-enterprises.';
  
  // Financial Highlights (if available)
  let financialTags = '';
  if (scheme.subsidy_percentage) {
    financialTags += `<span class="badge bg-success-subtle text-success border border-success-subtle me-1.5"><i class="bi bi-tag-fill me-1"></i>${escapeHTML(scheme.subsidy_percentage)}</span>`;
  }
  if (scheme.max_loan_amount) {
    financialTags += `<span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1.5"><i class="bi bi-cash-stack me-1"></i>Max: ${escapeHTML(scheme.max_loan_amount)}</span>`;
  }
  if (scheme.interest_subvention) {
    financialTags += `<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle"><i class="bi bi-percent me-1"></i>${escapeHTML(scheme.interest_subvention)}</span>`;
  }

  // --------------------------------------------------------------------------
  // 5. Why You Match Section (Personalized compatibility)
  // --------------------------------------------------------------------------
  let whyMatchHtml = '';
  if (matchReasons.length > 0) {
    const reasonsList = matchReasons.map(reason => `
      <div class="scheme-match-reason">
        <i class="bi bi-check-circle-fill text-success fs-6 flex-shrink-0 mt-0.5"></i>
        <span>${escapeHTML(reason)}</span>
      </div>
    `).join('');

    const potentialNoteHtml = !isHighMatch ? `
      <div class="scheme-match-warning">
        <i class="bi bi-exclamation-triangle-fill text-warning flex-shrink-0 mt-0.5"></i>
        <span>${escapeHTML(translate('potentialMatchNote', safeLang))}</span>
      </div>
    ` : '';

    whyMatchHtml = `
      <div class="scheme-match-section">
        <div class="scheme-match-heading">${escapeHTML(translate('whyYouMatch', safeLang))}</div>
        <div class="space-y-1">${reasonsList}</div>
        ${potentialNoteHtml}
      </div>
    `;
  } else {
    // If rendered without match reasons (e.g. in Explore Directory), show eligibility tags
    const eligibleBadges = [];
    if (scheme.eligible_genders?.includes('Female')) eligibleBadges.push('👩 Women');
    if (scheme.eligible_categories?.includes('SC')) eligibleBadges.push('SC');
    if (scheme.eligible_categories?.includes('ST')) eligibleBadges.push('ST');
    if (scheme.disability_specific) eligibleBadges.push('♿ Divyangjan');
    if (scheme.support_types && scheme.support_types.length > 0) {
      scheme.support_types.slice(0, 2).forEach(st => eligibleBadges.push(st));
    }

    if (eligibleBadges.length > 0) {
      whyMatchHtml = `
        <div class="scheme-match-section">
          <div class="scheme-match-heading">Target Beneficiaries & Support</div>
          <div class="d-flex flex-wrap gap-1 mt-1">
            ${eligibleBadges.map(b => `<span class="badge bg-light text-secondary border text-xs">${escapeHTML(b)}</span>`).join('')}
          </div>
        </div>
      `;
    }
  }

  // --------------------------------------------------------------------------
  // 6. Score Breakdown Mini Bar (Pillars)
  // --------------------------------------------------------------------------
  let scoreBreakdownHtml = '';
  if (scoreBreakdown) {
    scoreBreakdownHtml = `
      <div class="scheme-breakdown-bar">
        <div class="scheme-breakdown-item">
          <p class="scheme-breakdown-val">${scoreBreakdown.profileScore || 0}/40</p>
          <p class="scheme-breakdown-lbl">Profile</p>
        </div>
        <div class="scheme-breakdown-item">
          <p class="scheme-breakdown-val">${scoreBreakdown.businessScore || 0}/30</p>
          <p class="scheme-breakdown-lbl">Business</p>
        </div>
        <div class="scheme-breakdown-item">
          <p class="scheme-breakdown-val">${scoreBreakdown.locationScore || 0}/15</p>
          <p class="scheme-breakdown-lbl">Location</p>
        </div>
        <div class="scheme-breakdown-item">
          <p class="scheme-breakdown-val">${scoreBreakdown.supportScore || 0}/15</p>
          <p class="scheme-breakdown-lbl">Need</p>
        </div>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 7. Footer: Verification & Action Button
  // --------------------------------------------------------------------------
  const lastVerified = scheme.last_verified || '2025';
  const viewSchemeLabel = translate('viewScheme', safeLang) || 'VIEW SCHEME DETAILS';

  return `
    <div 
      id="scheme-card-${escapeHTML(schemeId)}" 
      class="scheme-card h-100 scheme-card-item"
      data-scheme-id="${escapeHTML(schemeId)}"
    >
      <div>
        <!-- Top Badges & Score Header -->
        <div class="scheme-card-header">
          <div class="d-flex align-items-center gap-2 flex-wrap">
            ${scoreBadgeHtml}
            ${growthStageHtml}
          </div>
          ${bookmarkBtnHtml}
        </div>

        <!-- Scheme Name & Ministry -->
        <div>
          <h3 class="scheme-title">
            ${escapeHTML(officialName)}
            ${shortCodeBadge}
          </h3>
          <p class="scheme-ministry">
            <i class="bi bi-buildings flex-shrink-0 text-slate-500"></i>
            <span class="truncate-1">${escapeHTML(ministry)}</span>
          </p>
        </div>

        <!-- Potential Support Box -->
        <div class="scheme-benefits-box">
          <div class="scheme-benefits-header">
            <i class="bi bi-cash-coin fs-6"></i>
            <span>Potential Support:</span>
          </div>
          <p class="scheme-benefits-text">
            ${escapeHTML(benefitsSummary)}
          </p>
          ${financialTags ? `<div class="d-flex flex-wrap gap-1 mt-2">${financialTags}</div>` : ''}
        </div>

        <!-- Why You Match / Eligibility -->
        ${whyMatchHtml}

        <!-- Transparent Score Breakdown -->
        ${scoreBreakdownHtml}
      </div>

      <!-- Card Action Footer -->
      <div class="scheme-card-footer">
        <div class="scheme-verified-tag">
          <i class="bi bi-shield-check text-success fs-6"></i>
          <span>Verified: ${escapeHTML(lastVerified)}</span>
        </div>

        <div class="d-flex align-items-center gap-1.5">
          <button
            class="btn btn-outline-secondary btn-sm btn-ask-ai-scheme p-1.5 lh-1 rounded-3"
            data-scheme-id="${escapeHTML(schemeId)}"
            type="button"
            title="Ask AI about this scheme"
            aria-label="Ask AI about this scheme"
          >
            <i class="bi bi-robot text-primary"></i>
          </button>
          
          <button
            id="btn-view-${escapeHTML(schemeId)}"
            class="scheme-btn-view btn-view-scheme"
            data-scheme-id="${escapeHTML(schemeId)}"
            type="button"
          >
            <span>${escapeHTML(viewSchemeLabel)}</span>
            <i class="bi bi-arrow-right fs-6"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Creates an interactive DOM Element instance of the Scheme Card
 * with event handlers pre-attached.
 * 
 * @param {Object} schemeOrMatch - Scheme or SchemeMatch object
 * @param {string} [currentLang='en'] - Active language code
 * @param {Object} [handlers={}] - Custom event callbacks: { onViewDetails, onToggleSave, onAskAi }
 * @returns {HTMLElement} The created DOM element
 */
export function createSchemeCardElement(schemeOrMatch, currentLang = 'en', handlers = {}) {
  const tempContainer = document.createElement('div');
  tempContainer.innerHTML = renderSchemeCardHTML(schemeOrMatch, currentLang);
  const cardElement = tempContainer.firstElementChild;

  if (cardElement) {
    bindSchemeCardEvents(cardElement, handlers);
  }

  return cardElement;
}

/**
 * Binds click event handlers for all Scheme Card interactive elements
 * (View details, Bookmark/Save, and Ask AI) within a given container element.
 * 
 * @param {HTMLElement} container - The DOM element containing rendered scheme cards
 * @param {Object} [handlers={}] - Optional custom handlers: { onViewDetails, onToggleSave, onAskAi }
 */
export function bindSchemeCardEvents(container, handlers = {}) {
  if (!container) return;

  // 1. View Details Buttons
  container.querySelectorAll('.btn-view-scheme').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const schemeId = btn.getAttribute('data-scheme-id');
      if (!schemeId) return;

      if (typeof handlers.onViewDetails === 'function') {
        handlers.onViewDetails(schemeId);
      } else {
        // Default behavior: find scheme from AppState and trigger modal
        const match = AppState.matches?.find((m) => m.scheme.id === schemeId);
        const scheme = match?.scheme || AppState.allSchemes?.find((s) => s.id === schemeId);
        if (scheme) {
          import('./schemeDetailModal.js').then((module) => {
            if (module.openSchemeDetailModal) {
              module.openSchemeDetailModal(scheme, match);
            }
          });
        }
      }
    });
  });

  // 2. Bookmark / Save Buttons
  container.querySelectorAll('.btn-bookmark').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const schemeId = btn.getAttribute('data-scheme-id');
      if (!schemeId) return;

      if (typeof handlers.onToggleSave === 'function') {
        handlers.onToggleSave(schemeId);
      } else {
        // Toggle in AppState
        const nowSaved = toggleSaveScheme(schemeId);
        
        // Update this button's visual state
        if (nowSaved) {
          btn.classList.add('saved');
          btn.innerHTML = '<i class="bi bi-bookmark-fill fs-6"></i>';
          btn.setAttribute('title', 'Remove from Saved');
        } else {
          btn.classList.remove('saved');
          btn.innerHTML = '<i class="bi bi-bookmark fs-6"></i>';
          btn.setAttribute('title', 'Save Scheme');
        }
      }
    });
  });

  // 3. Ask AI Explainer Buttons
  container.querySelectorAll('.btn-ask-ai-scheme').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const schemeId = btn.getAttribute('data-scheme-id');
      if (!schemeId) return;

      if (typeof handlers.onAskAi === 'function') {
        handlers.onAskAi(schemeId);
      } else {
        const match = AppState.matches?.find((m) => m.scheme.id === schemeId);
        const scheme = match?.scheme || AppState.allSchemes?.find((s) => s.id === schemeId);
        if (scheme) {
          import('./aiDrawer.js').then((module) => {
            if (module.openAiDrawer) {
              module.openAiDrawer(`Can you explain the key benefits and step-by-step application process for "${scheme.official_name}"?`);
            }
          });
        }
      }
    });
  });
}

/**
 * Escapes unsafe characters for HTML attribute and content injection.
 * @param {string} str 
 * @returns {string}
 */
function escapeHTML(str) {
  if (typeof str !== 'string') return String(str || '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export default {
  renderSchemeCardHTML,
  createSchemeCardElement,
  bindSchemeCardEvents
};
