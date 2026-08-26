/**
 * ============================================================================
 * UDYAMSATHI REUSABLE SCHEME DETAIL MODAL
 * ============================================================================
 * 
 * Vanilla JavaScript / Bootstrap 5 Modal implementation converted from
 * React's SchemeDetailModal.tsx.
 * 
 * Features:
 * - Single dynamic reusable modal receiving any scheme object
 * - Rich Navy/Slate header with relevance match percentage, growth stage, deadline status
 * - Bookmark / Save toggle with instant UI sync & local storage persistence
 * - Interactive multi-tab interface:
 *     1. Overview & Benefits (description, 3-metric financial summary, benefits list, target beneficiaries, AI Explainer)
 *     2. Why We Recommended This (compatibility table comparing entrepreneur profile to statutory criteria, transparent score weights)
 *     3. Document Checklist ("Get Application Ready", live ready counter badge, interactive checkboxes)
 *     4. Application Roadmap (numbered sequential step timeline with application channels)
 * - Source verification badge & "Ask AI About This" drawer launcher
 * - Responsive layout, accessibility, and standard keyboard/backdrop dismissal
 * ============================================================================
 */

import { AppState, toggleSaveScheme, isSchemeSaved, toggleDocCheck } from '../state.js';
import { calculateSchemeMatches } from '../utils/matchingEngine.js';
import { TRANSLATIONS } from '../utils/translations.js';
import { openAiDrawer } from './aiDrawer.js';

let bsModalInstance = null;
let currentActiveTab = 'overview';
let cachedAiExplanations = {};

/**
 * Initializes the Bootstrap Modal instance.
 */
export function initSchemeDetailModal() {
  const modalEl = document.getElementById('schemeDetailModal');
  if (modalEl && window.bootstrap) {
    bsModalInstance = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl, {
      backdrop: true,
      keyboard: true
    });
  }
}

/**
 * Opens the scheme detail modal for the specified scheme.
 * @param {Object} scheme - Scheme data object
 * @param {Object} [matchData] - Optional Match object with comparisonMatrix & scoreBreakdown
 */
export function openSchemeDetailModal(scheme, matchData = null) {
  if (!scheme) return;

  const modalEl = document.getElementById('schemeDetailModal');
  const modalContent = document.getElementById('schemeDetailModalContent');
  if (!modalEl || !modalContent) return;

  AppState.activeModalScheme = scheme;

  // If no matchData provided but user profile is present, compute on the fly
  let computedMatch = matchData;
  if (!computedMatch && AppState.userProfile) {
    const results = calculateSchemeMatches(AppState.userProfile, [scheme]);
    if (results && results.length > 0) {
      computedMatch = results[0];
    }
  }

  // Reset tab to overview on open
  currentActiveTab = 'overview';

  // Render the modal
  renderModalContent(modalContent, scheme, computedMatch);

  // Initialize or show modal instance
  if (!bsModalInstance && window.bootstrap) {
    bsModalInstance = new bootstrap.Modal(modalEl, {
      backdrop: true,
      keyboard: true
    });
  }
  if (bsModalInstance) {
    bsModalInstance.show();
  }
}

/**
 * Renders the entire inner structure of the modal.
 */
function renderModalContent(container, scheme, matchData) {
  const currentLang = AppState.currentLang || 'en';
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const isSaved = isSchemeSaved(scheme.id);

  // Document counts
  const docs = scheme.documents || [];
  const checkedDocs = AppState.checkedDocs || {};
  const readyCount = docs.filter(d => checkedDocs[d.id]).length;
  const totalCount = docs.length;

  const matchScore = matchData?.matchScore ?? null;
  const matchConfidence = matchData?.matchConfidence ?? (matchScore >= 80 ? 'MATCH' : 'POTENTIAL');

  container.innerHTML = `
    <!-- 1. MODAL HEADER -->
    <div class="modal-scheme-header p-4 p-sm-5 d-flex justify-content-between align-items-start gap-3">
      <div class="space-y-2">
        <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
          ${matchScore !== null ? `
            <span class="badge ${matchConfidence === 'MATCH' ? 'bg-success-subtle text-success border border-success-subtle' : 'bg-warning-subtle text-warning border border-warning-subtle'} px-2.5 py-1 fw-bold d-inline-flex align-items-center gap-1.5" style="font-size: 0.75rem;">
              <span class="d-inline-block rounded-circle bg-success" style="width: 8px; height: 8px;"></span>
              ${matchScore}% RELEVANCE MATCH
            </span>
          ` : `
            <span class="badge bg-primary-subtle text-primary border border-primary-subtle px-2.5 py-1 fw-bold" style="font-size: 0.75rem;">
              <i class="bi bi-patch-check-fill me-1"></i>VERIFIED SCHEME
            </span>
          `}

          <span class="badge bg-dark text-light border border-secondary px-2.5 py-1" style="font-size: 0.75rem;">
            GROWTH STAGE: ${scheme.growth_stage || 'ALL STAGES'}
          </span>

          <span class="badge bg-dark text-light border border-secondary px-2.5 py-1 d-inline-flex align-items-center gap-1" style="font-size: 0.75rem;">
            <i class="bi bi-clock text-warning"></i>
            ${scheme.deadline_text || 'Open Enrollment'}
          </span>
        </div>

        <h3 class="fw-bold text-white mb-1 leading-tight fs-4 fs-sm-3" id="modalSchemeName">
          ${scheme.official_name}
        </h3>

        <p class="text-slate-300 text-white-50 small mb-0 d-flex align-items-center gap-1.5 font-medium">
          <i class="bi bi-building text-warning"></i>
          <span>${scheme.ministry_department || 'Government of India'}</span>
        </p>
      </div>

      <!-- Header Action Buttons -->
      <div class="d-flex align-items-center gap-2 shrink-0">
        <button
          type="button"
          id="modal-bookmark-btn"
          class="btn p-2 rounded-3 border ${isSaved ? 'btn-warning text-dark border-warning' : 'btn-dark text-light border-secondary'}"
          title="${isSaved ? 'Remove from Saved' : 'Save Scheme'}"
          aria-label="${isSaved ? 'Remove from Saved' : 'Save Scheme'}"
        >
          <i class="bi ${isSaved ? 'bi-bookmark-fill text-dark' : 'bi-bookmark'} fs-5"></i>
        </button>

        <button
          type="button"
          class="btn btn-dark text-light border-secondary p-2 rounded-3"
          data-bs-dismiss="modal"
          aria-label="Close modal"
        >
          <i class="bi bi-x-lg fs-5"></i>
        </button>
      </div>
    </div>

    <!-- 2. MODAL TABS BAR -->
    <div class="modal-nav-bar px-3 px-sm-4 py-2 d-flex align-items-center gap-1 gap-sm-2 overflow-x-auto">
      <button type="button" class="modal-nav-btn ${currentActiveTab === 'overview' ? 'active' : ''}" data-tab="overview">
        Overview & Benefits
      </button>

      <button type="button" class="modal-nav-btn d-inline-flex align-items-center gap-1.5 ${currentActiveTab === 'why-match' ? 'active' : ''}" data-tab="why-match">
        <span>Why We Recommended This</span>
        <span class="d-inline-block rounded-circle bg-warning" style="width: 6px; height: 6px;"></span>
      </button>

      <button type="button" class="modal-nav-btn d-inline-flex align-items-center gap-1.5 ${currentActiveTab === 'documents' ? 'active' : ''}" data-tab="documents">
        <span>Document Checklist</span>
        <span class="badge bg-warning-subtle text-warning border px-1.5 py-0.5 rounded-pill fw-bold" id="modal-tab-doc-badge" style="font-size: 0.65rem;">
          ${readyCount}/${totalCount}
        </span>
      </button>

      <button type="button" class="modal-nav-btn ${currentActiveTab === 'roadmap' ? 'active' : ''}" data-tab="roadmap">
        Application Roadmap
      </button>
    </div>

    <!-- 3. MODAL SCROLLABLE BODY -->
    <div class="modal-body p-4 p-sm-5 text-dark" id="modal-tab-pane-container" style="max-height: 60vh; overflow-y: auto;">
      ${renderActiveTabHTML(scheme, matchData, currentActiveTab, t)}
    </div>

    <!-- 4. MODAL ACTION FOOTER -->
    <div class="modal-footer bg-light border-top p-3 p-sm-4 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
      <div class="small text-secondary d-flex align-items-center gap-1.5">
        <i class="bi bi-shield-check text-success fs-5"></i>
        <span><strong>Source:</strong> ${scheme.official_source || 'Government Notification'} (Verified: ${scheme.last_verified || 'Recent'})</span>
      </div>

      <div class="d-flex align-items-center gap-2 w-100 w-sm-auto justify-content-end">
        <button
          type="button"
          id="modal-ask-ai-btn"
          class="btn btn-outline-secondary btn-sm fw-bold d-inline-flex align-items-center gap-1.5 px-3 py-2"
        >
          <i class="bi bi-sparkles text-warning"></i>
          <span>Ask AI About This</span>
        </button>

        <a
          id="modal-apply-btn"
          href="${scheme.official_application_url || '#'}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-primary btn-sm fw-bold d-inline-flex align-items-center gap-1.5 px-3 py-2"
        >
          <span>${t.applyOnOfficial || 'APPLY ON OFFICIAL PORTAL'}</span>
          <i class="bi bi-box-arrow-up-right small"></i>
        </a>
      </div>
    </div>
  `;

  // Attach event listeners
  attachModalEventListeners(container, scheme, matchData, t);
}

/**
 * Generates the HTML for the currently active tab.
 */
function renderActiveTabHTML(scheme, matchData, tabName, t) {
  if (tabName === 'overview') {
    return renderOverviewTabHTML(scheme);
  } else if (tabName === 'why-match') {
    return renderWhyMatchTabHTML(scheme, matchData, t);
  } else if (tabName === 'documents') {
    return renderDocumentsTabHTML(scheme);
  } else if (tabName === 'roadmap') {
    return renderRoadmapTabHTML(scheme);
  }
  return '';
}

/**
 * Tab 1: Overview & Benefits HTML
 */
function renderOverviewTabHTML(scheme) {
  const detailedBenefits = scheme.detailed_benefits && scheme.detailed_benefits.length > 0
    ? scheme.detailed_benefits
    : [scheme.benefits_summary || 'Standard scheme support as notified by nodal ministry.'];

  const beneficiaries = scheme.target_beneficiaries || [];
  const cachedAi = cachedAiExplanations[scheme.id];

  return `
    <div class="space-y-4 animate-fadeIn">
      <!-- Short Description -->
      <div>
        <h6 class="text-xs fw-bold text-uppercase text-secondary tracking-wider mb-2">About the Scheme</h6>
        <p class="small text-secondary leading-relaxed mb-0">${scheme.description || ''}</p>
      </div>

      <!-- Financial Support Breakdown 3-Column Grid -->
      <div class="row g-3">
        ${scheme.max_loan_amount ? `
          <div class="col-sm-4">
            <div class="p-3 rounded-3 bg-amber-50-subtle border border-amber-400-subtle h-100">
              <div class="text-xs fw-bold text-warning-emphasis text-uppercase">Max Funding / Loan Limit</div>
              <div class="fs-5 fw-extrabold text-dark mt-1">${scheme.max_loan_amount}</div>
            </div>
          </div>
        ` : ''}

        ${scheme.subsidy_percentage ? `
          <div class="col-sm-4">
            <div class="p-3 rounded-3 bg-success-subtle border border-success-subtle h-100">
              <div class="text-xs fw-bold text-success text-uppercase">Government Subsidy</div>
              <div class="fs-5 fw-extrabold text-dark mt-1">${scheme.subsidy_percentage}</div>
            </div>
          </div>
        ` : ''}

        ${scheme.interest_subvention ? `
          <div class="col-sm-4">
            <div class="p-3 rounded-3 bg-primary-subtle border border-primary-subtle h-100">
              <div class="text-xs fw-bold text-primary text-uppercase">Interest Concession</div>
              <div class="fs-5 fw-extrabold text-dark mt-1">${scheme.interest_subvention}</div>
            </div>
          </div>
        ` : ''}
      </div>

      <!-- Key Benefits List -->
      <div>
        <h6 class="text-xs fw-bold text-uppercase text-secondary tracking-wider mb-2">Key Benefits & Support Provided</h6>
        <div class="space-y-2">
          ${detailedBenefits.map(benefit => `
            <div class="p-3 rounded-3 bg-light border d-flex align-items-start gap-2.5 small text-dark mb-2">
              <i class="bi bi-check-circle-fill text-success fs-6 mt-0.5 shrink-0"></i>
              <span class="fw-medium">${benefit}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Target Beneficiaries & Scope -->
      <div>
        <h6 class="text-xs fw-bold text-uppercase text-secondary tracking-wider mb-2">Target Beneficiaries & Scope</h6>
        <div class="d-flex flex-wrap gap-2">
          ${beneficiaries.map(b => `
            <span class="badge bg-light text-dark border px-2.5 py-1.5 rounded-2 font-medium small">${b}</span>
          `).join('')}
        </div>
      </div>

      <!-- Jargon-Free AI Explanation Box -->
      <div class="ai-explain-box p-4 rounded-3">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <div class="d-flex align-items-center gap-2 fw-bold text-warning-emphasis small">
            <i class="bi bi-sparkles text-warning"></i>
            <span>Jargon-Free AI Explanation</span>
          </div>
          ${!cachedAi ? `
            <button type="button" id="btn-fetch-ai-explain" class="btn btn-warning btn-sm text-dark fw-bold px-3 py-1">
              Explain In Simple Terms
            </button>
          ` : ''}
        </div>

        <div id="ai-explain-content" class="small text-dark leading-relaxed">
          ${cachedAi ? formatMarkdown(cachedAi) : '<span class="text-secondary">Click "Explain In Simple Terms" to get an easy 3-point breakdown tailored to Indian micro-entrepreneurs.</span>'}
        </div>
      </div>
    </div>
  `;
}

/**
 * Tab 2: Why We Recommended This (Eligibility Comparison Matrix)
 */
function renderWhyMatchTabHTML(scheme, matchData, t) {
  const comparisonMatrix = matchData?.comparisonMatrix || [];
  const scoreBreakdown = matchData?.scoreBreakdown || {
    profileScore: 35,
    businessScore: 25,
    locationScore: 15,
    supportScore: 15
  };
  const user = AppState.userProfile;

  if (!user) {
    return `
      <div class="space-y-4 animate-fadeIn">
        <div class="alert alert-info d-flex align-items-center gap-2.5 mb-3">
          <i class="bi bi-info-circle-fill fs-5 shrink-0"></i>
          <div class="small">
            Complete the <strong>2-minute Questionnaire</strong> to see your side-by-side personalized compatibility breakdown.
          </div>
        </div>

        <div>
          <h6 class="text-xs fw-bold text-uppercase text-secondary tracking-wider mb-2">Statutory Eligibility Criteria</h6>
          <div class="table-responsive border rounded-3">
            <table class="table table-bordered table-striped align-middle small mb-0">
              <thead class="table-light text-uppercase text-xs fw-bold text-secondary">
                <tr>
                  <th class="p-3">Eligibility Parameter</th>
                  <th class="p-3">Scheme Requirement</th>
                </tr>
              </thead>
              <tbody class="divide-y">
                <tr><td class="p-3 fw-semibold text-dark">Social Category</td><td class="p-3 text-secondary">${(scheme.eligible_categories || []).join(', ') || 'All Categories'}</td></tr>
                <tr><td class="p-3 fw-semibold text-dark">Target Gender</td><td class="p-3 text-secondary">${(scheme.eligible_genders || []).join(', ') || 'All Genders'}</td></tr>
                <tr><td class="p-3 fw-semibold text-dark">Applicable Sectors</td><td class="p-3 text-secondary">${(scheme.applicable_sectors || []).join(', ') || 'All Sectors'}</td></tr>
                <tr><td class="p-3 fw-semibold text-dark">Enterprise Types</td><td class="p-3 text-secondary">${(scheme.eligible_enterprise_types || []).join(', ') || 'Micro & Small'}</td></tr>
                <tr><td class="p-3 fw-semibold text-dark">Geographic Scope</td><td class="p-3 text-secondary">${(scheme.applicable_states || []).join(', ') || 'All India'}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="space-y-4 animate-fadeIn">
      <div>
        <h5 class="fw-bold text-dark mb-1">Why We Recommended This Scheme</h5>
        <p class="small text-secondary mb-0">
          Side-by-side comparison between your provided entrepreneur profile and the scheme's statutory eligibility rules.
        </p>
      </div>

      <!-- Comparison Matrix Table -->
      <div class="table-responsive border rounded-3 shadow-2xs">
        <table class="table table-hover align-middle small mb-0">
          <thead class="table-light text-uppercase text-xs fw-bold text-secondary">
            <tr>
              <th class="p-3">Eligibility Parameter</th>
              <th class="p-3">Your Profile</th>
              <th class="p-3">Scheme Requirement</th>
              <th class="p-3 text-end">Match Status</th>
            </tr>
          </thead>
          <tbody>
            ${comparisonMatrix.map(item => `
              <tr>
                <td class="p-3 fw-bold text-dark">${item.field}</td>
                <td class="p-3 text-dark font-medium">${item.userValue}</td>
                <td class="p-3 text-secondary">${item.schemeRequirement}</td>
                <td class="p-3 text-end">
                  ${item.matched ? `
                    <span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 fw-bold text-xs">
                      <i class="bi bi-check-circle-fill me-1"></i>MATCHED
                    </span>
                  ` : `
                    <span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle px-2 py-1 fw-bold text-xs">
                      <i class="bi bi-exclamation-triangle-fill me-1"></i>VERIFY
                    </span>
                  `}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <!-- Relevance Score Contribution Grid -->
      <div class="p-3 rounded-3 bg-light border">
        <h6 class="text-xs fw-bold text-uppercase text-secondary tracking-wider mb-2">Relevance Score Contribution</h6>
        <div class="row g-2 text-center">
          <div class="col-6 col-sm-3">
            <div class="p-2.5 bg-white rounded-2 border">
              <div class="text-xs text-secondary fw-bold text-uppercase">Profile Fit (40%)</div>
              <div class="fs-6 fw-extrabold text-dark mt-0.5">${scoreBreakdown.profileScore || 0} / 40</div>
            </div>
          </div>
          <div class="col-6 col-sm-3">
            <div class="p-2.5 bg-white rounded-2 border">
              <div class="text-xs text-secondary fw-bold text-uppercase">Business Fit (30%)</div>
              <div class="fs-6 fw-extrabold text-dark mt-0.5">${scoreBreakdown.businessScore || 0} / 30</div>
            </div>
          </div>
          <div class="col-6 col-sm-3">
            <div class="p-2.5 bg-white rounded-2 border">
              <div class="text-xs text-secondary fw-bold text-uppercase">Location Fit (15%)</div>
              <div class="fs-6 fw-extrabold text-dark mt-0.5">${scoreBreakdown.locationScore || 0} / 15</div>
            </div>
          </div>
          <div class="col-6 col-sm-3">
            <div class="p-2.5 bg-white rounded-2 border">
              <div class="text-xs text-secondary fw-bold text-uppercase">Support Need (15%)</div>
              <div class="fs-6 fw-extrabold text-dark mt-0.5">${scoreBreakdown.supportScore || 0} / 15</div>
            </div>
          </div>
        </div>
        <p class="text-xs text-secondary mt-2 mb-0 fst-italic">
          ${t.matchDisclaimer || 'UdyamSathi relevance score is indicative and based on statutory notifications.'}
        </p>
      </div>
    </div>
  `;
}

/**
 * Tab 3: Document Checklist ("Get Application Ready")
 */
function renderDocumentsTabHTML(scheme) {
  const docs = scheme.documents || [];
  const checkedDocs = AppState.checkedDocs || {};
  const readyCount = docs.filter(d => checkedDocs[d.id]).length;
  const totalCount = docs.length;

  return `
    <div class="space-y-4 animate-fadeIn">
      <!-- Top Counter Banner -->
      <div class="p-3 rounded-3 bg-amber-50-subtle border border-amber-400-subtle d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
        <div>
          <h5 class="fw-bold text-dark mb-0.5">Get Application Ready</h5>
          <p class="small text-secondary mb-0">
            Check off documents you have prepared. No document uploads are required for your complete privacy.
          </p>
        </div>
        <div class="shrink-0 text-sm-end">
          <span class="fs-5 fw-black text-dark" id="modal-doc-ready-counter">${readyCount} / ${totalCount}</span>
          <span class="badge bg-warning-subtle text-warning border ms-1 fw-bold">READY</span>
        </div>
      </div>

      <!-- Document Cards List -->
      <div class="space-y-2.5">
        ${docs.map(doc => {
          const isChecked = Boolean(checkedDocs[doc.id]);
          return `
            <div
              class="modal-doc-card p-3 p-sm-3.5 mb-2.5 ${isChecked ? 'is-checked' : ''}"
              data-doc-id="${doc.id}"
            >
              <div class="d-flex align-items-start gap-3">
                <input
                  type="checkbox"
                  class="form-check-input mt-1 modal-doc-checkbox"
                  data-doc-id="${doc.id}"
                  id="doc-chk-${doc.id}"
                  ${isChecked ? 'checked' : ''}
                />
                <div class="flex-grow-1 min-w-0">
                  <div class="d-flex flex-wrap align-items-center gap-2">
                    <label class="form-check-label fw-bold text-dark small cursor-pointer ${isChecked ? 'text-decoration-line-through text-success' : ''}" for="doc-chk-${doc.id}">
                      ${doc.name}
                    </label>
                    ${doc.isMandatory ? `
                      <span class="badge bg-danger-subtle text-danger border border-danger-subtle text-xs px-1.5 py-0.5 fw-bold">
                        Mandatory
                      </span>
                    ` : `
                      <span class="badge bg-light text-secondary border text-xs px-1.5 py-0.5 font-medium">
                        Optional
                      </span>
                    `}
                  </div>

                  <p class="small text-secondary mb-1 mt-0.5">
                    <strong>Purpose:</strong> ${doc.purpose || 'Identity and business eligibility verification'}
                  </p>

                  ${doc.issuingAuthority ? `
                    <p class="text-xs text-muted mb-1">
                      <strong>Issuing Authority:</strong> ${doc.issuingAuthority}
                    </p>
                  ` : ''}

                  ${doc.tips ? `
                    <div class="p-2 rounded-2 bg-light border small text-dark mt-1">
                      💡 <strong>Tip:</strong> ${doc.tips}
                    </div>
                  ` : ''}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

/**
 * Tab 4: Application Roadmap
 */
function renderRoadmapTabHTML(scheme) {
  const steps = scheme.application_roadmap || [];

  return `
    <div class="space-y-4 animate-fadeIn">
      <div>
        <h5 class="fw-bold text-dark mb-1">Official Application Roadmap</h5>
        <p class="small text-secondary mb-0">
          Follow these sequential verified steps to apply directly through the authorized government channel.
        </p>
      </div>

      <!-- Sequential Timeline -->
      <div class="mt-4">
        ${steps.map((step, idx) => `
          <div class="modal-roadmap-step">
            <div class="modal-step-badge">
              ${step.stepNumber || idx + 1}
            </div>

            <div class="p-3.5 rounded-3 bg-white border shadow-2xs">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                <h6 class="fw-bold text-dark mb-0 small">${step.title}</h6>
                ${step.channel ? `
                  <span class="badge bg-light text-dark border text-xs px-2 py-1 font-medium">
                    <i class="bi bi-globe me-1"></i>Channel: ${step.channel}
                  </span>
                ` : ''}
              </div>
              <p class="small text-secondary leading-relaxed mb-0">
                ${step.description}
              </p>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

/**
 * Attaches dynamic event listeners for tabs, bookmarking, checklist, AI explainer, and drawer launcher.
 */
function attachModalEventListeners(container, scheme, matchData, t) {
  // 1. Tab Switching Handlers
  container.querySelectorAll('.modal-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.getAttribute('data-tab');
      if (tabName && tabName !== currentActiveTab) {
        currentActiveTab = tabName;
        
        // Update active tab buttons
        container.querySelectorAll('.modal-nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Update content pane
        const paneContainer = document.getElementById('modal-tab-pane-container');
        if (paneContainer) {
          paneContainer.innerHTML = renderActiveTabHTML(scheme, matchData, currentActiveTab, t);
          // Re-attach inner handlers (for checklist & AI explainer inside tabs)
          attachTabInnerEventListeners(container, scheme);
        }
      }
    });
  });

  // 2. Bookmark / Save Toggle Handler
  const bookmarkBtn = document.getElementById('modal-bookmark-btn');
  if (bookmarkBtn) {
    bookmarkBtn.addEventListener('click', () => {
      toggleSaveScheme(scheme.id);
      const isSaved = isSchemeSaved(scheme.id);
      bookmarkBtn.className = `btn p-2 rounded-3 border ${isSaved ? 'btn-warning text-dark border-warning' : 'btn-dark text-light border-secondary'}`;
      bookmarkBtn.innerHTML = `<i class="bi ${isSaved ? 'bi-bookmark-fill text-dark' : 'bi-bookmark'} fs-5"></i>`;
      bookmarkBtn.title = isSaved ? 'Remove from Saved' : 'Save Scheme';
    });
  }

  // 3. Ask AI About This Handler
  const askAiBtn = document.getElementById('modal-ask-ai-btn');
  if (askAiBtn) {
    askAiBtn.addEventListener('click', () => {
      if (bsModalInstance) {
        bsModalInstance.hide();
      }
      const question = `Can you explain how my business can benefit from ${scheme.official_name} (${scheme.short_code || ''}) and what specific documents or eligibility conditions are required?`;
      openAiDrawer(question);
    });
  }

  // 4. Attach inner listeners for initial tab
  attachTabInnerEventListeners(container, scheme);
}

/**
 * Attaches inner event listeners for checkboxes and AI explainer.
 */
function attachTabInnerEventListeners(container, scheme) {
  // Document Checkbox listeners
  container.querySelectorAll('.modal-doc-checkbox').forEach(chk => {
    chk.addEventListener('change', (e) => {
      const docId = chk.getAttribute('data-doc-id');
      if (docId) {
        toggleDocCheck(docId);
        
        // Update row styling
        const card = container.querySelector(`.modal-doc-card[data-doc-id="${docId}"]`);
        if (card) {
          card.classList.toggle('is-checked', chk.checked);
          const label = card.querySelector('label');
          if (label) {
            label.classList.toggle('text-decoration-line-through', chk.checked);
            label.classList.toggle('text-success', chk.checked);
          }
        }

        // Update counters
        const docs = scheme.documents || [];
        const checkedDocs = AppState.checkedDocs || {};
        const readyCount = docs.filter(d => checkedDocs[d.id]).length;
        const totalCount = docs.length;

        const counterEl = document.getElementById('modal-doc-ready-counter');
        if (counterEl) {
          counterEl.textContent = `${readyCount} / ${totalCount}`;
        }

        const tabBadge = document.getElementById('modal-tab-doc-badge');
        if (tabBadge) {
          tabBadge.textContent = `${readyCount}/${totalCount}`;
        }
      }
    });
  });

  // AI Explainer button
  const aiBtn = document.getElementById('btn-fetch-ai-explain');
  const aiContent = document.getElementById('ai-explain-content');
  if (aiBtn && aiContent) {
    aiBtn.addEventListener('click', async () => {
      aiBtn.disabled = true;
      aiBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span>Generating...`;

      try {
        const res = await fetch('/api/ai-explain', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            schemeId: scheme.id,
            userProfile: AppState.userProfile || {}
          })
        });
        const data = await res.json();
        if (data.explanation) {
          cachedAiExplanations[scheme.id] = data.explanation;
          aiContent.innerHTML = formatMarkdown(data.explanation);
          aiBtn.remove();
        } else {
          throw new Error('No explanation returned');
        }
      } catch (err) {
        const fallbackText = `**Key Highlights for ${scheme.short_code || scheme.official_name}:**\n\n1. **Core Benefit**: ${scheme.benefits_summary || 'Provides direct financial and structural support.'}\n2. **Preparedness**: Keep your Aadhaar, bank passbook, and registration certificate ready.\n3. **Application**: Apply directly via the official portal: ${scheme.official_application_url}.`;
        cachedAiExplanations[scheme.id] = fallbackText;
        aiContent.innerHTML = formatMarkdown(fallbackText);
        aiBtn.remove();
      }
    });
  }
}

/**
 * Simple markdown helper for bold and lists in plain vanilla JS
 */
function formatMarkdown(text) {
  if (!text) return '';
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n\n/g, '<br><br>')
    .replace(/\n/g, '<br>');
}
