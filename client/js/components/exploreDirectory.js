/**
 * ============================================================================
 * UDYAMSATHI EXPLORE SCHEMES DIRECTORY (Vanilla JavaScript Implementation)
 * ============================================================================
 * 
 * Reusable Vanilla JavaScript module converting `src/components/ExploreDirectory.tsx`.
 * Features:
 *   1. Verified Government Scheme Directory Header with Questionnaire CTA
 *   2. Responsive Search Bar (Scheme name, short code, ministry, keyword, trade)
 *   3. Multi-dimensional Filters:
 *      - Beneficiary Focus (All, Women, SC/ST, Divyangjan/PwD, Minority)
 *      - Industry Sector (All, Manufacturing, Handicrafts, Food Processing, Textiles, Services, Retail, Agriculture, Technology)
 *      - Support Type (All, Loans & Credit, Subsidies, Equipment & Machinery, Training & Skills, Market Access, Digitalisation)
 *      - Sorting (Default, Name A-Z, Name Z-A, Max Benefit/Loan, Verification Date)
 *   4. Scheme Card Grid rendering via reusable `renderSchemeCardHTML`
 *   5. Real-time Count, Reset Filter Actions, Loading & Empty States
 *   6. Modal, Bookmark, and AI Assistant event bindings
 * ============================================================================
 */

import { AppState, toggleSaveScheme, isSchemeSaved, subscribe } from '../state.js';
import { renderSchemeCardHTML } from './schemeCard.js';
import { openSchemeDetailModal } from './schemeDetailModal.js';
import { openAiDrawer } from './aiDrawer.js';
import { translate, t } from '../utils/translations.js';

// Local explore filter state
export const exploreState = {
  searchQuery: '',
  selectedGroup: 'ALL',      // 'ALL' | 'WOMEN' | 'SC_ST' | 'PWD' | 'MINORITY'
  selectedSector: 'ALL',     // 'ALL' | 'Manufacturing' | 'Handicrafts' | 'Food processing' | 'Textile' | 'Services' | 'Retail' | 'Agriculture' | 'Technology'
  selectedSupport: 'ALL',    // 'ALL' | 'LOANS_CREDIT' | 'SUBSIDIES' | 'EQUIPMENT_INFRASTRUCTURE' | 'TRAINING_SKILLS' | 'MARKET_ACCESS' | 'DIGITALISATION' | 'FORMALISATION'
  sortBy: 'DEFAULT',         // 'DEFAULT' | 'NAME_ASC' | 'NAME_DESC' | 'MAX_BENEFIT' | 'RECENT'
  isLoading: false
};

/**
 * Renders the full Explore Directory component into a given DOM container.
 * 
 * @param {HTMLElement|string} container - Target container element or CSS selector
 * @param {Object} [options={}] - Custom configuration
 */
export function renderExploreDirectory(container, options = {}) {
  const targetEl = typeof container === 'string' ? document.querySelector(container) : container;
  if (!targetEl) return;

  const currentLang = options.currentLang || AppState.currentLang || 'en';
  const schemes = options.schemes || AppState.allSchemes || [];
  const onStartQuestionnaire = options.onStartQuestionnaire || (() => {
    window.location.hash = '#questionnaire';
    window.dispatchEvent(new CustomEvent('navigate', { detail: 'questionnaire' }));
  });

  // Render static scaffold
  targetEl.innerHTML = `
    <div class="explore-directory-wrapper max-w-7xl mx-auto space-y-6">
      
      <!-- 1. Header Banner -->
      <div class="bg-slate-900 text-white rounded-3 p-4 p-md-5 shadow-sm d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4">
        <div class="space-y-2 max-w-2xl">
          <span class="badge bg-amber-500-subtle text-amber-300 border border-amber-400-subtle text-uppercase tracking-wider px-2.5 py-1 fw-bold text-xs">
            Verified Scheme Directory
          </span>
          <h1 class="h3 sm:h2 font-black tracking-tight text-white mb-1">
            Government Support & Schemes Directory
          </h1>
          <p class="text-xs sm:text-sm text-slate-300 font-medium mb-0 leading-relaxed">
            Explore active central and state programs designed for underserved business owners, women entrepreneurs, artisans, and rural enterprises.
          </p>
        </div>

        <button
          id="explore-btn-start-questionnaire"
          class="btn btn-warning px-4 py-3 text-slate-950 font-extrabold text-xs rounded-3 shadow-sm d-flex align-items-center justify-content-center gap-2 shrink-0 cursor-pointer"
        >
          <i class="bi bi-stars"></i>
          <span>Find Matches For My Business</span>
        </button>
      </div>

      <!-- 2. Search & Filter Controls Card -->
      <div class="bg-white rounded-3 p-4 border border-slate-200 shadow-xs space-y-4">
        
        <!-- Search Bar with Icon & Clear Action -->
        <div class="position-relative">
          <i class="bi bi-search text-slate-400 position-absolute" style="left: 14px; top: 12px; font-size: 15px;"></i>
          <input
            type="text"
            id="explore-search-input"
            value="${escapeHTML(exploreState.searchQuery)}"
            placeholder="Search by scheme name, short code, ministry, keyword, or trade..."
            class="form-control ps-5 pe-5 py-2.5 rounded-3 border-slate-300 text-xs shadow-none"
            style="font-size: 13px;"
          />
          ${exploreState.searchQuery ? `
            <button 
              type="button" 
              id="explore-search-clear" 
              class="btn btn-link text-slate-400 position-absolute top-50 translate-middle-y p-0 end-0 me-3 text-decoration-none"
              title="Clear search"
            >
              <i class="bi bi-x-circle-fill"></i>
            </button>
          ` : ''}
        </div>

        <!-- Filters Grid (Beneficiary, Sector, Support Type, Sort By) -->
        <div class="row g-3">
          
          <!-- Filter: Beneficiary Focus -->
          <div class="col-12 col-sm-6 col-lg-3">
            <label class="form-label text-xs font-bold text-uppercase tracking-wider text-slate-700 mb-1">
              Beneficiary Focus
            </label>
            <select id="explore-filter-group" class="form-select form-select-sm rounded-3 border-slate-200 text-xs font-medium bg-slate-50">
              <option value="ALL" ${exploreState.selectedGroup === 'ALL' ? 'selected' : ''}>All Categories</option>
              <option value="WOMEN" ${exploreState.selectedGroup === 'WOMEN' ? 'selected' : ''}>Women Entrepreneurs</option>
              <option value="SC_ST" ${exploreState.selectedGroup === 'SC_ST' ? 'selected' : ''}>SC / ST Entrepreneurs</option>
              <option value="PWD" ${exploreState.selectedGroup === 'PWD' ? 'selected' : ''}>Divyangjan (Persons with Disabilities)</option>
              <option value="MINORITY" ${exploreState.selectedGroup === 'MINORITY' ? 'selected' : ''}>Minority Communities</option>
            </select>
          </div>

          <!-- Filter: Industry Sector -->
          <div class="col-12 col-sm-6 col-lg-3">
            <label class="form-label text-xs font-bold text-uppercase tracking-wider text-slate-700 mb-1">
              Industry Sector
            </label>
            <select id="explore-filter-sector" class="form-select form-select-sm rounded-3 border-slate-200 text-xs font-medium bg-slate-50">
              <option value="ALL" ${exploreState.selectedSector === 'ALL' ? 'selected' : ''}>All Sectors</option>
              <option value="Manufacturing" ${exploreState.selectedSector === 'Manufacturing' ? 'selected' : ''}>Manufacturing</option>
              <option value="Handicrafts" ${exploreState.selectedSector === 'Handicrafts' ? 'selected' : ''}>Handicrafts & Artisans</option>
              <option value="Food processing" ${exploreState.selectedSector === 'Food processing' ? 'selected' : ''}>Food Processing</option>
              <option value="Textile" ${exploreState.selectedSector === 'Textile' ? 'selected' : ''}>Textiles & Handloom</option>
              <option value="Services" ${exploreState.selectedSector === 'Services' ? 'selected' : ''}>Services & Repair</option>
              <option value="Retail" ${exploreState.selectedSector === 'Retail' ? 'selected' : ''}>Retail & Trade</option>
              <option value="Agriculture" ${exploreState.selectedSector === 'Agriculture' ? 'selected' : ''}>Agriculture & Allied</option>
              <option value="Technology" ${exploreState.selectedSector === 'Technology' ? 'selected' : ''}>Technology & Digital</option>
            </select>
          </div>

          <!-- Filter: Support Type -->
          <div class="col-12 col-sm-6 col-lg-3">
            <label class="form-label text-xs font-bold text-uppercase tracking-wider text-slate-700 mb-1">
              Support Type
            </label>
            <select id="explore-filter-support" class="form-select form-select-sm rounded-3 border-slate-200 text-xs font-medium bg-slate-50">
              <option value="ALL" ${exploreState.selectedSupport === 'ALL' ? 'selected' : ''}>All Support Types</option>
              <option value="LOANS_CREDIT" ${exploreState.selectedSupport === 'LOANS_CREDIT' ? 'selected' : ''}>Bank Loans & Credit</option>
              <option value="SUBSIDIES" ${exploreState.selectedSupport === 'SUBSIDIES' ? 'selected' : ''}>Government Subsidies</option>
              <option value="EQUIPMENT_INFRASTRUCTURE" ${exploreState.selectedSupport === 'EQUIPMENT_INFRASTRUCTURE' ? 'selected' : ''}>Machinery & Toolkits</option>
              <option value="TRAINING_SKILLS" ${exploreState.selectedSupport === 'TRAINING_SKILLS' ? 'selected' : ''}>Skill Training & Stipends</option>
              <option value="MARKET_ACCESS" ${exploreState.selectedSupport === 'MARKET_ACCESS' ? 'selected' : ''}>Market Access & GeM</option>
              <option value="DIGITALISATION" ${exploreState.selectedSupport === 'DIGITALISATION' ? 'selected' : ''}>Digital Payments & ONDC</option>
              <option value="FORMALISATION" ${exploreState.selectedSupport === 'FORMALISATION' ? 'selected' : ''}>Formalisation & Udyam</option>
            </select>
          </div>

          <!-- Filter: Sort By -->
          <div class="col-12 col-sm-6 col-lg-3">
            <label class="form-label text-xs font-bold text-uppercase tracking-wider text-slate-700 mb-1">
              Sort By
            </label>
            <select id="explore-filter-sort" class="form-select form-select-sm rounded-3 border-slate-200 text-xs font-medium bg-slate-50">
              <option value="DEFAULT" ${exploreState.sortBy === 'DEFAULT' ? 'selected' : ''}>Featured / Recommended</option>
              <option value="NAME_ASC" ${exploreState.sortBy === 'NAME_ASC' ? 'selected' : ''}>Scheme Name (A to Z)</option>
              <option value="NAME_DESC" ${exploreState.sortBy === 'NAME_DESC' ? 'selected' : ''}>Scheme Name (Z to A)</option>
              <option value="MAX_BENEFIT" ${exploreState.sortBy === 'MAX_BENEFIT' ? 'selected' : ''}>Highest Max Loan</option>
              <option value="RECENT" ${exploreState.sortBy === 'RECENT' ? 'selected' : ''}>Recently Verified</option>
            </select>
          </div>

        </div>

      </div>

      <!-- 3. Scheme Cards Grid Container -->
      <div id="explore-results-section" class="space-y-4"></div>

    </div>
  `;

  // Bind Header Questionnaire Button
  targetEl.querySelector('#explore-btn-start-questionnaire')?.addEventListener('click', (e) => {
    e.preventDefault();
    onStartQuestionnaire();
  });

  // Bind Search Input
  const searchInput = targetEl.querySelector('#explore-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      exploreState.searchQuery = e.target.value;
      renderExploreGridContent(targetEl, options);
      // Toggle clear button
      const clearBtn = targetEl.querySelector('#explore-search-clear');
      if (clearBtn) {
        clearBtn.style.display = exploreState.searchQuery ? 'block' : 'none';
      }
    });
  }

  // Bind Search Clear Button
  targetEl.querySelector('#explore-search-clear')?.addEventListener('click', () => {
    exploreState.searchQuery = '';
    if (searchInput) searchInput.value = '';
    renderExploreGridContent(targetEl, options);
  });

  // Bind Beneficiary Filter Select
  targetEl.querySelector('#explore-filter-group')?.addEventListener('change', (e) => {
    exploreState.selectedGroup = e.target.value;
    renderExploreGridContent(targetEl, options);
  });

  // Bind Sector Filter Select
  targetEl.querySelector('#explore-filter-sector')?.addEventListener('change', (e) => {
    exploreState.selectedSector = e.target.value;
    renderExploreGridContent(targetEl, options);
  });

  // Bind Support Filter Select
  targetEl.querySelector('#explore-filter-support')?.addEventListener('change', (e) => {
    exploreState.selectedSupport = e.target.value;
    renderExploreGridContent(targetEl, options);
  });

  // Bind Sort Select
  targetEl.querySelector('#explore-filter-sort')?.addEventListener('change', (e) => {
    exploreState.sortBy = e.target.value;
    renderExploreGridContent(targetEl, options);
  });

  // Render initial grid content
  renderExploreGridContent(targetEl, options);
}

/**
 * Filters, sorts, and renders the scheme cards grid into `#explore-results-section`.
 */
export function renderExploreGridContent(rootEl, options = {}) {
  const container = rootEl.querySelector('#explore-results-section');
  if (!container) return;

  const currentLang = options.currentLang || AppState.currentLang || 'en';
  const allSchemes = options.schemes || AppState.allSchemes || [];

  // Check loading state
  if (exploreState.isLoading) {
    container.innerHTML = `
      <div class="bg-white rounded-3 border border-slate-200 p-5 text-center my-4 shadow-2xs">
        <div class="spinner-border text-primary mb-3" role="status">
          <span class="visually-hidden">Loading government schemes...</span>
        </div>
        <h5 class="fw-bold text-slate-800 mb-1">Loading Scheme Directory...</h5>
        <p class="text-secondary small mb-0">Retrieving verified government schemes from repository...</p>
      </div>
    `;
    return;
  }

  // Active schemes only
  const activeSchemes = allSchemes.filter(s => (s.status || 'ACTIVE') === 'ACTIVE');

  // Filter schemes
  let filtered = activeSchemes.filter(scheme => {
    // 1. Search query match
    if (exploreState.searchQuery && exploreState.searchQuery.trim()) {
      const q = exploreState.searchQuery.toLowerCase().trim();
      const matchName = (scheme.official_name || '').toLowerCase().includes(q);
      const matchCode = (scheme.short_code || '').toLowerCase().includes(q);
      const matchDesc = (scheme.description || '').toLowerCase().includes(q);
      const matchMinistry = (scheme.ministry_department || '').toLowerCase().includes(q);
      const matchBenefits = (scheme.benefits_summary || '').toLowerCase().includes(q);
      const matchBeneficiaries = (scheme.target_beneficiaries || []).some(b => b.toLowerCase().includes(q));

      if (!matchName && !matchCode && !matchDesc && !matchMinistry && !matchBenefits && !matchBeneficiaries) {
        return false;
      }
    }

    // 2. Beneficiary Group filter
    if (exploreState.selectedGroup !== 'ALL') {
      const genders = scheme.eligible_genders || [];
      const categories = scheme.eligible_categories || [];
      const targetBens = (scheme.target_beneficiaries || []).map(b => b.toLowerCase());

      if (exploreState.selectedGroup === 'WOMEN') {
        if (!genders.includes('Female')) return false;
      } else if (exploreState.selectedGroup === 'SC_ST') {
        if (!categories.includes('SC') && !categories.includes('ST')) return false;
      } else if (exploreState.selectedGroup === 'PWD') {
        if (!scheme.disability_specific && !targetBens.some(b => b.includes('disabilit') || b.includes('divyang') || b.includes('handicap'))) {
          return false;
        }
      } else if (exploreState.selectedGroup === 'MINORITY') {
        if (!categories.includes('Minority') && !targetBens.some(b => b.includes('minority'))) {
          return false;
        }
      }
    }

    // 3. Sector filter
    if (exploreState.selectedSector !== 'ALL') {
      const sectors = scheme.applicable_sectors || [];
      if (!sectors.includes('ALL') && !sectors.some(s => s.toLowerCase().includes(exploreState.selectedSector.toLowerCase()))) {
        return false;
      }
    }

    // 4. Support Type filter
    if (exploreState.selectedSupport !== 'ALL') {
      const supportTypes = scheme.support_types || [];
      if (!supportTypes.includes(exploreState.selectedSupport)) {
        return false;
      }
    }

    return true;
  });

  // Sort filtered schemes
  filtered = sortSchemesList(filtered, exploreState.sortBy);

  const hasActiveFilters = Boolean(
    exploreState.searchQuery || 
    exploreState.selectedGroup !== 'ALL' || 
    exploreState.selectedSector !== 'ALL' || 
    exploreState.selectedSupport !== 'ALL' ||
    exploreState.sortBy !== 'DEFAULT'
  );

  // Render Grid Header & Cards
  container.innerHTML = `
    <div>
      <!-- Results Count and Reset Header -->
      <div class="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3">
        <p class="text-xs font-bold text-slate-700 mb-0">
          Showing <span class="text-slate-900 font-extrabold">${filtered.length}</span> of ${activeSchemes.length} verified government schemes
        </p>

        ${hasActiveFilters ? `
          <button
            type="button"
            id="explore-btn-reset-filters"
            class="btn btn-link btn-sm text-amber-700 fw-bold p-0 text-decoration-none d-flex align-items-center gap-1 cursor-pointer"
          >
            <i class="bi bi-arrow-counterclockwise"></i>
            <span>Reset All Filters</span>
          </button>
        ` : ''}
      </div>

      <!-- Scheme Cards Grid -->
      <div class="row g-4" id="explore-cards-grid-row">
        ${filtered.length > 0 ? filtered.map(scheme => `
          <div class="col-12 col-md-6 col-lg-4 d-flex">
            ${renderSchemeCardHTML(scheme, currentLang)}
          </div>
        `).join('') : `
          <div class="col-12 text-center py-5">
            <div class="bg-white p-5 rounded-4 border border-slate-200 shadow-2xs max-w-md mx-auto space-y-3">
              <i class="bi bi-funnel fs-1 text-slate-400"></i>
              <h5 class="fw-bold text-slate-900 mb-1">No schemes match your criteria</h5>
              <p class="text-xs text-slate-600 mb-3 leading-relaxed">
                Try broadening your search keyword or clearing specific beneficiary/sector filters to explore more programs.
              </p>
              <button class="btn btn-outline-primary btn-sm fw-bold px-4 py-2" id="explore-btn-empty-reset">
                <i class="bi bi-arrow-counterclockwise me-1"></i>Reset All Filters
              </button>
            </div>
          </div>
        `}
      </div>
    </div>
  `;

  // Bind Reset Filters Handlers
  const resetHandler = () => {
    exploreState.searchQuery = '';
    exploreState.selectedGroup = 'ALL';
    exploreState.selectedSector = 'ALL';
    exploreState.selectedSupport = 'ALL';
    exploreState.sortBy = 'DEFAULT';

    // Update form controls
    const searchInput = rootEl.querySelector('#explore-search-input');
    const groupSelect = rootEl.querySelector('#explore-filter-group');
    const sectorSelect = rootEl.querySelector('#explore-filter-sector');
    const supportSelect = rootEl.querySelector('#explore-filter-support');
    const sortSelect = rootEl.querySelector('#explore-filter-sort');

    if (searchInput) searchInput.value = '';
    if (groupSelect) groupSelect.value = 'ALL';
    if (sectorSelect) sectorSelect.value = 'ALL';
    if (supportSelect) supportSelect.value = 'ALL';
    if (sortSelect) sortSelect.value = 'DEFAULT';

    renderExploreGridContent(rootEl, options);
  };

  rootEl.querySelector('#explore-btn-reset-filters')?.addEventListener('click', resetHandler);
  rootEl.querySelector('#explore-btn-empty-reset')?.addEventListener('click', resetHandler);

  // Bind Card Action Handlers
  bindExploreCardInteractions(container, allSchemes, rootEl, options);
}

/**
 * Sorts an array of scheme objects based on the chosen sort criteria.
 */
function sortSchemesList(schemes, sortBy) {
  const copy = [...schemes];
  switch (sortBy) {
    case 'NAME_ASC':
      return copy.sort((a, b) => (a.official_name || '').localeCompare(b.official_name || ''));
    case 'NAME_DESC':
      return copy.sort((a, b) => (b.official_name || '').localeCompare(a.official_name || ''));
    case 'MAX_BENEFIT':
      return copy.sort((a, b) => (b.financial_parameters?.max_loan_inr || 0) - (a.financial_parameters?.max_loan_inr || 0));
    case 'RECENT':
      return copy.sort((a, b) => String(b.last_verified || '').localeCompare(String(a.last_verified || '')));
    case 'DEFAULT':
    default:
      return copy;
  }
}

/**
 * Binds click events for view details modal, save/bookmark, and AI counseling.
 */
function bindExploreCardInteractions(container, allSchemes, rootEl, options) {
  // 1. View Full Details Modal
  container.querySelectorAll('.btn-view-scheme').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const schemeId = btn.getAttribute('data-scheme-id');
      const scheme = allSchemes.find(s => s.id === schemeId);
      if (scheme) {
        openSchemeDetailModal(scheme);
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
        // Refresh grid icons
        renderExploreGridContent(rootEl, options);
      }
    });
  });

  // 3. Ask AI Counseling Launcher
  container.querySelectorAll('.btn-ask-ai-scheme').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const schemeId = btn.getAttribute('data-scheme-id');
      const scheme = allSchemes.find(s => s.id === schemeId);
      if (scheme) {
        openAiDrawer(`Can you explain the key benefits and step-by-step application procedure for "${scheme.official_name}"?`);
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
