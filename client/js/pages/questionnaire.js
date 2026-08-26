/**
 * ============================================================================
 * UDYAMSATHI QUESTIONNAIRE CONTROLLER & ONBOARDING WIZARD WRAPPER
 * ============================================================================
 * 
 * What this module does:
 * ---------------------
 * This controller manages the multi-step questionnaire lifecycle in vanilla JS,
 * bridging the application router with the Onboarding Wizard component.
 * 
 * Preserves the exact 5-step questionnaire experience from `src/components/OnboardingWizard.tsx`:
 * 1. Step 1: About You (Age, Gender, State, Dynamic District, Social Category, Disability Status, Education, Current Status)
 * 2. Step 2: Your Business (Business Stage, 13 Business Sectors Grid, Enterprise Classification, Annual Turnover)
 * 3. Step 3: What Do You Need? (12 Multi-select Support Need Cards with icons & descriptions)
 * 4. Step 4: Your Biggest Challenge (12 Targeted MSME Obstacle Selectors)
 * 5. Step 5: Review & Confirm Profile (4 summary review cards with 1-click step jumps)
 * 
 * Required Functions Exported:
 * ----------------------------
 * - initQuestionnairePage(onComplete, onCancel)
 * - showStep(stepIndex)
 * - nextStep()
 * - previousStep()
 * - validateStep(stepIndex)
 * - collectAnswers()
 * - submitProfile(onComplete)
 * ============================================================================
 */

import { 
  initOnboardingWizard, 
  showStep as wizardShowStep, 
  nextStep as wizardNextStep, 
  previousStep as wizardPreviousStep, 
  validateStep as wizardValidateStep, 
  collectAnswers as wizardCollectAnswers, 
  submitProfile as wizardSubmitProfile,
  DEFAULT_PROFILE 
} from '../components/onboardingWizard.js';
import { AppState } from '../state.js';

/**
 * Initializes the Questionnaire page controller.
 * 
 * @param {Function} onComplete - Callback executed upon successful profile submission (e.g. redirect to dashboard)
 * @param {Function} onCancel - Callback executed when user clicks cancel (e.g. return to homepage)
 */
export function initQuestionnairePage(onComplete, onCancel) {
  const container = document.getElementById('onboarding-wizard-root') || document.getElementById('view-questionnaire');
  
  if (!container) {
    console.error('[QuestionnaireController] Root container "#onboarding-wizard-root" not found.');
    return;
  }

  // Initialize the onboarding wizard component with active or default profile
  initOnboardingWizard(container, {
    initialProfile: AppState.userProfile || DEFAULT_PROFILE,
    onComplete: (profile) => {
      console.log('[QuestionnaireController] Profile successfully submitted:', profile);
      if (typeof onComplete === 'function') {
        onComplete(profile);
      }
    },
    onCancel: () => {
      console.log('[QuestionnaireController] Questionnaire cancelled by user.');
      if (typeof onCancel === 'function') {
        onCancel();
      }
    }
  });
}

/**
 * Displays the specified step (1-5), updating progress indicators and rendering the step view.
 * 
 * @param {number} stepIndex - Target step number (1 to 5)
 */
export function showStep(stepIndex) {
  return wizardShowStep(stepIndex);
}

/**
 * Validates current answers and advances to the next step, or submits the profile on the final step.
 */
export function nextStep() {
  return wizardNextStep();
}

/**
 * Navigates back to the preceding step.
 */
export function previousStep() {
  return wizardPreviousStep();
}

/**
 * Validates the inputs for the given step.
 * 
 * @param {number} stepIndex - Step index to validate
 * @returns {boolean} True if all criteria pass, false otherwise
 */
export function validateStep(stepIndex) {
  return wizardValidateStep(stepIndex);
}

/**
 * Collects current input field values and selections into a clean UserProfile object.
 * 
 * @returns {Object} Synchronized UserProfile object
 */
export function collectAnswers() {
  return wizardCollectAnswers();
}

/**
 * Finalizes profile submission, calculates 100-point scheme matches and business readiness,
 * and executes completion redirection.
 * 
 * @param {Function} [onComplete] - Completion callback
 */
export function submitProfile(onComplete) {
  return wizardSubmitProfile(onComplete);
}

export default {
  initQuestionnairePage,
  showStep,
  nextStep,
  previousStep,
  validateStep,
  collectAnswers,
  submitProfile
};
