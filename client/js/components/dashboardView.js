/**
 * ============================================================================
 * UDYAMSATHI DASHBOARD VIEW COMPONENT (Vanilla JavaScript Implementation)
 * ============================================================================
 * 
 * Reusable Vanilla JavaScript module converting `src/components/DashboardView.tsx`.
 * Renders the personalized entrepreneur dashboard including:
 *   1. Top Profile Summary Bar (Demographics, Business Details, Readiness Metric)
 *   2. Navigation Tabs (Top Matches, Growth Journey, Readiness, Checklist, Deadlines, Saved)
 *   3. Filter Chips for Matches (All, High Match >=75%, Loans, Subsidies, Women)
 *   4. Scheme Cards Grid with Match Scores & Breakdown
 *   5. 5-Stage Growth Journey Pathway with Recommended Milestones
 *   6. 5-Dimension Business Readiness Assessment & Actionable Next Steps
 *   7. Aggregated Master Document Checklist with Progress Tracking
 *   8. Scheme Status, Verified Deadlines & Enrollment Cycles
 *   9. Bookmarked / Saved Schemes Directory
 * ============================================================================
 */

import { AppState, toggleSaveScheme, toggleDocCheck, isSchemeSaved } from '../state.js';
import { renderSchemeCardHTML } from './schemeCard.js';
import { openSchemeDetailModal } from './schemeDetailModal.js';
import { openAiDrawer } from './aiDrawer.js';
import { buildGrowthJourney } from '../utils/journeyEngine.js';
import { translate, t } from '../utils/translations.js';

// Local UI state for the dashboard
const dashboardState = {
  activeTab: 'matches', // 'matches' | 'journey' | 'readiness' | 'checklist' | 'deadlines' | 'saved'
  selectedCategoryFilter: 'ALL' // 'ALL' | 'HIGH_MATCH' | 'LOAN' | 'SUBSIDY' | 'WOMEN'
};

/**
 * Renders the full Dashboard view into a given container element.
 * 
 * @param {HTMLElement|string} container - DOM element or selector to render into
 * @param {Object} [options={}] - Custom options (callbacks, overrides)
 */
export function renderDashboardView(container, options = {}) {
  const targetEl = typeof container === 'string' ? document.querySelector(container) : container;
  if (!targetEl) return;

  const profile = options.userProfile || AppState.userProfile;
  if (!profile) {
    targetEl.innerHTML = `
      <div class="card border rounded-4 p-5 text-center bg-white shadow-xs my-4">
        <i class="bi bi-person-lines-fill text-muted fs-1 mb-3"></i>
        <h4 class="fw-bold text-dark mb-2">No Profile Found</h4>
        <p class="text-secondary small mb-4">Please complete the 2-minute questionnaire to discover personalized government scheme matches.</p>
        <div>
          <button class="btn btn-primary px-4 py-2 fw-bold" id="dash-btn-start-questionnaire">
            Start Questionnaire <i class="bi bi-arrow-right ms-1"></i>
          </button>
        </div>
      </div>
    `;
    targetEl.querySelector('#dash-btn-start-questionnaire')?.addEventListener('click', () => {
      if (options.onEditProfile) {
        options.onEditProfile();
      } else {
        window.location.hash = '#questionnaire';
      }
    });
    return;
  }

  const matches = options.matches || AppState.matches || [];
  const readiness = options.readiness || AppState.readiness || { overall: 50, tier: 'Moderate', dimensions: {}, recommendations: [] };
  const currentLang = options.currentLang || AppState.currentLang || 'en';
  const savedSchemeIds = AppState.savedSchemeIds || [];
  const checkedDocs = AppState.checkedDocs || {};

  const onEditProfile = options.onEditProfile || (() => {
    window.location.hash = '#questionnaire';
    window.dispatchEvent(new CustomEvent('navigate', { detail: 'questionnaire' }));
  });

  const onOpenAiAssistant = options.onOpenAiAssistant || (() => openAiDrawer());

  // Aggregate master checklist documents across top 5 matches
  const masterDocs = calculateMasterChecklist(matches, checkedDocs);
  const totalMasterDocs = masterDocs.length;
  const readyMasterDocs = masterDocs.filter(d => d.isReady).length;
  const savedMatchesCount = matches.filter(m => isSchemeSaved(m.scheme?.id || m.id)).length;

  // Render Top-Level Frame
  targetEl.innerHTML = `
    <div class="dashboard-wrapper max-w-7xl mx-auto space-y-6">
      
      <!-- 1. Top Welcome & Profile Summary Bar -->
      <div class="bg-white rounded-3 p-4 p-md-4 border border-slate-200 shadow-xs flex flex-column flex-md-row justify-content-between align-items-md-center gap-4" id="dash-summary-bar">
        <div class="space-y-1">
          <div class="d-flex align-items-center gap-2">
            <span class="badge bg-amber-100 text-amber-900 border border-amber-300 text-uppercase tracking-wider px-2.5 py-1 fw-bold text-xs">
              Personalized Profile
            </span>
            <span class="text-xs text-slate-700 font-semibold">
              ${matches.length} Potential Scheme Matches
            </span>
          </div>

          <h1 class="h4 sm:h3 font-extrabold text-slate-900 tracking-tight mb-0 mt-1">
            ${translate('dashboardTitle', currentLang)}
          </h1>

          <p class="text-xs text-slate-700 font-medium mb-0">
            ${escapeHTML(profile.socialCategory || 'General')} ${profile.gender ? `• ${escapeHTML(profile.gender)}` : ''} • ${escapeHTML(profile.businessSector || 'MSME')} (${escapeHTML(profile.businessStage || 'Starting')}) • ${escapeHTML(profile.district || '')}, ${escapeHTML(profile.state || '')}
          </p>
        </div>

        <!-- Profile Stats & Edit CTA -->
        <div class="d-flex align-items-center gap-3">
          <div class="px-3.5 py-2 rounded-3 bg-slate-50 border border-slate-200 text-center">
            <p class="text-xs font-bold text-uppercase text-slate-700 mb-0">Business Readiness</p>
            <p class="h5 font-black text-amber-700 mb-0">${readiness.overall || 0} / 100</p>
          </div>

          <button
            id="dash-btn-edit-profile"
            class="btn btn-outline-secondary btn-sm px-3.5 py-2 rounded-3 fw-bold d-flex align-items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <i class="bi bi-pencil-square"></i>
            <span>Update Profile</span>
          </button>
        </div>
      </div>

      <!-- 2. Main Dashboard Navigation Tabs (6 Tabs) -->
      <div class="d-flex align-items-center gap-2 overflow-x-auto pb-1 border-bottom border-slate-200" id="dash-nav-tabs">
        <button
          type="button"
          class="dash-tab-btn ${dashboardState.activeTab === 'matches' ? 'active' : ''}"
          data-tab="matches"
        >
          <i class="bi bi-patch-check-fill"></i>
          <span>${translate('tabMatches', currentLang)} (${matches.length})</span>
        </button>

        <button
          type="button"
          class="dash-tab-btn ${dashboardState.activeTab === 'journey' ? 'active' : ''}"
          data-tab="journey"
        >
          <i class="bi bi-signpost-split-fill"></i>
          <span>${translate('tabJourney', currentLang)}</span>
        </button>

        <button
          type="button"
          class="dash-tab-btn ${dashboardState.activeTab === 'readiness' ? 'active' : ''}"
          data-tab="readiness"
        >
          <i class="bi bi-speedometer2"></i>
          <span>${translate('tabReadiness', currentLang)} (${readiness.overall || 0}%)</span>
        </button>

        <button
          type="button"
          class="dash-tab-btn ${dashboardState.activeTab === 'checklist' ? 'active' : ''}"
          data-tab="checklist"
        >
          <i class="bi bi-card-checklist"></i>
          <span>${translate('tabChecklist', currentLang)} (${readyMasterDocs}/${totalMasterDocs})</span>
        </button>

        <button
          type="button"
          class="dash-tab-btn ${dashboardState.activeTab === 'deadlines' ? 'active' : ''}"
          data-tab="deadlines"
        >
          <i class="bi bi-clock-history"></i>
          <span>${translate('tabDeadlines', currentLang)}</span>
        </button>

        <button
          type="button"
          class="dash-tab-btn ${dashboardState.activeTab === 'saved' ? 'active' : ''}"
          data-tab="saved"
        >
          <i class="bi bi-bookmark-fill"></i>
          <span>${translate('tabSaved', currentLang)} (${savedMatchesCount})</span>
        </button>
      </div>

      <!-- 3. Dynamic Tab Content Container -->
      <div id="dash-tab-pane-container" class="pt-2"></div>

    </div>
  `;

  // Bind Header Profile Edit Button
  targetEl.querySelector('#dash-btn-edit-profile')?.addEventListener('click', (e) => {
    e.preventDefault();
    onEditProfile();
  });

  // Bind Tab Click Handlers
  targetEl.querySelectorAll('.dash-tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const tabId = btn.getAttribute('data-tab');
      if (tabId && tabId !== dashboardState.activeTab) {
        dashboardState.activeTab = tabId;
        // Update tabs active class
        targetEl.querySelectorAll('.dash-tab-btn').forEach(b => {
          if (b.getAttribute('data-tab') === tabId) b.classList.add('active');
          else b.classList.remove('active');
        });
        renderActiveTabPane(targetEl, options);
      }
    });
  });

  // Render the initial active tab content
  renderActiveTabPane(targetEl, options);
}

/**
 * Calculates master checklist documents aggregate for top 5 matches
 */
function calculateMasterChecklist(matches, checkedDocs) {
  const list = [];
  const topMatches = (matches || []).slice(0, 5);

  topMatches.forEach(m => {
    const scheme = m.scheme || m;
    const docs = Array.isArray(scheme.documents) ? scheme.documents : [];
    docs.forEach(d => {
      const docKey = `${scheme.id}_${d.id}`;
      const isReady = Boolean(checkedDocs[docKey] || checkedDocs[d.id]);
      list.push({
        docId: d.id,
        schemeId: scheme.id,
        name: d.name || 'Required Certificate',
        purpose: d.purpose || 'Official verification',
        schemeName: scheme.short_code || scheme.official_name,
        isReady
      });
    });
  });

  return list;
}

/**
 * Renders the active tab pane based on `dashboardState.activeTab`
 */
function renderActiveTabPane(rootEl, options) {
  const container = rootEl.querySelector('#dash-tab-pane-container');
  if (!container) return;

  const matches = options.matches || AppState.matches || [];
  const readiness = options.readiness || AppState.readiness || { overall: 50, tier: 'Moderate', dimensions: {}, recommendations: [] };
  const currentLang = options.currentLang || AppState.currentLang || 'en';
  const profile = options.userProfile || AppState.userProfile;

  switch (dashboardState.activeTab) {
    case 'matches':
      renderMatchesTab(container, matches, currentLang, options);
      break;
    case 'journey':
      renderJourneyTab(container, matches, currentLang, options);
      break;
    case 'readiness':
      renderReadinessTab(container, readiness, currentLang);
      break;
    case 'checklist':
      renderChecklistTab(container, matches, rootEl, options);
      break;
    case 'deadlines':
      renderDeadlinesTab(container, matches, currentLang, options);
      break;
    case 'saved':
      renderSavedTab(container, matches, currentLang, options);
      break;
    default:
      renderMatchesTab(container, matches, currentLang, options);
      break;
  }
}

/* ==========================================================================
   TAB 1: TOP MATCHES
   ========================================================================== */
function renderMatchesTab(container, matches, currentLang, options) {
  // Filter matches based on selected category chip
  const filteredMatches = matches.filter(m => {
    const s = m.scheme || m;
    const supportTypes = s.support_types || [];
    const eligibleGenders = s.eligible_genders || [];

    if (dashboardState.selectedCategoryFilter === 'ALL') return true;
    if (dashboardState.selectedCategoryFilter === 'HIGH_MATCH') return m.matchConfidence === 'MATCH' || m.matchScore >= 75;
    if (dashboardState.selectedCategoryFilter === 'LOAN') return supportTypes.includes('LOANS_CREDIT') || supportTypes.includes('FUNDING');
    if (dashboardState.selectedCategoryFilter === 'SUBSIDY') return supportTypes.includes('SUBSIDIES');
    if (dashboardState.selectedCategoryFilter === 'WOMEN') return eligibleGenders.includes('Female');
    return true;
  });

  const filterChips = [
    { id: 'ALL', label: 'All Matches' },
    { id: 'HIGH_MATCH', label: '🟢 High Matches (≥75%)' },
    { id: 'LOAN', label: 'Loans & Capital' },
    { id: 'SUBSIDY', label: 'Subsidies' },
    { id: 'WOMEN', label: 'Women Focused' }
  ];

  const chipsHtml = filterChips.map(f => `
    <button
      type="button"
      class="dash-filter-chip ${dashboardState.selectedCategoryFilter === f.id ? 'active' : ''}"
      data-filter="${f.id}"
    >
      ${f.label}
    </button>
  `).join('');

  container.innerHTML = `
    <div class="space-y-4 animate-fadeIn">
      
      <!-- Filter Chips Bar -->
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-1">
        <div class="d-flex flex-wrap align-items-center gap-1.5">
          <span class="text-xs font-bold text-slate-700 d-flex align-items-center gap-1">
            <i class="bi bi-funnel"></i>
            Filter:
          </span>
          ${chipsHtml}
        </div>

        <p class="text-xs text-slate-700 font-medium mb-0">
          Showing ${filteredMatches.length} schemes
        </p>
      </div>

      <!-- Scheme Cards Grid -->
      <div class="row g-4" id="dash-scheme-cards-row">
        ${filteredMatches.length > 0 ? filteredMatches.map(m => `
          <div class="col-12 col-md-6 col-lg-4 d-flex">
            ${renderSchemeCardHTML(m, currentLang)}
          </div>
        `).join('') : `
          <div class="col-12 text-center py-5">
            <div class="bg-white p-5 rounded-4 border border-slate-200 shadow-2xs max-w-md mx-auto">
              <i class="bi bi-search fs-1 text-muted"></i>
              <h5 class="fw-bold text-dark mt-3 mb-1">No matching schemes in this filter</h5>
              <p class="text-secondary small mb-3">Try switching to "All Matches" to see all eligible central support programs.</p>
              <button class="btn btn-outline-primary btn-sm fw-bold px-3 py-1.5" id="btn-reset-match-filter">
                Reset Filter
              </button>
            </div>
          </div>
        `}
      </div>

    </div>
  `;

  // Bind Filter Chip Clicks
  container.querySelectorAll('.dash-filter-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const fId = btn.getAttribute('data-filter');
      dashboardState.selectedCategoryFilter = fId;
      renderMatchesTab(container, matches, currentLang, options);
    });
  });

  // Bind Reset Filter Button
  container.querySelector('#btn-reset-match-filter')?.addEventListener('click', () => {
    dashboardState.selectedCategoryFilter = 'ALL';
    renderMatchesTab(container, matches, currentLang, options);
  });

  // Bind Scheme Card Action Handlers
  bindSchemeCardEvents(container, matches);
}

/* ==========================================================================
   TAB 2: GROWTH JOURNEY
   ========================================================================== */
function renderJourneyTab(container, matches, currentLang, options) {
  const journeyStages = buildGrowthJourney(matches);

  container.innerHTML = `
    <div class="space-y-6 animate-fadeIn">
      
      <!-- Growth Pathway Header Banner -->
      <div class="bg-amber-50 border border-amber-200 rounded-3 p-4">
        <h2 class="h6 font-bold text-amber-950 mb-1">
          Your Entrepreneurship Growth Pathway
        </h2>
        <p class="text-xs text-amber-900 mb-0 font-medium">
          Government schemes structured chronologically across 5 business development milestones.
        </p>
      </div>

      <!-- 5 Stage Containers -->
      <div class="space-y-4">
        ${journeyStages.map(stg => `
          <div class="bg-white rounded-3 p-4 p-md-5 border border-slate-200 shadow-xs space-y-4">
            <div class="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 border-bottom border-slate-100 pb-3">
              <div>
                <h3 class="h6 font-black text-slate-900 tracking-tight d-flex align-items-center gap-2 mb-0">
                  <span class="d-inline-block rounded-circle bg-amber-600" style="width: 10px; height: 10px;"></span>
                  ${escapeHTML(stg.title)}
                </h3>
                <p class="text-xs text-slate-600 font-medium mb-0 mt-0.5">${escapeHTML(stg.subtitle)}</p>
              </div>

              <span class="badge bg-slate-100 text-slate-700 px-2.5 py-1.5 rounded-2 font-bold text-xs align-self-start align-self-sm-center">
                ${stg.schemes.length} Matched Schemes in this Phase
              </span>
            </div>

            <!-- Key Milestones in this stage -->
            <div class="bg-slate-50 p-3.5 rounded-3 border border-slate-200">
              <p class="text-xs font-bold text-uppercase tracking-wider text-slate-700 mb-2">
                Recommended Stage Milestones
              </p>
              <div class="row g-2 text-xs text-slate-700 font-medium">
                ${stg.milestones.map(m => `
                  <div class="col-12 col-sm-4 d-flex align-items-start gap-1.5">
                    <i class="bi bi-check-circle-fill text-success shrink-0 mt-0.5"></i>
                    <span>${escapeHTML(m)}</span>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- Schemes in this stage -->
            <div class="row g-3 pt-1">
              ${stg.schemes.length > 0 ? stg.schemes.map(m => {
                const s = m.scheme || m;
                return `
                  <div class="col-12 col-md-6 col-lg-4">
                    <div 
                      class="journey-scheme-card p-3.5 rounded-3 border border-slate-200 bg-white hover:border-amber-400 transition-all cursor-pointer d-flex flex-column justify-content-between h-100 shadow-2xs"
                      data-scheme-id="${s.id}"
                    >
                      <div>
                        <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                          <span class="badge bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-bold text-xs">
                            ${m.matchScore || 80}% Match
                          </span>
                          <span class="text-xs text-slate-700 font-semibold truncate">
                            ${escapeHTML(s.short_code || '')}
                          </span>
                        </div>
                        <h4 class="text-xs font-bold text-slate-900 line-clamp-2 mb-1">
                          ${escapeHTML(s.official_name || '')}
                        </h4>
                        <p class="text-xs text-slate-600 line-clamp-2 font-medium mb-0">
                          ${escapeHTML(s.benefits_summary || '')}
                        </p>
                      </div>
                      <p class="text-xs font-bold text-amber-700 mt-3 d-flex align-items-center gap-1 mb-0">
                        <span>View Scheme</span>
                        <i class="bi bi-chevron-right text-xs"></i>
                      </p>
                    </div>
                  </div>
                `;
              }).join('') : `
                <div class="col-12 text-muted small py-2">
                  No direct scheme required at this stage. Proceed with foundational milestones.
                </div>
              `}
            </div>
          </div>
        `).join('')}
      </div>

    </div>
  `;

  // Bind Journey Scheme Card Clicks
  container.querySelectorAll('.journey-scheme-card').forEach(card => {
    card.addEventListener('click', () => {
      const schemeId = card.getAttribute('data-scheme-id');
      const match = matches.find(m => (m.scheme?.id || m.id) === schemeId);
      const scheme = match?.scheme || AppState.allSchemes.find(s => s.id === schemeId);
      if (scheme) openSchemeDetailModal(scheme, match);
    });
  });
}

/* ==========================================================================
   TAB 3: BUSINESS READINESS ASSESSMENT
   ========================================================================== */
function renderReadinessTab(container, readiness, currentLang) {
  const dims = readiness.dimensions || {};
  const dimEntries = Object.entries(dims);

  container.innerHTML = `
    <div class="space-y-6 animate-fadeIn">
      
      <!-- Diagnostic Hero Banner -->
      <div class="bg-white rounded-3 p-4 p-md-5 border border-slate-200 shadow-xs d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4">
        <div class="space-y-2 max-w-xl">
          <span class="badge bg-amber-100 text-amber-900 text-xs font-bold rounded-pill px-3 py-1">
            UdyamSathi Diagnostic
          </span>
          <h2 class="h4 sm:h3 font-black text-slate-900 tracking-tight mb-1">
            ${translate('readinessTitle', currentLang)}
          </h2>
          <p class="text-xs text-slate-700 leading-relaxed font-medium mb-0">
            ${translate('readinessDisclaimer', currentLang)} This assessment highlights key areas where formalising or adopting digital tools can help you unlock higher bank limits and central capital subsidies.
          </p>
        </div>

        <!-- Overall Score Ring / Gauge Badge -->
        <div class="p-4 rounded-3 text-white text-center shrink-0 shadow-md readiness-hero-badge" style="min-width: 170px;">
          <p class="text-xs font-bold text-uppercase tracking-wider text-amber-100 mb-1">Overall Readiness</p>
          <p class="display-6 font-black my-1">${readiness.overall || 0}<span class="fs-5 font-bold text-amber-200">/100</span></p>
          <p class="text-xs font-semibold text-amber-100 mb-0">${escapeHTML(readiness.tier || 'Strong Foundation')}</p>
        </div>
      </div>

      <!-- 5 Readiness Dimensions Grid -->
      <div class="row g-3">
        ${dimEntries.map(([key, dim]) => {
          const score = dim.score || 0;
          const max = dim.max || 20;
          const pct = Math.min(100, Math.round((score / Math.max(1, max)) * 100));

          return `
            <div class="col-12 col-md-6">
              <div class="bg-white p-4 rounded-3 border border-slate-200 shadow-2xs space-y-3 h-100">
                <div class="d-flex align-items-center justify-content-between">
                  <h3 class="text-xs font-bold text-slate-900 text-uppercase tracking-wide mb-0">
                    ${escapeHTML(dim.label || key)}
                  </h3>
                  <span class="text-xs font-extrabold text-amber-700">
                    ${score} / ${max}
                  </span>
                </div>

                <!-- Dimension Progress Bar -->
                <div class="w-100 bg-slate-100 rounded-pill overflow-hidden" style="height: 8px;">
                  <div 
                    class="bg-amber-600 rounded-pill"
                    style="height: 8px; width: ${pct}%;"
                  ></div>
                </div>

                <p class="text-xs text-slate-700 font-medium mb-0">
                  💡 ${escapeHTML(dim.tip || '')}
                </p>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Actionable Improvement Recommendations -->
      <div class="bg-white p-4 p-md-5 rounded-3 border border-slate-200 shadow-xs space-y-3">
        <h3 class="text-xs font-bold text-slate-900 text-uppercase tracking-wider mb-2">
          Recommended Next Actions to Boost Scheme Eligibility
        </h3>
        <div class="space-y-2">
          ${(readiness.recommendations && readiness.recommendations.length > 0) ? readiness.recommendations.map(rec => `
            <div class="p-3 bg-slate-50 border border-slate-200 rounded-3 d-flex align-items-start gap-2.5 text-xs text-slate-800 font-medium">
              <i class="bi bi-check-circle-fill text-success shrink-0 mt-0.5"></i>
              <span class="leading-relaxed">${escapeHTML(rec)}</span>
            </div>
          `).join('') : `
            <p class="text-xs text-slate-600 mb-0">You have completed all primary foundational readiness milestones.</p>
          `}
        </div>
      </div>

    </div>
  `;
}

/* ==========================================================================
   TAB 4: MASTER DOCUMENT CHECKLIST
   ========================================================================== */
function renderChecklistTab(container, matches, rootEl, options) {
  const checkedDocs = AppState.checkedDocs || {};
  const allRequiredDocs = calculateMasterChecklist(matches, checkedDocs);
  const totalMasterDocs = allRequiredDocs.length;
  const readyMasterDocs = allRequiredDocs.filter(d => d.isReady).length;
  const completionPct = totalMasterDocs > 0 ? Math.round((readyMasterDocs / totalMasterDocs) * 100) : 0;

  container.innerHTML = `
    <div class="space-y-6 animate-fadeIn">
      
      <!-- Checklist Summary Card -->
      <div class="bg-white p-4 p-md-5 rounded-3 border border-slate-200 shadow-xs d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-4">
        <div>
          <h2 class="h5 font-bold text-slate-900 mb-1">
            Master Document Checklist
          </h2>
          <p class="text-xs text-slate-600 font-medium mb-0">
            Aggregated document requirements across your top 5 matched schemes. Check off items you already possess.
          </p>
        </div>
        <div class="px-4 py-2 rounded-3 bg-amber-50 border border-amber-200 text-center shrink-0">
          <p class="text-xs font-bold text-amber-900 mb-0">${readyMasterDocs} of ${totalMasterDocs} Prepared</p>
          <p class="text-xs text-amber-700 font-semibold mb-0">${completionPct}% Complete</p>
        </div>
      </div>

      <!-- Checklist Items Grid -->
      <div class="row g-3" id="checklist-items-grid">
        ${allRequiredDocs.length > 0 ? allRequiredDocs.map((item, idx) => `
          <div class="col-12 col-md-6">
            <div
              class="checklist-doc-card p-3.5 rounded-3 border transition-all cursor-pointer d-flex align-items-start gap-3 h-100 ${
                item.isReady 
                  ? 'bg-emerald-50 border-emerald-300' 
                  : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
              }"
              data-scheme-id="${item.schemeId}"
              data-doc-id="${item.docId}"
            >
              <div class="custom-check-box shrink-0 mt-0.5 rounded border d-flex align-items-center justify-content-center ${
                item.isReady ? 'bg-success border-success text-white' : 'border-slate-300 bg-white'
              }" style="width: 18px; height: 18px;">
                ${item.isReady ? '<i class="bi bi-check text-white fw-bold" style="font-size: 14px;"></i>' : ''}
              </div>

              <div class="min-w-0 flex-1">
                <div class="d-flex align-items-center justify-content-between gap-2">
                  <span class="text-xs font-bold ${item.isReady ? 'text-emerald-950 text-decoration-line-through' : 'text-slate-900'}">
                    ${escapeHTML(item.name)}
                  </span>
                  <span class="badge bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold text-xs">
                    ${escapeHTML(item.schemeName)}
                  </span>
                </div>
                <p class="text-xs text-slate-600 mt-1 mb-0 font-medium">
                  ${escapeHTML(item.purpose)}
                </p>
              </div>
            </div>
          </div>
        `).join('') : `
          <div class="col-12 text-center py-4 text-muted small">
            No document requirements specified in current matched schemes.
          </div>
        `}
      </div>

    </div>
  `;

  // Bind Checklist Item Click Handlers
  container.querySelectorAll('.checklist-doc-card').forEach(card => {
    card.addEventListener('click', () => {
      const schemeId = card.getAttribute('data-scheme-id');
      const docId = card.getAttribute('data-doc-id');
      const docKey = `${schemeId}_${docId}`;

      // Toggle both docId and composite key for robust synchronization
      toggleDocCheck(docKey);
      toggleDocCheck(docId);

      // Re-render checklist tab and update tab header count
      renderChecklistTab(container, matches, rootEl, options);

      // Update Nav Tab Badge
      const updatedDocs = calculateMasterChecklist(matches, AppState.checkedDocs);
      const readyCount = updatedDocs.filter(d => d.isReady).length;
      const tabChecklistBtn = rootEl.querySelector('.dash-tab-btn[data-tab="checklist"] span');
      if (tabChecklistBtn) {
        tabChecklistBtn.textContent = `${translate('tabChecklist', AppState.currentLang)} (${readyCount}/${updatedDocs.length})`;
      }
    });
  });
}

/* ==========================================================================
   TAB 5: DEADLINES & ALERTS
   ========================================================================== */
function renderDeadlinesTab(container, matches, currentLang, options) {
  container.innerHTML = `
    <div class="space-y-6 animate-fadeIn">
      
      <div class="bg-white p-4 p-md-5 rounded-3 border border-slate-200 shadow-xs space-y-4">
        <div>
          <h2 class="h5 font-bold text-slate-900 mb-1">
            Scheme Status & Application Windows
          </h2>
          <p class="text-xs text-slate-600 font-medium mb-0">
            Verified enrollment cycles and deadline notifications for matched schemes.
          </p>
        </div>

        <div class="space-y-3">
          ${matches.map(m => {
            const s = m.scheme || m;
            return `
              <div class="p-3.5 rounded-3 bg-slate-50 border border-slate-200 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
                <div class="space-y-1">
                  <div class="d-flex align-items-center gap-2">
                    <span class="text-xs font-bold text-slate-900">${escapeHTML(s.official_name || '')}</span>
                    <span class="badge bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold text-xs">
                      Active
                    </span>
                  </div>
                  <p class="text-xs text-slate-600 mb-0 font-medium">
                    <strong>Application Window:</strong> ${escapeHTML(s.deadline_text || 'Open Year-Round on Official Portal')}
                  </p>
                </div>

                <div class="d-flex align-items-center gap-2">
                  <span class="text-xs text-slate-600 font-medium">Verified: ${escapeHTML(s.last_verified || '2026')}</span>
                  <button
                    class="btn btn-dark btn-sm px-3 py-1.5 fw-bold btn-view-deadline-scheme"
                    data-scheme-id="${s.id}"
                  >
                    View
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

    </div>
  `;

  container.querySelectorAll('.btn-view-deadline-scheme').forEach(btn => {
    btn.addEventListener('click', () => {
      const schemeId = btn.getAttribute('data-scheme-id');
      const match = matches.find(m => (m.scheme?.id || m.id) === schemeId);
      const scheme = match?.scheme || AppState.allSchemes.find(s => s.id === schemeId);
      if (scheme) openSchemeDetailModal(scheme, match);
    });
  });
}

/* ==========================================================================
   TAB 6: SAVED SCHEMES
   ========================================================================== */
function renderSavedTab(container, matches, currentLang, options) {
  const savedMatches = matches.filter(m => isSchemeSaved(m.scheme?.id || m.id));

  container.innerHTML = `
    <div class="space-y-6 animate-fadeIn">
      
      <div class="d-flex align-items-center justify-content-between">
        <h2 class="h5 font-bold text-slate-900 mb-0">
          Your Saved Schemes (${savedMatches.length})
        </h2>
      </div>

      ${savedMatches.length === 0 ? `
        <div class="bg-white p-5 rounded-4 border border-slate-200 text-center space-y-3 shadow-2xs max-w-lg mx-auto">
          <i class="bi bi-bookmark text-slate-300 fs-1"></i>
          <h5 class="fw-bold text-slate-800 mb-1">No saved schemes yet</h5>
          <p class="text-xs text-slate-600 max-w-sm mx-auto mb-3">
            Click the bookmark icon on any scheme card in your dashboard to save it for quick reference and checklist tracking.
          </p>
          <button class="btn btn-outline-primary btn-sm fw-bold px-3 py-1.5" id="btn-goto-matches-tab">
            Browse Top Matches
          </button>
        </div>
      ` : `
        <div class="row g-4">
          ${savedMatches.map(m => `
            <div class="col-12 col-md-6 col-lg-4 d-flex">
              ${renderSchemeCardHTML(m, currentLang)}
            </div>
          `).join('')}
        </div>
      `}

    </div>
  `;

  container.querySelector('#btn-goto-matches-tab')?.addEventListener('click', () => {
    dashboardState.activeTab = 'matches';
    const rootEl = container.closest('.dashboard-wrapper')?.parentElement || document;
    rootEl.querySelectorAll('.dash-tab-btn').forEach(b => {
      if (b.getAttribute('data-tab') === 'matches') b.classList.add('active');
      else b.classList.remove('active');
    });
    renderMatchesTab(container, matches, currentLang, options);
  });

  bindSchemeCardEvents(container, matches, () => {
    renderSavedTab(container, matches, currentLang, options);
  });
}

/* ==========================================================================
   HELPER: BIND SCHEME CARD INTERACTION HANDLERS
   ========================================================================== */
function bindSchemeCardEvents(container, matches, onBookmarkChange) {
  // 1. View Full Details Modal
  container.querySelectorAll('.btn-view-scheme').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const schemeId = btn.getAttribute('data-scheme-id');
      const match = matches.find(m => (m.scheme?.id || m.id) === schemeId);
      const scheme = match?.scheme || AppState.allSchemes.find(s => s.id === schemeId);
      if (scheme) {
        openSchemeDetailModal(scheme, match);
      }
    });
  });

  // 2. Save / Bookmark Toggle
  container.querySelectorAll('.btn-bookmark').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const schemeId = btn.getAttribute('data-scheme-id');
      if (schemeId) {
        toggleSaveScheme(schemeId);
        if (onBookmarkChange) {
          onBookmarkChange();
        } else {
          // Re-render matches
          const currentLang = AppState.currentLang || 'en';
          renderMatchesTab(container, matches, currentLang, {});
        }
      }
    });
  });

  // 3. Ask AI Counseling Launcher
  container.querySelectorAll('.btn-ask-ai-scheme').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const schemeId = btn.getAttribute('data-scheme-id');
      const scheme = AppState.allSchemes.find(s => s.id === schemeId);
      if (scheme) {
        openAiDrawer(`Can you explain how my business profile qualifies for "${scheme.official_name}" and what are the exact steps to apply?`);
      }
    });
  });
}

function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
