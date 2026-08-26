/**
 * ============================================================================
 * UDYAMSATHI BUSINESS READINESS ENGINE
 * ============================================================================
 * 
 * What this module does:
 * ---------------------
 * This module evaluates an entrepreneur's current business preparedness across
 * 5 key operational pillars (20 points each, totaling 100 points maximum):
 * 
 * 1. Formalisation & Registration (0-20 pts)
 *    - Assesses enterprise scale (Micro, Small, Medium, Startup vs. Informal)
 *    - Rewards operational maturity (Existing/Expanding vs. Idea/Starting)
 *    - Recommends free Udyam/Udyam Assist registration to unlock Priority Sector lending.
 * 
 * 2. Financial & Credit Readiness (0-20 pts)
 *    - Evaluates annual turnover brackets and capital/credit challenges.
 *    - Recommends dedicated enterprise banking entries and passbook maintenance.
 * 
 * 3. Digital & Technology Integration (0-20 pts)
 *    - Measures digital payment readiness (UPI/QR codes) and technology sectors.
 *    - Highlights incentives under schemes like PM Vishwakarma for digital transactions.
 * 
 * 4. Vocational & Management Skills (0-20 pts)
 *    - Assesses skills gaps and Entrepreneurship Development Programme (EDP) needs.
 *    - Recommends RSETI / MSME-DI training to satisfy subsidy training prerequisites.
 * 
 * 5. Market & Customer Access (0-20 pts)
 *    - Evaluates buyer acquisition channels, GeM portal readiness, and expo participation.
 * 
 * Output Structure:
 * -----------------
 * Returns an overall readiness score (25% to 96%), 5 dimension score objects with
 * actionable advisory tips, and prioritized improvement recommendations.
 * ============================================================================
 */

/**
 * Calculates the 5-dimension readiness score and customized recommendations.
 * 
 * @param {Object} user - The applicant's profile data
 * @returns {Object} ReadinessScore object containing overall percentage, dimension breakdowns, and actionable tips
 */
export function calculateBusinessReadiness(user) {
  if (!user) {
    return {
      overall: 50,
      dimensions: {
        formalisation: { score: 10, max: 20, label: 'Formalisation & Registration', tip: 'Formalising via Udyam Assist enables formal banking access.' },
        financialReadiness: { score: 10, max: 20, label: 'Financial & Credit Readiness', tip: 'Organizing simple bookkeeping helps secure bank credit.' },
        digitalReadiness: { score: 10, max: 20, label: 'Digital & Tech Integration', tip: 'Enabling digital transactions unlocks cash back & credit scores.' },
        skillsReadiness: { score: 10, max: 20, label: 'Vocational & Management Skills', tip: 'Government EDP certifications boost project approval rates.' },
        marketReadiness: { score: 10, max: 20, label: 'Market & Customer Access', tip: 'Leveraging state artisan expos expands direct customer sales.' }
      },
      recommendations: []
    };
  }

  let formalisationScore = 0;
  let financialScore = 0;
  let digitalScore = 0;
  let skillsScore = 0;
  let marketScore = 0;

  const recommendations = [];
  const userChallenges = Array.isArray(user.challenges) ? user.challenges : [];
  const userSupportNeeds = Array.isArray(user.supportNeeds) ? user.supportNeeds : [];

  // ========================================================================
  // 1. FORMALISATION ASSESSMENT (Max 20 points)
  // ========================================================================
  if (user.enterpriseType === 'Micro' || user.enterpriseType === 'Small' || user.enterpriseType === 'Medium') {
    formalisationScore += 16;
  } else if (user.enterpriseType === 'Startup') {
    formalisationScore += 18;
  } else {
    formalisationScore += 6;
    recommendations.push(
      'Obtaining a free Udyam / Udyam Assist certificate will make your business eligible for Priority Sector bank loans and central interest subsidies.'
    );
  }

  if (user.businessStage === 'Existing' || user.businessStage === 'Expanding') {
    formalisationScore += 4;
  } else {
    formalisationScore += 2;
  }

  // ========================================================================
  // 2. FINANCIAL & CREDIT READINESS (Max 20 points)
  // ========================================================================
  if (user.annualTurnover === '> ₹5 Crore' || user.annualTurnover === '₹1 Cr - ₹5 Crore') {
    financialScore += 18;
  } else if (user.annualTurnover === '₹25L - ₹1 Crore') {
    financialScore += 15;
  } else if (user.annualTurnover === '₹5L - ₹25 Lakhs') {
    financialScore += 12;
  } else {
    financialScore += 8;
    recommendations.push(
      'Maintain regular transaction entries in a dedicated business bank account to build creditworthiness for MUDRA and PMEGP loans.'
    );
  }

  if (!userChallenges.includes('Difficulty getting credit') && !userChallenges.includes('Lack of capital')) {
    financialScore += 2;
  }

  // ========================================================================
  // 3. DIGITAL & TECH INTEGRATION (Max 20 points)
  // ========================================================================
  if (userSupportNeeds.includes('DIGITALISATION') || userChallenges.includes('Digital technology')) {
    digitalScore += 10;
    recommendations.push(
      'Adopt QR-code based digital payments (UPI) to qualify for PM Vishwakarma digital incentives and automated cash-flow assessment.'
    );
  } else {
    digitalScore += 16;
  }

  if (user.businessSector === 'Technology' || user.businessSector === 'Services') {
    digitalScore += 4;
  } else {
    digitalScore += 2;
  }

  // ========================================================================
  // 4. VOCATIONAL & SKILLS READINESS (Max 20 points)
  // ========================================================================
  if (userChallenges.includes('Lack of skills')) {
    skillsScore += 8;
    recommendations.push(
      'Participate in free EDP (Entrepreneurship Development Programmes) at local RSETI or MSME-DIs to satisfy loan subsidy training mandates.'
    );
  } else {
    skillsScore += 16;
  }

  if (userSupportNeeds.includes('TRAINING_SKILLS')) {
    skillsScore += 2;
  } else {
    skillsScore += 4;
  }

  // ========================================================================
  // 5. MARKET & CUSTOMER ACCESS (Max 20 points)
  // ========================================================================
  if (userChallenges.includes('Finding customers') || userChallenges.includes('Market access')) {
    marketScore += 8;
    recommendations.push(
      'Onboard to Government e-Marketplace (GeM) and local exhibitions like Hunar Haat or NEDFi Haat to access guaranteed institutional buyer demand.'
    );
  } else {
    marketScore += 15;
  }

  if (userSupportNeeds.includes('MARKET_ACCESS') || userSupportNeeds.includes('EXPORT_SUPPORT')) {
    marketScore += 3;
  } else {
    marketScore += 5;
  }

  // Calculate overall score bounded between 25% and 96%
  const totalScore = formalisationScore + financialScore + digitalScore + skillsScore + marketScore;
  const overall = Math.min(96, Math.max(25, totalScore));

  return {
    overall,
    dimensions: {
      formalisation: {
        score: formalisationScore,
        max: 20,
        label: 'Formalisation & Registration',
        tip: formalisationScore < 14
          ? 'Formalising via Udyam Assist enables formal banking access.'
          : 'Good legal and institutional foundation.'
      },
      financialReadiness: {
        score: financialScore,
        max: 20,
        label: 'Financial & Credit Readiness',
        tip: financialScore < 14
          ? 'Organizing simple bookkeeping helps secure bank credit.'
          : 'Sound cash flow track record.'
      },
      digitalReadiness: {
        score: digitalScore,
        max: 20,
        label: 'Digital & Tech Integration',
        tip: digitalScore < 14
          ? 'Enabling digital transactions unlocks cash back & credit scores.'
          : 'Strong digital adoption readiness.'
      },
      skillsReadiness: {
        score: skillsScore,
        max: 20,
        label: 'Vocational & Management Skills',
        tip: skillsScore < 14
          ? 'Government EDP certifications boost project approval rates.'
          : 'Adequate vocational capability.'
      },
      marketReadiness: {
        score: marketScore,
        max: 20,
        label: 'Market & Customer Access',
        tip: marketScore < 14
          ? 'Leveraging state artisan expos expands direct customer sales.'
          : 'Active market channels.'
      }
    },
    recommendations: recommendations.slice(0, 4)
  };
}

export default {
  calculateBusinessReadiness
};
