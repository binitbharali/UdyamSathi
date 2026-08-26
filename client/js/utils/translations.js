/**
 * ============================================================================
 * UDYAMSATHI MULTILINGUAL TRANSLATION SYSTEM
 * ============================================================================
 * 
 * What this module does:
 * ---------------------
 * This module provides an internationalization (i18n) dictionary and lookup
 * functions for the UdyamSathi platform in three languages:
 *   1. English ('en') - Default fallback language
 *   2. Hindi ('hi')   - हिन्दी
 *   3. Assamese ('as')- অসমীয়া
 * 
 * How the Translation Fallback Strategy Works:
 * --------------------------------------------
 * When `translate(key, lang)` or `t(key)` is called:
 *   Step 1: Looks up `key` in the requested language dictionary (e.g. Hindi).
 *   Step 2: If missing, falls back to the English ('en') dictionary.
 *   Step 3: If still missing, gracefully returns the raw `key` string so
 *           the application never crashes or displays blank text.
 * ============================================================================
 */

import { AppState } from '../state.js';

/**
 * Complete translation dictionaries for supported languages.
 */
export const TRANSLATIONS = {
  en: {
    // Brand & Hero
    appName: 'UDYAMSAATHI',
    tagline: 'The Right Support. For Your Business. At the Right Time.',
    subTagline: 'Discover. Match. Grow.',
    heroHeadline: 'Government Support, Matched to Your Business.',
    heroSubhead: 'Tell us about yourself and your business. UdyamSathi finds government schemes and support that may fit your needs.',
    ctaCheckMatches: 'CHECK MY SCHEME MATCHES',
    ctaExploreSupport: 'EXPLORE SUPPORT',
    ctaDemoMode: 'TRY DEMO ENTREPRENEURS',
    
    // How It Works
    howItWorksTitle: 'How UdyamSathi Works For You',
    step1Title: '01 — Tell Us',
    step1Desc: 'Tell us about yourself, your community, and your business needs in 2 minutes.',
    step2Title: '02 — Get Matched',
    step2Desc: 'Our rule-based engine identifies verified government support and explains why you match.',
    step3Title: '03 — Take Action',
    step3Desc: 'Prepare required documents, follow step-by-step roadmaps, and apply on official portals.',
    
    // Questionnaire Controls
    stepOf: 'STEP',
    of: 'OF',
    back: 'Back',
    continue: 'Continue',
    findMatches: 'FIND MY MATCHES',
    reviewProfile: 'Review Your Profile',
    edit: 'Edit',
    
    // Questionnaire Steps
    step1Heading: 'Step 1 — About You',
    step1Subtitle: 'We only ask for information strictly required by government schemes to check eligibility.',
    ageLabel: 'Your Age',
    genderLabel: 'Gender',
    stateLabel: 'State / Union Territory',
    districtLabel: 'District',
    socialCategoryLabel: 'Social Category',
    disabilityLabel: 'Disability Status (Divyangjan)',
    disabilityYes: 'Yes (Benchmark >40% / UDID)',
    disabilityNo: 'No / Not applicable',
    statusLabel: 'Your Current Entrepreneur Status',
    
    step2Heading: 'Step 2 — Your Business',
    step2Subtitle: 'Details about your enterprise or the venture you wish to start.',
    stageLabel: 'Business Stage',
    sectorLabel: 'Business Sector',
    enterpriseTypeLabel: 'Enterprise Type',
    turnoverLabel: 'Approximate Annual Turnover',
    
    step3Heading: 'Step 3 — What do you need?',
    step3Subtitle: 'What would help your business move forward? Select all that apply.',
    
    step4Heading: 'Step 4 — Your Biggest Challenge',
    step4Subtitle: 'What is holding your business back right now?',

    step4PreparednessHeading: 'Step 4 — Business Preparedness',
    step4PreparednessSubtitle: 'Select foundational documents and setups currently ready.',

    step5Heading: 'Step 5 — Your Biggest Challenge',
    step5Subtitle: 'What is holding your business back right now?',
    
    // Dashboard & Navigation Tabs
    dashboardTitle: 'MY UDYAMSAATHI',
    tabMatches: 'Top Scheme Matches',
    tabJourney: 'Growth Journey',
    tabReadiness: 'Business Readiness',
    tabChecklist: 'Document Checklist',
    tabDeadlines: 'Deadlines & Alerts',
    tabSaved: 'Saved Schemes',
    tabAskAi: 'Ask UdyamSathi (AI)',
    
    // Match Dossier & Details
    matchScoreLabel: 'UdyamSathi Match Score',
    matchDisclaimer: 'UdyamSathi relevance score — not an official government eligibility decision.',
    viewScheme: 'VIEW SCHEME DETAILS',
    whyYouMatch: 'WHY YOU MATCH',
    potentialMatchNote: 'You may qualify, but one or more conditions require verification.',
    officialDisclaimer: 'UdyamSathi provides personalized guidance based on available official scheme information. Final eligibility and approval are determined by the respective government authority.',
    applyOnOfficial: 'APPLY ON OFFICIAL PORTAL',
    lastVerified: 'Last Verified',
    officialSource: 'Official Source',
    
    // Readiness Assessment
    readinessTitle: 'Your Business Readiness',
    readinessDisclaimer: 'UdyamSathi Readiness Assessment — not an official government score.'
  },
  hi: {
    // Brand & Hero
    appName: 'उद्यमसाथी',
    tagline: 'आपके व्यवसाय के लिए सही समय पर सही सरकारी सहायता।',
    subTagline: 'खोजें। मिलान करें। आगे बढ़ें।',
    heroHeadline: 'सरकारी योजनाएं, आपके व्यवसाय के अनुरूप।',
    heroSubhead: 'अपने और अपने व्यवसाय के बारे में बताएं। उद्यमसाथी आपकी आवश्यकताओं के अनुसार उपयुक्त सरकारी योजनाएं खोजेगा।',
    ctaCheckMatches: 'मेरी योजनाएं खोजें',
    ctaExploreSupport: 'सभी योजनाएं देखें',
    ctaDemoMode: 'डेमो उद्यमी प्रोफाइल देखें',
    
    // How It Works
    howItWorksTitle: 'उद्यमसाथी कैसे काम करता है',
    step1Title: '01 — हमें बताएं',
    step1Desc: '2 मिनट में अपने, अपने व्यवसाय और अपनी आवश्यकताओं के बारे में बताएं।',
    step2Title: '02 — योजना मिलान',
    step2Desc: 'हमारा सटीक सिस्टम आपको उपयुक्त सरकारी योजनाओं से मिलाता है और कारण समझाता है।',
    step3Title: '03 — आवेदन करें',
    step3Desc: 'दस्तावेज़ तैयार करें, आसान चरणों का पालन करें और आधिकारिक पोर्टल पर आवेदन करें।',
    
    // Questionnaire Controls
    stepOf: 'चरण',
    of: 'का',
    back: 'पीछे',
    continue: 'आगे बढ़ें',
    findMatches: 'मेरी योजनाएं देखें',
    reviewProfile: 'अपनी प्रोफ़ाइल की समीक्षा करें',
    edit: 'संपादित करें',
    
    // Questionnaire Steps
    step1Heading: 'चरण 1 — आपके बारे में',
    step1Subtitle: 'हम केवल वही जानकारी मांगते हैं जो सरकारी पात्रता के लिए अनिवार्य है।',
    ageLabel: 'आपकी आयु',
    genderLabel: 'लिंग',
    stateLabel: 'राज्य / केंद्र शासित प्रदेश',
    districtLabel: 'ज़िला',
    socialCategoryLabel: 'सामाजिक श्रेणी',
    disabilityLabel: 'दिव्यांगता स्थिति',
    disabilityYes: 'हाँ (UDID / 40%+ दिव्यांगता)',
    disabilityNo: 'नहीं',
    statusLabel: 'उद्यमिता स्थिति',
    
    step2Heading: 'चरण 2 — आपके व्यवसाय के बारे में',
    step2Subtitle: 'आपके मौजूदा व्यवसाय या नए उद्यम का विवरण।',
    stageLabel: 'व्यवसाय का चरण',
    sectorLabel: 'व्यवसाय का क्षेत्र (सेक्टर)',
    enterpriseTypeLabel: 'उद्यम का प्रकार',
    turnoverLabel: 'अनुमानित वार्षिक टर्नओवर',
    
    step3Heading: 'चरण 3 — आपको किस सहायता की आवश्यकता है?',
    step3Subtitle: 'आपके व्यवसाय को आगे बढ़ाने में क्या मदद करेगा? लागू होने वाले सभी विकल्प चुनें।',
    
    step4Heading: 'चरण 4 — आपकी सबसे बड़ी चुनौती क्या है?',
    step4Subtitle: 'इस समय आपके व्यवसाय के रास्ते में क्या बाधा आ रही है?',

    step4PreparednessHeading: 'चरण 4 — आपकी व्यावसायिक तैयारी',
    step4PreparednessSubtitle: 'आपके पास वर्तमान में कौन से दस्तावेज़ और सेटअप तैयार हैं?',

    step5Heading: 'चरण 5 — आपकी सबसे बड़ी चुनौती क्या है?',
    step5Subtitle: 'इस समय आपके व्यवसाय के रास्ते में क्या बाधा आ रही है?',
    
    // Dashboard & Navigation Tabs
    dashboardTitle: 'मेरा उद्यमसाथी',
    tabMatches: 'अनुशंसित योजनाएं',
    tabJourney: 'विकास यात्रा',
    tabReadiness: 'व्यवसाय तैयारी स्कोर',
    tabChecklist: 'दस्तावेज़ चेकलिस्ट',
    tabDeadlines: 'समय सीमा और सूचनाएं',
    tabSaved: 'सहेजी गई योजनाएं',
    tabAskAi: 'उद्यमसाथी AI से पूछें',
    
    // Match Dossier & Details
    matchScoreLabel: 'उद्यमसाथी मिलान स्कोर',
    matchDisclaimer: 'उद्यमसाथी प्रासंगिकता स्कोर — यह आधिकारिक सरकारी निर्णय नहीं है।',
    viewScheme: 'योजना का विवरण देखें',
    whyYouMatch: 'यह योजना आपके लिए क्यों उपयुक्त है',
    potentialMatchNote: 'आप योग्य हो सकते हैं, पर कुछ शर्तों का सत्यापन आवश्यक है।',
    officialDisclaimer: 'उद्यमसाथी आधिकारिक सूचना के आधार पर व्यक्तिगत मार्गदर्शन प्रदान करता है। अंतिम अनुमोदन संबंधित सरकारी विभाग द्वारा किया जाता है।',
    applyOnOfficial: 'आधिकारिक पोर्टल पर आवेदन करें',
    lastVerified: 'अंतिम सत्यापन',
    officialSource: 'आधिकारिक स्रोत',
    
    // Readiness Assessment
    readinessTitle: 'आपकी व्यावसायिक तैयारी',
    readinessDisclaimer: 'उद्यमसाथी तत्परता मूल्यांकन — यह कोई आधिकारिक सरकारी अंक नहीं है।'
  },
  as: {
    // Brand & Hero
    appName: 'উদ্যমসাৰথী',
    tagline: 'আপোনাৰ ব্যৱসায়ৰ বাবে সঠিক সময়ত সঠিক চৰকাৰী সহায়।',
    subTagline: 'সন্ধান কৰক। মিলাওক। আগবাঢ়ক।',
    heroHeadline: 'চৰকাৰী সহায়, আপোনাৰ ব্যৱসায়ৰ লগত মিলি যোৱাকৈ।',
    heroSubhead: 'আপোনাৰ আৰু আপোনাৰ ব্যৱসায়ৰ বিষয়ে কওক। উদ্যমসাৰথীয়ে আপোনাৰ বাবে উপযুক্ত চৰকাৰী আঁচনিসমূহ বিচাৰি উলিয়াব।',
    ctaCheckMatches: 'মোৰ উপযুক্ত আঁচনি চাওক',
    ctaExploreSupport: 'আঁচনিসমূহ অন্বেষণ কৰক',
    ctaDemoMode: 'ডেমো উদ্যোগী প্ৰফাইল চাওক',
    
    // How It Works
    howItWorksTitle: 'উদ্যমসাৰথীয়ে কেনেদৰে কাম কৰে',
    step1Title: '০১ — আমাক কওক',
    step1Desc: '২ মিনিটত আপোনাৰ, আপোনাৰ ব্যৱসায় আৰু প্ৰয়োজনীয়তাৰ বিষয়ে জনাওক।',
    step2Title: '০২ — আঁচনি বাছনি',
    step2Desc: 'আমাৰ স্বয়ংক্ৰিয় ব্যৱস্থাই আপোনাৰ বাবে উপযোগী চৰকাৰী আঁচনিবোৰ নিৰ্ধাৰণ কৰে।',
    step3Title: '০৩ — আবেদন কৰক',
    step3Desc: 'নথিপত্ৰ সাজু কৰক, নিৰ্দেশনা চাওক আৰু চৰকাৰী পৰ্টেলত সহজে আবেদন কৰক।',
    
    // Questionnaire Controls
    stepOf: 'পদক্ষেপ',
    of: 'ৰ',
    back: 'উভতি যাওক',
    continue: 'আগবাঢ়ক',
    findMatches: 'মোৰ আঁচনিসমূহ চাওক',
    reviewProfile: 'আপোনাৰ প্ৰফাইল পৰীক্ষা কৰক',
    edit: 'সম্পাদনা',
    
    // Questionnaire Steps
    step1Heading: 'পদক্ষেপ ১ — আপোনাৰ বিষয়ে',
    step1Subtitle: 'চৰকাৰী আঁচনিৰ যোগ্যতা নিৰ্ধাৰণৰ বাবে প্ৰয়োজনীয় তথ্যহে বিচৰা হৈছে।',
    ageLabel: 'আপোনাৰ বয়স',
    genderLabel: 'লিংগ',
    stateLabel: 'ৰাজ্য / কেন্দ্ৰীয় শাসিত অঞ্চল',
    districtLabel: 'জিলা',
    socialCategoryLabel: 'সামাজিক শ্ৰেণী',
    disabilityLabel: 'দিব্যাংগ অৱস্থা',
    disabilityYes: 'হয় (UDID / ৪০%+ দিব্যাংগ)',
    disabilityNo: 'নহয়',
    statusLabel: 'উদ্যোগী স্থিতি',
    
    step2Heading: 'পদক্ষেপ ২ — আপোনাৰ ব্যৱসায়',
    step2Subtitle: 'আপোনাৰ উদ্যোগ বা নতুন ব্যৱসায়ৰ বিৱৰণ।',
    stageLabel: 'ব্যৱসায়ৰ পৰ্যায়',
    sectorLabel: 'ব্যৱসায়ৰ খণ্ড (ছেক্টৰ)',
    enterpriseTypeLabel: 'উদ্যোগৰ প্ৰকাৰ',
    turnoverLabel: 'আনুমানিক বাৰ্ষিক লেনদেন',
    
    step3Heading: 'পদক্ষেপ ৩ — আপোনাক কি সহায় লাগে?',
    step3Subtitle: 'ব্যৱসায় আগবঢ়াই নিবলৈ কিহে সহায় কৰিব? প্ৰযোজ্য সকলো বাছক।',
    
    step4Heading: 'পদক্ষেপ ৪ — আপোনাৰ মূল সমস্যা কি?',
    step4Subtitle: 'বৰ্তমান আপোনাৰ ব্যৱসায়ৰ অগ্ৰগতিত কিহে বাধা দিছে?',

    step4PreparednessHeading: 'পদক্ষেপ ৪ — আপোনাৰ ব্যৱসায়িক প্ৰস্তুতি',
    step4PreparednessSubtitle: 'বৰ্তমান আপোনাৰ কি কি নথি আৰু ব্যৱস্থা প্ৰস্তুত আছে?',

    step5Heading: 'পদক্ষেপ ৫ — আপোনাৰ মূল সমস্যা কি?',
    step5Subtitle: 'বৰ্তমান আপোনাৰ ব্যৱসায়ৰ অগ্ৰগতিত কিহে বাধা দিছে?',
    
    // Dashboard & Navigation Tabs
    dashboardTitle: 'মোৰ উদ্যমসাৰথী',
    tabMatches: 'উপযুক্ত আঁচনিসমূহ',
    tabJourney: 'উন্নয়নৰ যাত্ৰা',
    tabReadiness: 'ব্যৱসায়িক প্ৰস্তুতি',
    tabChecklist: 'নথিপত্ৰ পৰীক্ষা তালিকা',
    tabDeadlines: 'সময়সীমা আৰু জাননী',
    tabSaved: 'সংৰক্ষিত আঁচনি',
    tabAskAi: 'উদ্যমসাৰথী AI সোধক',
    
    // Match Dossier & Details
    matchScoreLabel: 'উদ্যমসাৰথী মেচ স্ক’ৰ',
    matchDisclaimer: 'উদ্যমসাৰথী প্ৰাসংগিকতা স্ক’ৰ — এইটো আনুষ্ঠানিক চৰকাৰী সিদ্ধান্ত নহয়।',
    viewScheme: 'আঁচনিৰ বিৱৰণ চাওক',
    whyYouMatch: 'আপোনাৰ বাবে কিয় উপযুক্ত',
    potentialMatchNote: 'আপুনি যোগ্য হ’ব পাৰে, কিন্তু কিছু চৰ্ত পৰীক্ষা কৰাৰ প্ৰয়োজন।',
    officialDisclaimer: 'উদ্যমসাৰথীয়ে উপলব্ধ চৰকাৰী তথ্যৰ ভিত্তিত ব্যক্তিগত নিৰ্দেশনা দিয়ে। চূড়ান্ত অনুমোদন সংশ্লিষ্ট চৰকাৰী বিভাগে কৰে।',
    applyOnOfficial: 'চৰকাৰী পৰ্টেলত আবেদন কৰক',
    lastVerified: 'অন্তিম পৰীক্ষণ',
    officialSource: 'চৰকাৰী উৎস',
    
    // Readiness Assessment
    readinessTitle: 'আপোনাৰ ব্যৱসায়িক প্ৰস্তুতি',
    readinessDisclaimer: 'উদ্যমসাৰথী প্ৰস্তুতি মূল্যায়ন — চৰকাৰী সিদ্ধান্ত নহয়।'
  }
};

/**
 * Returns a list of all supported languages with display names.
 * @returns {Array<{code: string, label: string, nativeLabel: string}>}
 */
export function getSupportedLanguages() {
  return [
    { code: 'en', label: 'English', nativeLabel: 'English' },
    { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
    { code: 'as', label: 'Assamese', nativeLabel: 'অসমীয়া' }
  ];
}

/**
 * Translates a given key into the target language with robust fallback.
 * 
 * Usage:
 *   translate('appName')           -> uses current AppState language
 *   translate('appName', 'hi')     -> uses explicitly provided language ('hi')
 * 
 * @param {string} key - The dictionary key to look up (e.g. 'heroHeadline')
 * @param {string} [lang] - Optional language code ('en', 'hi', 'as'). Defaults to AppState.currentLang
 * @returns {string} The localized string, English fallback, or the key itself
 */
export function translate(key = '', lang = null) {
  const targetLang = lang || (AppState && AppState.currentLang) || 'en';
  const dictionary = TRANSLATIONS[targetLang] || TRANSLATIONS.en;
  
  if (dictionary && dictionary[key]) {
    return dictionary[key];
  }
  
  // Fallback to English dictionary
  if (TRANSLATIONS.en && TRANSLATIONS.en[key]) {
    return TRANSLATIONS.en[key];
  }
  
  // Return the raw key if no match found
  return key;
}

/**
 * Convenience alias for `translate` with flexible argument signatures:
 *   t('key')               -> uses current AppState language
 *   t('hi', 'key')         -> uses language code as first param, key as second
 *   t('key', 'hi')         -> uses key as first param, language code as second
 * 
 * @param {string} first - Key or language code
 * @param {string} [second] - Key or language code
 * @returns {string}
 */
export function t(first = '', second = null) {
  // If called as t('hi', 'appName')
  if (second && (first === 'en' || first === 'hi' || first === 'as')) {
    return translate(second, first);
  }
  // If called as t('appName', 'hi')
  if (second) {
    return translate(first, second);
  }
  // If called as t('appName')
  return translate(first);
}

export default {
  TRANSLATIONS,
  getSupportedLanguages,
  translate,
  t
};
