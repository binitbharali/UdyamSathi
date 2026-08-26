/**
 * ============================================================================
 * UDYAMSATHI ONBOARDING WIZARD COMPONENT (Vanilla JavaScript Implementation)
 * ============================================================================
 * 
 * What this module does:
 * ---------------------
 * Converts `src/components/OnboardingWizard.tsx` into a robust, responsive, and
 * fully accessible Vanilla JavaScript multi-step questionnaire component.
 * 
 * Key Responsibilities & Capabilities:
 * -------------------------------------
 * 1. Multi-Step Navigation & State Management:
 *    - 5 Progressive Steps:
 *        Step 1: About You (Demographics, Location, Education, Social Category, Disability)
 *        Step 2: Your Business (Stage, Sector Grid, Enterprise Type, Annual Turnover)
 *        Step 3: What You Need (12 Rich Interactive Support Need Cards)
 *        Step 4: Key Challenges (12 Targeted MSME Pain-point Selectors)
 *        Step 5: Review & Confirm Profile (4 Summary Cards with 1-click Quick Edit jumps)
 *    - Uses a reactive vanilla JavaScript object (`wizardState`) without React dependencies.
 * 
 * 2. Strict Data Validation:
 *    - Validates age bounds (18 to 85 years).
 *    - Dynamic District cascading based on selected Indian State/UT.
 *    - Ensures at least one support need and challenge are chosen.
 *    - Clear, accessible visual error alerts.
 * 
 * 3. Exact Compatibility with Matching Engine:
 *    - Emits a clean `UserProfile` matching the deterministic 100-point calculation schema.
 *    - Directly computes recommendation matches, business readiness score, and triggers
 *      confetti celebration before redirecting to the user dashboard.
 * 
 * 4. Required Exported Functions:
 *    - showStep(stepIndex)
 *    - nextStep()
 *    - previousStep()
 *    - validateStep(stepIndex)
 *    - collectAnswers()
 *    - submitProfile(onComplete)
 * ============================================================================
 */

import { AppState, setUserProfile, setMatches, setReadiness } from '../state.js';
import { calculateSchemeMatches } from '../utils/matchingEngine.js';
import { calculateBusinessReadiness } from '../utils/readinessEngine.js';
import { translate, t } from '../utils/translations.js';
import { ALL_STATES, STATES_AND_DISTRICTS } from '../data/locations.js';

/**
 * Default User Profile fallback
 */
export const DEFAULT_PROFILE = {
  age: 28,
  gender: 'Female',
  state: 'Assam',
  district: 'Kamrup Metropolitan (Guwahati)',
  socialCategory: 'OBC',
  disabilityStatus: false,
  education: 'Higher Secondary (12th)',
  currentStatus: 'Existing entrepreneur',
  businessStage: 'Existing',
  businessSector: 'Handicrafts',
  businessState: 'Assam',
  businessDistrict: 'Kamrup Metropolitan (Guwahati)',
  enterpriseType: 'Micro',
  businessAgeYears: 2,
  annualTurnover: '< ₹5 Lakhs',
  supportNeeds: ['FUNDING', 'MARKET_ACCESS', 'DIGITALISATION'],
  challenges: ['Lack of capital', 'Finding customers']
};

/**
 * 13 Supported MSME Business Sectors with bootstrap icons & labels
 */
export const SECTOR_OPTIONS = [
  { id: 'Manufacturing', label: 'Manufacturing', iconClass: 'bi-gear-wide-connected' },
  { id: 'Handicrafts', label: 'Handicrafts & Artisans', iconClass: 'bi-scissors' },
  { id: 'Food processing', label: 'Food Processing & Agro', iconClass: 'bi-cup-hot-fill' },
  { id: 'Textile', label: 'Textile & Garments', iconClass: 'bi-handbag-fill' },
  { id: 'Retail', label: 'Retail & Local Trade', iconClass: 'bi-shop' },
  { id: 'Services', label: 'Services & Repair', iconClass: 'bi-briefcase-fill' },
  { id: 'Technology', label: 'Digital & IT Services', iconClass: 'bi-laptop' },
  { id: 'Tourism', label: 'Tourism & Hospitality', iconClass: 'bi-geo-alt-fill' },
  { id: 'Healthcare', label: 'Healthcare & Wellness', iconClass: 'bi-heart-pulse-fill' },
  { id: 'Education', label: 'Education & Training', iconClass: 'bi-book-fill' },
  { id: 'Construction', label: 'Construction & Materials', iconClass: 'bi-hammer' },
  { id: 'Logistics', label: 'Transport & Logistics', iconClass: 'bi-truck' },
  { id: 'Other', label: 'Other Activities', iconClass: 'bi-grid-fill' }
];

/**
 * 12 Comprehensive Support Need Cards with icons & descriptions
 */
export const SUPPORT_NEED_CARDS = [
  { id: 'FUNDING', title: '💰 FUNDING', desc: 'Grants, equity, and seed capital assistance', iconClass: 'bi-cash-coin text-amber-600' },
  { id: 'LOANS_CREDIT', title: '🏦 LOANS & CREDIT', desc: 'Collateral-free low-interest bank loans (4%-5%)', iconClass: 'bi-bank text-emerald-600' },
  { id: 'SUBSIDIES', title: '📦 SUBSIDIES', desc: 'Capital subsidies & margin money (up to 35%)', iconClass: 'bi-box-seam text-primary' },
  { id: 'EQUIPMENT_INFRASTRUCTURE', title: '🏭 EQUIPMENT & INFRASTRUCTURE', desc: 'Toolkits, modern plant & machinery support', iconClass: 'bi-buildings text-purple-600' },
  { id: 'TRAINING_SKILLS', title: '🎓 TRAINING & SKILLS', desc: 'Free vocational training with daily stipend', iconClass: 'bi-mortarboard text-indigo-600' },
  { id: 'MARKET_ACCESS', title: '🛍️ MARKET ACCESS', desc: 'Exhibition stalls, GeM onboarding & buyer connect', iconClass: 'bi-bag-check text-danger' },
  { id: 'DIGITALISATION', title: '💻 DIGITALISATION', desc: 'UPI incentives, e-commerce & digital tools', iconClass: 'bi-qr-code-scan text-info' },
  { id: 'BUSINESS_FORMALISATION', title: '📝 BUSINESS FORMALISATION', desc: 'Free Udyam certificate & Priority Sector status', iconClass: 'bi-file-earmark-text text-teal-600' },
  { id: 'BUSINESS_EXPANSION', title: '📈 BUSINESS EXPANSION', desc: 'Second loan tranches & larger unit scale-up', iconClass: 'bi-graph-up-arrow text-amber-600' },
  { id: 'INNOVATION', title: '💡 INNOVATION', desc: 'Incubation, product trial runs & prototyping', iconClass: 'bi-lightbulb text-warning' },
  { id: 'EXPORT_SUPPORT', title: '🌐 EXPORT SUPPORT', desc: 'International exhibitions & quality certification', iconClass: 'bi-globe text-primary' },
  { id: 'EMPLOYMENT_SUPPORT', title: '👥 EMPLOYMENT SUPPORT', desc: 'Wage incentives & artisan apprentice programs', iconClass: 'bi-people text-emerald-600' }
];

/**
 * 12 Business Challenge options
 */
export const CHALLENGE_LIST = [
  'Lack of capital',
  'Difficulty getting credit',
  'Lack of equipment',
  'Lack of skills',
  'Finding customers',
  'Marketing',
  'Digital technology',
  'Business registration',
  'Expansion',
  'Market access',
  'Finding workers',
  'Other'
];

/**
 * Local Component State instance
 */
let wizardState = {
  step: 1,
  totalSteps: 5,
  profile: { ...DEFAULT_PROFILE },
  errorMessage: null,
  containerEl: null,
  onCompleteCallback: null,
  onCancelCallback: null
};

/**
 * Initializes the Onboarding Wizard component inside a target container.
 * 
 * @param {HTMLElement|string} container - DOM Element or CSS Selector where wizard renders
 * @param {Object} [options={}] - Options: { initialProfile, onComplete, onCancel, currentLang }
 */
export function initOnboardingWizard(container, options = {}) {
  const containerEl = typeof container === 'string' ? document.querySelector(container) : container;
  if (!containerEl) {
    console.error('OnboardingWizard: Target container element not found.');
    return;
  }

  wizardState.containerEl = containerEl;
  wizardState.step = 1;
  wizardState.errorMessage = null;
  wizardState.onCompleteCallback = options.onComplete || null;
  wizardState.onCancelCallback = options.onCancel || null;

  // Initialize profile with provided initialProfile, AppState.userProfile, or DEFAULT_PROFILE
  const baseProfile = options.initialProfile || AppState.userProfile || DEFAULT_PROFILE;
  wizardState.profile = {
    ...DEFAULT_PROFILE,
    ...baseProfile,
    supportNeeds: Array.isArray(baseProfile.supportNeeds) && baseProfile.supportNeeds.length > 0
      ? [...baseProfile.supportNeeds]
      : [...DEFAULT_PROFILE.supportNeeds],
    challenges: Array.isArray(baseProfile.challenges) && baseProfile.challenges.length > 0
      ? [...baseProfile.challenges]
      : [...DEFAULT_PROFILE.challenges]
  };

  // Render HTML scaffolding
  renderWizardStructure();

  // Show Step 1
  showStep(1);
}

/**
 * Renders the top-level outer wizard layout (header, step tracker, progress bar, body container, footer).
 */
function renderWizardStructure() {
  if (!wizardState.containerEl) return;

  wizardState.containerEl.innerHTML = `
    <div class="wizard-wrapper max-w-4xl mx-auto px-2 px-sm-3 py-3 py-sm-4" id="wizard-main-wrapper">
      <!-- Step Tracker Header -->
      <div class="bg-white rounded-3 shadow-xs border p-3 p-sm-4 mb-4">
        <div class="d-flex align-items-center justify-content-between mb-3">
          <div class="d-flex align-items-center gap-2">
            <span class="badge bg-amber-100 text-amber-900 border border-amber-200 fw-bold px-2.5 py-1 text-xs" id="wizard-badge-step">
              STEP 1 OF 5
            </span>
            <span class="text-xs text-muted fw-semibold" id="wizard-step-title">
              About You
            </span>
          </div>

          <button
            type="button"
            id="wizard-btn-cancel"
            class="btn btn-sm btn-link text-secondary text-decoration-none fw-semibold p-1"
          >
            Cancel
          </button>
        </div>

        <!-- Animated Progress Bar -->
        <div class="progress" style="height: 8px; border-radius: 9999px; background-color: #f1f5f9;">
          <div 
            id="wizard-progress-bar"
            class="progress-bar bg-amber-600 rounded-pill transition-all" 
            role="progressbar" 
            style="width: 20%; transition: width 0.3s ease;"
            aria-valuenow="20" 
            aria-valuemin="0" 
            aria-valuemax="100"
          ></div>
        </div>
      </div>

      <!-- Main Questionnaire Card -->
      <div class="bg-white rounded-4 shadow-sm border p-4 p-sm-5 position-relative">
        <!-- Error Alert (Conditional) -->
        <div id="wizard-error-banner" class="alert alert-danger d-none mb-4 d-flex align-items-center gap-2 text-sm p-3 rounded-3" role="alert">
          <i class="bi bi-exclamation-triangle-fill fs-5"></i>
          <span id="wizard-error-text">Please correct the errors before proceeding.</span>
        </div>

        <!-- Dynamic Step Content Body -->
        <div id="wizard-step-body" class="wizard-step-body">
          <!-- Injected dynamically by showStep() -->
        </div>

        <!-- Wizard Action Navigation Footer -->
        <div class="mt-4 pt-3 border-top d-flex align-items-center justify-content-between">
          <button
            type="button"
            id="wizard-btn-prev"
            class="btn btn-outline-secondary px-4 py-2 rounded-3 fw-bold text-xs d-inline-flex align-items-center gap-1.5"
          >
            <i class="bi bi-arrow-left"></i>
            <span id="wizard-prev-label">Back</span>
          </button>

          <button
            type="button"
            id="wizard-btn-next"
            class="btn btn-warning text-slate-950 px-4 py-2 rounded-3 fw-bold text-xs d-inline-flex align-items-center gap-1.5 shadow-sm"
          >
            <span id="wizard-next-label">Continue</span>
            <i class="bi bi-arrow-right" id="wizard-next-icon"></i>
          </button>
        </div>
      </div>
    </div>
  `;

  // Bind Global Navigation Buttons
  const btnPrev = wizardState.containerEl.querySelector('#wizard-btn-prev');
  const btnNext = wizardState.containerEl.querySelector('#wizard-btn-next');
  const btnCancel = wizardState.containerEl.querySelector('#wizard-btn-cancel');

  if (btnPrev) {
    btnPrev.addEventListener('click', (e) => {
      e.preventDefault();
      previousStep();
    });
  }

  if (btnNext) {
    btnNext.addEventListener('click', (e) => {
      e.preventDefault();
      nextStep();
    });
  }

  if (btnCancel) {
    btnCancel.addEventListener('click', (e) => {
      e.preventDefault();
      if (typeof wizardState.onCancelCallback === 'function') {
        wizardState.onCancelCallback();
      }
    });
  }
}

/**
 * ============================================================================
 * REQUIRED FUNCTION 1: showStep(stepIndex)
 * ============================================================================
 * Displays the specified step (1-5), updates the top progress indicator,
 * header titles, action buttons, and renders the active step view.
 * 
 * @param {number} stepIndex - Integer from 1 to 5
 */
export function showStep(stepIndex) {
  if (stepIndex < 1 || stepIndex > wizardState.totalSteps) return;

  wizardState.step = stepIndex;
  clearError();

  const safeLang = AppState.currentLang || 'en';

  // 1. Update Step Counter Badge & Title
  const badgeStep = document.getElementById('wizard-badge-step');
  const stepTitle = document.getElementById('wizard-step-title');
  const progressBar = document.getElementById('wizard-progress-bar');

  const stepTitles = [
    'About You',
    'Your Business',
    'What You Need',
    'Key Challenges',
    'Review Profile'
  ];

  if (badgeStep) {
    badgeStep.textContent = `${translate('stepOf', safeLang).toUpperCase()} ${stepIndex} ${translate('of', safeLang).toUpperCase()} 5`;
  }
  if (stepTitle) {
    stepTitle.textContent = stepTitles[stepIndex - 1] || 'Questionnaire';
  }

  // 2. Update Progress Bar
  if (progressBar) {
    const pct = Math.round((stepIndex / wizardState.totalSteps) * 100);
    progressBar.style.width = `${pct}%`;
    progressBar.setAttribute('aria-valuenow', String(pct));
  }

  // 3. Update Footer Buttons
  const btnPrev = document.getElementById('wizard-btn-prev');
  const btnNext = document.getElementById('wizard-btn-next');
  const nextLabel = document.getElementById('wizard-next-label');
  const nextIcon = document.getElementById('wizard-next-icon');

  if (btnPrev) {
    if (stepIndex === 1) {
      btnPrev.classList.add('invisible');
    } else {
      btnPrev.classList.remove('invisible');
    }
  }

  if (btnNext && nextLabel) {
    if (stepIndex === wizardState.totalSteps) {
      nextLabel.textContent = translate('findMatches', safeLang) || 'FIND MY MATCHES';
      btnNext.className = 'btn btn-warning text-slate-950 px-5 py-2.5 rounded-3 fw-bolder text-sm d-inline-flex align-items-center gap-2 shadow';
      if (nextIcon) nextIcon.className = 'bi bi-sparkles';
    } else {
      nextLabel.textContent = translate('continue', safeLang) || 'Continue';
      btnNext.className = 'btn btn-warning text-slate-950 px-4 py-2 rounded-3 fw-bold text-xs d-inline-flex align-items-center gap-1.5 shadow-sm';
      if (nextIcon) nextIcon.className = 'bi bi-arrow-right';
    }
  }

  // 4. Render Step Body HTML
  const stepBodyEl = document.getElementById('wizard-step-body');
  if (!stepBodyEl) return;

  switch (stepIndex) {
    case 1:
      renderStep1(stepBodyEl, safeLang);
      break;
    case 2:
      renderStep2(stepBodyEl, safeLang);
      break;
    case 3:
      renderStep3(stepBodyEl, safeLang);
      break;
    case 4:
      renderStep4(stepBodyEl, safeLang);
      break;
    case 5:
      renderStep5(stepBodyEl, safeLang);
      break;
  }
}

/**
 * ============================================================================
 * REQUIRED FUNCTION 2: nextStep()
 * ============================================================================
 * Collects values from the current view, validates the inputs, and advances
 * to the next step or triggers final profile submission if on Step 5.
 */
export function nextStep() {
  // 1. Collect inputs from active step into state
  collectAnswers();

  // 2. Validate current step
  const isValid = validateStep(wizardState.step);
  if (!isValid) {
    return;
  }

  // 3. Advance or Submit
  if (wizardState.step < wizardState.totalSteps) {
    showStep(wizardState.step + 1);
  } else {
    submitProfile(wizardState.onCompleteCallback);
  }
}

/**
 * ============================================================================
 * REQUIRED FUNCTION 3: previousStep()
 * ============================================================================
 * Collects current answers and moves back to the preceding step.
 */
export function previousStep() {
  if (wizardState.step > 1) {
    collectAnswers();
    showStep(wizardState.step - 1);
  }
}

/**
 * ============================================================================
 * REQUIRED FUNCTION 4: validateStep(stepIndex)
 * ============================================================================
 * Validates mandatory constraints for the current active step.
 * Returns true if valid, false if invalid (and displays error message).
 * 
 * @param {number} stepIndex - Current step
 * @returns {boolean}
 */
export function validateStep(stepIndex) {
  const profile = wizardState.profile;

  // Step 1 Validation: About You
  if (stepIndex === 1) {
    const age = parseInt(profile.age, 10);
    if (isNaN(age) || age < 18 || age > 85) {
      showError('Please enter a valid age between 18 and 85 years.');
      return false;
    }
    if (!profile.state) {
      showError('Please select your state/UT.');
      return false;
    }
    if (!profile.district) {
      showError('Please select your district.');
      return false;
    }
    if (!profile.socialCategory) {
      showError('Please select your social category.');
      return false;
    }
    if (!profile.gender) {
      showError('Please select your gender.');
      return false;
    }
  }

  // Step 2 Validation: Your Business
  if (stepIndex === 2) {
    if (!profile.businessStage) {
      showError('Please select your business stage.');
      return false;
    }
    if (!profile.businessSector) {
      showError('Please select your primary business sector.');
      return false;
    }
    if (!profile.enterpriseType) {
      showError('Please select your enterprise type.');
      return false;
    }
    if (!profile.annualTurnover) {
      showError('Please select your approximate annual turnover.');
      return false;
    }
  }

  // Step 3 Validation: What You Need
  if (stepIndex === 3) {
    if (!Array.isArray(profile.supportNeeds) || profile.supportNeeds.length === 0) {
      showError('Please select at least one support need to help us find relevant schemes.');
      return false;
    }
  }

  // Step 4 Validation: Key Challenges
  if (stepIndex === 4) {
    if (!Array.isArray(profile.challenges) || profile.challenges.length === 0) {
      showError('Please select at least one challenge you are facing.');
      return false;
    }
  }

  clearError();
  return true;
}

/**
 * ============================================================================
 * REQUIRED FUNCTION 5: collectAnswers()
 * ============================================================================
 * Reads all active DOM form controls for the current step and merges them
 * safely into `wizardState.profile`.
 * 
 * @returns {Object} The updated profile object
 */
export function collectAnswers() {
  const step = wizardState.step;

  if (step === 1) {
    const ageEl = document.getElementById('wiz-input-age');
    const genderEl = document.getElementById('wiz-select-gender');
    const stateEl = document.getElementById('wiz-select-state');
    const districtEl = document.getElementById('wiz-select-district');
    const catEl = document.getElementById('wiz-select-category');
    const eduEl = document.getElementById('wiz-select-education');
    const statusEl = document.getElementById('wiz-select-status');

    if (ageEl) wizardState.profile.age = parseInt(ageEl.value, 10) || 28;
    if (genderEl) wizardState.profile.gender = genderEl.value;
    if (stateEl) {
      wizardState.profile.state = stateEl.value;
      wizardState.profile.businessState = stateEl.value;
    }
    if (districtEl) {
      wizardState.profile.district = districtEl.value;
      wizardState.profile.businessDistrict = districtEl.value;
    }
    if (catEl) wizardState.profile.socialCategory = catEl.value;
    if (eduEl) wizardState.profile.education = eduEl.value;
    if (statusEl) wizardState.profile.currentStatus = statusEl.value;
  }

  if (step === 2) {
    const enterpriseEl = document.getElementById('wiz-select-enterprise');
    const turnoverEl = document.getElementById('wiz-select-turnover');

    if (enterpriseEl) wizardState.profile.enterpriseType = enterpriseEl.value;
    if (turnoverEl) wizardState.profile.annualTurnover = turnoverEl.value;
  }

  // Ensure location syncing
  wizardState.profile.businessState = wizardState.profile.state;
  wizardState.profile.businessDistrict = wizardState.profile.district;

  return { ...wizardState.profile };
}

/**
 * ============================================================================
 * REQUIRED FUNCTION 6: submitProfile(onComplete)
 * ============================================================================
 * Finalizes questionnaire data collection, calculates 100-point compatibility
 * matches and business readiness score, persists profile in central state,
 * and calls the onComplete callback.
 * 
 * @param {Function} [onComplete] - Callback function to transition to dashboard
 */
export function submitProfile(onComplete) {
  // Ensure all final answers are collected
  const profile = collectAnswers();

  // 1. Update Global State
  setUserProfile(profile);

  // 2. Compute Scheme Matches
  const allSchemes = AppState.allSchemes || [];
  const activeSchemes = allSchemes.filter(s => (s.status || 'ACTIVE') === 'ACTIVE');
  const matches = calculateSchemeMatches(profile, activeSchemes.length > 0 ? activeSchemes : allSchemes);
  setMatches(matches);

  // 3. Compute Business Readiness
  const readiness = calculateBusinessReadiness(profile);
  setReadiness(readiness);

  // 4. Trigger Celebration Confetti if available
  if (typeof window !== 'undefined' && window.confetti) {
    try {
      window.confetti({
        particleCount: 65,
        spread: 60,
        origin: { y: 0.7 }
      });
    } catch (e) {
      // Graceful fallback
    }
  }

  // 5. Fire completion handler
  const handler = onComplete || wizardState.onCompleteCallback;
  if (typeof handler === 'function') {
    handler(profile);
  }
}

/**
 * Displays an error banner at the top of the wizard card.
 * @param {string} msg 
 */
function showError(msg) {
  const banner = document.getElementById('wizard-error-banner');
  const text = document.getElementById('wizard-error-text');
  if (banner && text) {
    text.textContent = msg;
    banner.classList.remove('d-none');
    banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

/**
 * Clears the error banner.
 */
function clearError() {
  const banner = document.getElementById('wizard-error-banner');
  if (banner) {
    banner.classList.add('d-none');
  }
}

// ============================================================================
// STEP 1 RENDERER: ABOUT YOU
// ============================================================================
function renderStep1(container, lang) {
  const p = wizardState.profile;
  const districtsForState = STATES_AND_DISTRICTS[p.state] || STATES_AND_DISTRICTS['Assam'] || [];

  container.innerHTML = `
    <div class="space-y-4">
      <div>
        <h2 class="h4 fw-bold text-dark mb-1">
          ${escapeHTML(translate('step1Heading', lang))}
        </h2>
        <p class="text-secondary small mb-3">
          ${escapeHTML(translate('step1Subtitle', lang))}
        </p>
      </div>

      <!-- Why This Is Asked Banner -->
      <div class="p-3 bg-amber-50 border border-amber-200 rounded-3 d-flex align-items-start gap-2.5 text-xs text-amber-950 mb-4">
        <i class="bi bi-info-circle-fill text-amber-700 fs-6 flex-shrink-0 mt-0.5"></i>
        <span>
          <strong>Why this is asked:</strong> Government schemes like Stand-Up India, NSFDC, NSTFDC, and TREAD have reserved capital subsidies and lower interest rates for specific categories (e.g. Women, SC, ST, Divyangjan).
        </span>
      </div>

      <!-- Form Grid -->
      <div class="row g-3">
        <!-- Age -->
        <div class="col-sm-6">
          <label class="form-label fw-bold text-slate-700 text-xs text-uppercase mb-1">
            ${escapeHTML(translate('ageLabel', lang))} (Years)
          </label>
          <input 
            type="number" 
            id="wiz-input-age" 
            class="form-control rounded-3 py-2 text-sm font-medium" 
            min="18" 
            max="85" 
            value="${p.age || 28}"
            required
          />
        </div>

        <!-- Gender -->
        <div class="col-sm-6">
          <label class="form-label fw-bold text-slate-700 text-xs text-uppercase mb-1">
            ${escapeHTML(translate('genderLabel', lang))}
          </label>
          <select id="wiz-select-gender" class="form-select rounded-3 py-2 text-sm">
            <option value="Female" ${p.gender === 'Female' ? 'selected' : ''}>Female (Woman Entrepreneur)</option>
            <option value="Male" ${p.gender === 'Male' ? 'selected' : ''}>Male</option>
            <option value="Transgender" ${p.gender === 'Transgender' ? 'selected' : ''}>Transgender</option>
            <option value="Prefer not to say" ${p.gender === 'Prefer not to say' ? 'selected' : ''}>Prefer not to say</option>
          </select>
        </div>

        <!-- State -->
        <div class="col-sm-6">
          <label class="form-label fw-bold text-slate-700 text-xs text-uppercase mb-1">
            ${escapeHTML(translate('stateLabel', lang))}
          </label>
          <select id="wiz-select-state" class="form-select rounded-3 py-2 text-sm">
            ${ALL_STATES.map(st => `
              <option value="${escapeHTML(st)}" ${p.state === st ? 'selected' : ''}>${escapeHTML(st)}</option>
            `).join('')}
          </select>
        </div>

        <!-- District (Dynamically Populated) -->
        <div class="col-sm-6">
          <label class="form-label fw-bold text-slate-700 text-xs text-uppercase mb-1">
            ${escapeHTML(translate('districtLabel', lang))}
          </label>
          <select id="wiz-select-district" class="form-select rounded-3 py-2 text-sm">
            ${districtsForState.map(dst => `
              <option value="${escapeHTML(dst)}" ${p.district === dst ? 'selected' : ''}>${escapeHTML(dst)}</option>
            `).join('')}
          </select>
        </div>

        <!-- Social Category -->
        <div class="col-sm-6">
          <label class="form-label fw-bold text-slate-700 text-xs text-uppercase mb-1">
            ${escapeHTML(translate('socialCategoryLabel', lang))}
          </label>
          <select id="wiz-select-category" class="form-select rounded-3 py-2 text-sm">
            <option value="General" ${p.socialCategory === 'General' ? 'selected' : ''}>General</option>
            <option value="OBC" ${p.socialCategory === 'OBC' ? 'selected' : ''}>Other Backward Class (OBC)</option>
            <option value="SC" ${p.socialCategory === 'SC' ? 'selected' : ''}>Scheduled Caste (SC)</option>
            <option value="ST" ${p.socialCategory === 'ST' ? 'selected' : ''}>Scheduled Tribe (ST)</option>
            <option value="Minority" ${p.socialCategory === 'Minority' ? 'selected' : ''}>Notified Religious Minority</option>
          </select>
        </div>

        <!-- Disability Status Toggle -->
        <div class="col-sm-6">
          <label class="form-label fw-bold text-slate-700 text-xs text-uppercase mb-1">
            ${escapeHTML(translate('disabilityLabel', lang))}
          </label>
          <div class="row g-2">
            <div class="col-6">
              <button 
                type="button" 
                id="btn-pwd-yes"
                class="btn w-100 py-2 rounded-3 text-xs fw-bold ${p.disabilityStatus ? 'btn-warning text-slate-950 border-warning' : 'btn-outline-secondary'}"
              >
                Yes (40%+ / UDID)
              </button>
            </div>
            <div class="col-6">
              <button 
                type="button" 
                id="btn-pwd-no"
                class="btn w-100 py-2 rounded-3 text-xs fw-bold ${!p.disabilityStatus ? 'btn-warning text-slate-950 border-warning' : 'btn-outline-secondary'}"
              >
                No / None
              </button>
            </div>
          </div>
        </div>

        <!-- Education Level -->
        <div class="col-sm-6">
          <label class="form-label fw-bold text-slate-700 text-xs text-uppercase mb-1">
            Education Level
          </label>
          <select id="wiz-select-education" class="form-select rounded-3 py-2 text-sm">
            <option value="No formal education" ${p.education === 'No formal education' ? 'selected' : ''}>No formal education</option>
            <option value="Below 8th pass" ${p.education === 'Below 8th pass' ? 'selected' : ''}>Below 8th pass</option>
            <option value="8th pass" ${p.education === '8th pass' ? 'selected' : ''}>8th pass</option>
            <option value="Secondary (10th)" ${p.education === 'Secondary (10th)' ? 'selected' : ''}>Secondary (10th)</option>
            <option value="Higher Secondary (12th)" ${p.education === 'Higher Secondary (12th)' ? 'selected' : ''}>Higher Secondary (12th)</option>
            <option value="Vocational / ITI / Diploma" ${p.education === 'Vocational / ITI / Diploma' ? 'selected' : ''}>Vocational / ITI / Diploma</option>
            <option value="Graduate" ${p.education === 'Graduate' ? 'selected' : ''}>Graduate</option>
            <option value="Post Graduate" ${p.education === 'Post Graduate' ? 'selected' : ''}>Post Graduate</option>
          </select>
        </div>

        <!-- Current Status -->
        <div class="col-sm-6">
          <label class="form-label fw-bold text-slate-700 text-xs text-uppercase mb-1">
            ${escapeHTML(translate('statusLabel', lang))}
          </label>
          <select id="wiz-select-status" class="form-select rounded-3 py-2 text-sm">
            <option value="Aspiring entrepreneur" ${p.currentStatus === 'Aspiring entrepreneur' ? 'selected' : ''}>Aspiring entrepreneur (Planning new business)</option>
            <option value="New entrepreneur" ${p.currentStatus === 'New entrepreneur' ? 'selected' : ''}>New entrepreneur (Just started &lt;1 year)</option>
            <option value="Existing entrepreneur" ${p.currentStatus === 'Existing entrepreneur' ? 'selected' : ''}>Existing entrepreneur (Running micro-business)</option>
            <option value="Expanding entrepreneur" ${p.currentStatus === 'Expanding entrepreneur' ? 'selected' : ''}>Expanding entrepreneur (Looking to scale up)</option>
          </select>
        </div>
      </div>
    </div>
  `;

  // Bind State change to reload district options
  const stateSelect = container.querySelector('#wiz-select-state');
  const districtSelect = container.querySelector('#wiz-select-district');
  if (stateSelect && districtSelect) {
    stateSelect.addEventListener('change', (e) => {
      const selectedState = e.target.value;
      wizardState.profile.state = selectedState;
      wizardState.profile.businessState = selectedState;

      const newDistricts = STATES_AND_DISTRICTS[selectedState] || [];
      districtSelect.innerHTML = newDistricts.map(d => `<option value="${escapeHTML(d)}">${escapeHTML(d)}</option>`).join('');
      
      const firstDistrict = newDistricts[0] || '';
      wizardState.profile.district = firstDistrict;
      wizardState.profile.businessDistrict = firstDistrict;
    });
  }

  // Bind Disability Toggle Buttons
  const btnPwdYes = container.querySelector('#btn-pwd-yes');
  const btnPwdNo = container.querySelector('#btn-pwd-no');

  if (btnPwdYes && btnPwdNo) {
    btnPwdYes.addEventListener('click', () => {
      wizardState.profile.disabilityStatus = true;
      btnPwdYes.className = 'btn w-100 py-2 rounded-3 text-xs fw-bold btn-warning text-slate-950 border-warning';
      btnPwdNo.className = 'btn w-100 py-2 rounded-3 text-xs fw-bold btn-outline-secondary';
    });

    btnPwdNo.addEventListener('click', () => {
      wizardState.profile.disabilityStatus = false;
      btnPwdNo.className = 'btn w-100 py-2 rounded-3 text-xs fw-bold btn-warning text-slate-950 border-warning';
      btnPwdYes.className = 'btn w-100 py-2 rounded-3 text-xs fw-bold btn-outline-secondary';
    });
  }
}

// ============================================================================
// STEP 2 RENDERER: YOUR BUSINESS
// ============================================================================
function renderStep2(container, lang) {
  const p = wizardState.profile;

  const stages = [
    { id: 'Planning', label: 'Planning', sub: 'Idea phase' },
    { id: 'Starting', label: 'Starting', sub: '0-1 yr setup' },
    { id: 'Existing', label: 'Existing', sub: 'Active unit' },
    { id: 'Expanding', label: 'Expanding', sub: 'Growth stage' }
  ];

  container.innerHTML = `
    <div class="space-y-4">
      <div>
        <h2 class="h4 fw-bold text-dark mb-1">
          ${escapeHTML(translate('step2Heading', lang))}
        </h2>
        <p class="text-secondary small mb-3">
          ${escapeHTML(translate('step2Subtitle', lang))}
        </p>
      </div>

      <!-- Business Stage Buttons -->
      <div class="mb-4">
        <label class="form-label fw-bold text-slate-700 text-xs text-uppercase mb-2">
          ${escapeHTML(translate('stageLabel', lang))}
        </label>
        <div class="row g-2">
          ${stages.map(stg => {
            const isSel = p.businessStage === stg.id;
            return `
              <div class="col-6 col-md-3">
                <button
                  type="button"
                  class="btn-stage-choice w-100 p-3 rounded-3 border text-center d-flex flex-column align-items-center justify-content-center transition-all ${
                    isSel 
                      ? 'bg-amber-50 border-amber-600 text-amber-950 ring-2 ring-amber-600/20 fw-bold' 
                      : 'bg-white border-slate-200 text-secondary hover-bg-slate'
                  }"
                  data-stage="${escapeHTML(stg.id)}"
                >
                  <span class="text-xs fw-bold">${escapeHTML(stg.label)}</span>
                  <span class="text-[10px] text-muted fw-normal">${escapeHTML(stg.sub)}</span>
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Business Sector Grid -->
      <div class="mb-4">
        <label class="form-label fw-bold text-slate-700 text-xs text-uppercase mb-2">
          ${escapeHTML(translate('sectorLabel', lang))} (Select primary sector)
        </label>
        <div class="row g-2 max-h-72 overflow-y-auto p-1" style="max-height: 280px; overflow-y: auto;">
          ${SECTOR_OPTIONS.map(sec => {
            const isSel = p.businessSector === sec.id;
            return `
              <div class="col-6 col-sm-4 col-md-3">
                <button
                  type="button"
                  class="btn-sector-choice w-100 p-2.5 rounded-3 border text-start d-flex align-items-center gap-2 transition-all ${
                    isSel 
                      ? 'bg-amber-50 border-amber-600 text-amber-950 ring-2 ring-amber-600/20 fw-bold' 
                      : 'bg-white border-slate-200 text-slate-700 hover-bg-slate'
                  }"
                  data-sector="${escapeHTML(sec.id)}"
                >
                  <div class="p-1.5 bg-amber-100/70 text-amber-800 rounded-2 flex-shrink-0">
                    <i class="bi ${escapeHTML(sec.iconClass)} fs-6"></i>
                  </div>
                  <span class="text-xs text-truncate">${escapeHTML(sec.label)}</span>
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Enterprise Type & Annual Turnover -->
      <div class="row g-3 pt-2">
        <div class="col-sm-6">
          <label class="form-label fw-bold text-slate-700 text-xs text-uppercase mb-1">
            ${escapeHTML(translate('enterpriseTypeLabel', lang))}
          </label>
          <select id="wiz-select-enterprise" class="form-select rounded-3 py-2 text-sm">
            <option value="Micro" ${p.enterpriseType === 'Micro' ? 'selected' : ''}>Micro Enterprise (Plant/Machinery &lt; ₹1 Cr)</option>
            <option value="Informal / unregistered" ${p.enterpriseType === 'Informal / unregistered' ? 'selected' : ''}>Informal / Unregistered (Home-based / Street vendor)</option>
            <option value="Small" ${p.enterpriseType === 'Small' ? 'selected' : ''}>Small Enterprise (&lt; ₹10 Cr)</option>
            <option value="Startup" ${p.enterpriseType === 'Startup' ? 'selected' : ''}>Registered Startup</option>
            <option value="Medium" ${p.enterpriseType === 'Medium' ? 'selected' : ''}>Medium Enterprise</option>
            <option value="Other" ${p.enterpriseType === 'Other' ? 'selected' : ''}>Other</option>
          </select>
        </div>

        <div class="col-sm-6">
          <label class="form-label fw-bold text-slate-700 text-xs text-uppercase mb-1">
            ${escapeHTML(translate('turnoverLabel', lang))}
          </label>
          <select id="wiz-select-turnover" class="form-select rounded-3 py-2 text-sm">
            <option value="< ₹5 Lakhs" ${p.annualTurnover === '< ₹5 Lakhs' ? 'selected' : ''}>&lt; ₹5 Lakhs (Micro / Petty business)</option>
            <option value="₹5L - ₹25 Lakhs" ${p.annualTurnover === '₹5L - ₹25 Lakhs' ? 'selected' : ''}>₹5 Lakhs – ₹25 Lakhs</option>
            <option value="₹25L - ₹1 Crore" ${p.annualTurnover === '₹25L - ₹1 Crore' ? 'selected' : ''}>₹25 Lakhs – ₹1 Crore</option>
            <option value="₹1 Cr - ₹5 Crore" ${p.annualTurnover === '₹1 Cr - ₹5 Crore' ? 'selected' : ''}>₹1 Crore – ₹5 Crore</option>
            <option value="> ₹5 Crore" ${p.annualTurnover === '> ₹5 Crore' ? 'selected' : ''}>&gt; ₹5 Crore</option>
          </select>
        </div>
      </div>
    </div>
  `;

  // Bind Stage Selection
  container.querySelectorAll('.btn-stage-choice').forEach(btn => {
    btn.addEventListener('click', () => {
      const stage = btn.getAttribute('data-stage');
      if (stage) {
        wizardState.profile.businessStage = stage;
        container.querySelectorAll('.btn-stage-choice').forEach(b => {
          b.className = 'btn-stage-choice w-100 p-3 rounded-3 border text-center d-flex flex-column align-items-center justify-content-center transition-all bg-white border-slate-200 text-secondary hover-bg-slate';
        });
        btn.className = 'btn-stage-choice w-100 p-3 rounded-3 border text-center d-flex flex-column align-items-center justify-content-center transition-all bg-amber-50 border-amber-600 text-amber-950 ring-2 ring-amber-600/20 fw-bold';
      }
    });
  });

  // Bind Sector Selection
  container.querySelectorAll('.btn-sector-choice').forEach(btn => {
    btn.addEventListener('click', () => {
      const sector = btn.getAttribute('data-sector');
      if (sector) {
        wizardState.profile.businessSector = sector;
        container.querySelectorAll('.btn-sector-choice').forEach(b => {
          b.className = 'btn-sector-choice w-100 p-2.5 rounded-3 border text-start d-flex align-items-center gap-2 transition-all bg-white border-slate-200 text-slate-700 hover-bg-slate';
        });
        btn.className = 'btn-sector-choice w-100 p-2.5 rounded-3 border text-start d-flex align-items-center gap-2 transition-all bg-amber-50 border-amber-600 text-amber-950 ring-2 ring-amber-600/20 fw-bold';
      }
    });
  });
}

// ============================================================================
// STEP 3 RENDERER: WHAT YOU NEED (SUPPORT NEED CARDS)
// ============================================================================
function renderStep3(container, lang) {
  const p = wizardState.profile;

  container.innerHTML = `
    <div class="space-y-4">
      <div>
        <h2 class="h4 fw-bold text-dark mb-1">
          ${escapeHTML(translate('step3Heading', lang))}
        </h2>
        <p class="text-secondary small mb-3">
          ${escapeHTML(translate('step3Subtitle', lang))}
        </p>
      </div>

      <div class="row g-3">
        ${SUPPORT_NEED_CARDS.map(card => {
          const isSelected = p.supportNeeds.includes(card.id);
          return `
            <div class="col-sm-6 col-md-4">
              <div 
                class="card-need-toggle h-100 p-3.5 rounded-3 border position-relative cursor-pointer transition-all d-flex flex-column justify-content-between ${
                  isSelected 
                    ? 'bg-amber-50 border-amber-600 ring-2 ring-amber-600/20 shadow-xs' 
                    : 'bg-white border-slate-200 hover-bg-slate'
                }"
                data-need-id="${escapeHTML(card.id)}"
                tabindex="0"
                role="checkbox"
                aria-checked="${isSelected}"
              >
                ${isSelected ? `
                  <div class="position-absolute top-0 end-0 m-2.5 w-5 h-5 rounded-circle bg-amber-600 text-white d-flex align-items-center justify-content-center" style="width: 20px; height: 20px;">
                    <i class="bi bi-check-lg fw-bold" style="font-size: 11px;"></i>
                  </div>
                ` : ''}

                <div>
                  <div class="mb-2">
                    <i class="bi ${escapeHTML(card.iconClass)} fs-5"></i>
                  </div>
                  <p class="text-xs fw-bold text-dark mb-1">
                    ${escapeHTML(card.title)}
                  </p>
                  <p class="text-[11px] text-muted mb-0 line-clamp-2">
                    ${escapeHTML(card.desc)}
                  </p>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  // Bind Support Need toggles
  container.querySelectorAll('.card-need-toggle').forEach(cardEl => {
    cardEl.addEventListener('click', () => {
      const needId = cardEl.getAttribute('data-need-id');
      if (!needId) return;

      const current = wizardState.profile.supportNeeds;
      if (current.includes(needId)) {
        if (current.length > 1) {
          wizardState.profile.supportNeeds = current.filter(n => n !== needId);
        } else {
          showError('You must select at least one support need.');
          return;
        }
      } else {
        wizardState.profile.supportNeeds = [...current, needId];
      }

      // Re-render Step 3 to reflect checkmarks
      renderStep3(container, lang);
    });
  });
}

// ============================================================================
// STEP 4 RENDERER: KEY CHALLENGES
// ============================================================================
function renderStep4(container, lang) {
  const p = wizardState.profile;

  container.innerHTML = `
    <div class="space-y-4">
      <div>
        <h2 class="h4 fw-bold text-dark mb-1">
          ${escapeHTML(translate('step4Heading', lang))}
        </h2>
        <p class="text-secondary small mb-3">
          ${escapeHTML(translate('step4Subtitle', lang))} (Select all that apply)
        </p>
      </div>

      <div class="row g-2.5">
        ${CHALLENGE_LIST.map(ch => {
          const isSelected = p.challenges.includes(ch);
          return `
            <div class="col-sm-6 col-md-4">
              <button
                type="button"
                class="btn-challenge-toggle w-100 p-3 rounded-3 border text-start d-flex align-items-center justify-content-between transition-all ${
                  isSelected 
                    ? 'bg-amber-50 border-amber-600 text-amber-950 ring-2 ring-amber-600/20 fw-bold' 
                    : 'bg-white border-slate-200 text-slate-700 hover-bg-slate font-medium'
                }"
                data-challenge="${escapeHTML(ch)}"
              >
                <span class="text-xs">${escapeHTML(ch)}</span>
                <div class="w-4 h-4 rounded border d-flex align-items-center justify-content-center flex-shrink-0 ms-2 ${
                  isSelected ? 'bg-amber-600 border-amber-600 text-white' : 'border-slate-300'
                }" style="width: 18px; height: 18px;">
                  ${isSelected ? '<i class="bi bi-check-lg" style="font-size: 11px;"></i>' : ''}
                </div>
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  // Bind Challenge toggles
  container.querySelectorAll('.btn-challenge-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const ch = btn.getAttribute('data-challenge');
      if (!ch) return;

      const current = wizardState.profile.challenges;
      if (current.includes(ch)) {
        if (current.length > 1) {
          wizardState.profile.challenges = current.filter(c => c !== ch);
        } else {
          showError('You must select at least one business challenge.');
          return;
        }
      } else {
        wizardState.profile.challenges = [...current, ch];
      }

      // Re-render Step 4 to reflect selection
      renderStep4(container, lang);
    });
  });
}

// ============================================================================
// STEP 5 RENDERER: REVIEW PROFILE
// ============================================================================
function renderStep5(container, lang) {
  const p = wizardState.profile;

  container.innerHTML = `
    <div class="space-y-4">
      <div>
        <h2 class="h4 fw-bold text-dark mb-1">
          ${escapeHTML(translate('reviewProfile', lang))}
        </h2>
        <p class="text-secondary small mb-3">
          Confirm your details before running the UdyamSathi deterministic matching engine.
        </p>
      </div>

      <div class="row g-3">
        <!-- 1. Entrepreneur Profile Summary Card -->
        <div class="col-md-6">
          <div class="bg-slate-50 p-3.5 rounded-3 border h-100">
            <div class="d-flex align-items-center justify-content-between border-bottom pb-2 mb-2">
              <span class="text-xs fw-bold text-dark d-flex align-items-center gap-1.5">
                <i class="bi bi-person-fill text-amber-600"></i>
                Entrepreneur Profile
              </span>
              <button type="button" class="btn btn-sm btn-link text-amber-700 fw-bold p-0 text-decoration-none btn-jump-step" data-target-step="1">
                Edit
              </button>
            </div>
            <div class="text-xs text-slate-700 space-y-1">
              <p class="mb-1"><span class="fw-semibold text-muted">Category:</span> ${escapeHTML(p.socialCategory)} ${p.gender ? `• ${escapeHTML(p.gender)}` : ''}</p>
              <p class="mb-1"><span class="fw-semibold text-muted">Location:</span> ${escapeHTML(p.district)}, ${escapeHTML(p.state)}</p>
              <p class="mb-1"><span class="fw-semibold text-muted">Divyangjan (PwD):</span> ${p.disabilityStatus ? 'Yes (Benchmark >40%)' : 'No'}</p>
              <p class="mb-0"><span class="fw-semibold text-muted">Status:</span> ${escapeHTML(p.currentStatus)}</p>
            </div>
          </div>
        </div>

        <!-- 2. Business Profile Summary Card -->
        <div class="col-md-6">
          <div class="bg-slate-50 p-3.5 rounded-3 border h-100">
            <div class="d-flex align-items-center justify-content-between border-bottom pb-2 mb-2">
              <span class="text-xs fw-bold text-dark d-flex align-items-center gap-1.5">
                <i class="bi bi-building text-amber-600"></i>
                Business Profile
              </span>
              <button type="button" class="btn btn-sm btn-link text-amber-700 fw-bold p-0 text-decoration-none btn-jump-step" data-target-step="2">
                Edit
              </button>
            </div>
            <div class="text-xs text-slate-700 space-y-1">
              <p class="mb-1"><span class="fw-semibold text-muted">Sector:</span> ${escapeHTML(p.businessSector)}</p>
              <p class="mb-1"><span class="fw-semibold text-muted">Stage:</span> ${escapeHTML(p.businessStage)}</p>
              <p class="mb-1"><span class="fw-semibold text-muted">Enterprise:</span> ${escapeHTML(p.enterpriseType)}</p>
              <p class="mb-0"><span class="fw-semibold text-muted">Turnover:</span> ${escapeHTML(p.annualTurnover)}</p>
            </div>
          </div>
        </div>

        <!-- 3. Support Required Summary Card -->
        <div class="col-md-6">
          <div class="bg-slate-50 p-3.5 rounded-3 border h-100">
            <div class="d-flex align-items-center justify-content-between border-bottom pb-2 mb-2">
              <span class="text-xs fw-bold text-dark d-flex align-items-center gap-1.5">
                <i class="bi bi-cash-coin text-amber-600"></i>
                Support Required
              </span>
              <button type="button" class="btn btn-sm btn-link text-amber-700 fw-bold p-0 text-decoration-none btn-jump-step" data-target-step="3">
                Edit
              </button>
            </div>
            <div class="d-flex flex-wrap gap-1.5">
              ${p.supportNeeds.map(nd => `
                <span class="badge bg-amber-100 text-amber-900 border border-amber-200 fw-medium text-[11px] px-2 py-1">
                  ${escapeHTML(nd.replace(/_/g, ' '))}
                </span>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- 4. Key Challenges Summary Card -->
        <div class="col-md-6">
          <div class="bg-slate-50 p-3.5 rounded-3 border h-100">
            <div class="d-flex align-items-center justify-content-between border-bottom pb-2 mb-2">
              <span class="text-xs fw-bold text-dark d-flex align-items-center gap-1.5">
                <i class="bi bi-exclamation-circle text-amber-600"></i>
                Key Challenges
              </span>
              <button type="button" class="btn btn-sm btn-link text-amber-700 fw-bold p-0 text-decoration-none btn-jump-step" data-target-step="4">
                Edit
              </button>
            </div>
            <div class="d-flex flex-wrap gap-1.5">
              ${p.challenges.map(ch => `
                <span class="badge bg-slate-200 text-slate-800 fw-medium text-[11px] px-2 py-1">
                  ${escapeHTML(ch)}
                </span>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Bind 1-click Quick Edit Jump buttons
  container.querySelectorAll('.btn-jump-step').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetStep = parseInt(btn.getAttribute('data-target-step'), 10);
      if (!isNaN(targetStep) && targetStep >= 1 && targetStep <= 5) {
        showStep(targetStep);
      }
    });
  });
}

/**
 * Escapes unsafe characters for HTML injection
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
  initOnboardingWizard,
  showStep,
  nextStep,
  previousStep,
  validateStep,
  collectAnswers,
  submitProfile,
  DEFAULT_PROFILE,
  SECTOR_OPTIONS,
  SUPPORT_NEED_CARDS,
  CHALLENGE_LIST
};
