/**
 * 5-Dimension Business Readiness Diagnostic
 * 1. Formalisation Assessment (20%)
 * 2. Financial Preparedness (25%)
 * 3. Digital Readiness (20%)
 * 4. Skills & Operations (15%)
 * 5. Market Readiness (20%)
 *
 * @param {object} user - User profile object
 * @returns {object} ReadinessScore with breakdown & recommendations
 */
export function calculateBusinessReadiness(user) {
  if (!user) {
    return {
      overall: 50,
      tier: 'Moderate',
      dimensions: {},
      recommendations: []
    };
  }

  let formalisationScore = 0;
  let financialScore = 0;
  let digitalScore = 0;
  let skillsScore = 0;
  let marketScore = 0;

  const recommendations = [];
  const challenges = Array.isArray(user.challenges) ? user.challenges : [];
  const supportNeeds = Array.isArray(user.supportNeeds) ? user.supportNeeds : [];

  // 1. Formalisation Assessment (Max 20)
  if (user.enterpriseType === 'Micro' || user.enterpriseType === 'Small' || user.enterpriseType === 'Medium') {
    formalisationScore += 16;
  } else if (user.enterpriseType === 'Startup') {
    formalisationScore += 18;
  } else {
    formalisationScore += 6;
    recommendations.push('Obtaining a free Udyam / Udyam Assist certificate will make your business eligible for Priority Sector bank loans and central interest subsidies.');
  }

  if (user.businessStage === 'Existing' || user.businessStage === 'Expanding') {
    formalisationScore += 4;
  } else {
    formalisationScore += 2;
  }

  // 2. Financial Readiness (Max 20)
  if (user.annualTurnover === '> ₹5 Crore' || user.annualTurnover === '₹1 Cr - ₹5 Crore') {
    financialScore += 18;
  } else if (user.annualTurnover === '₹25L - ₹1 Crore') {
    financialScore += 15;
  } else if (user.annualTurnover === '₹5L - ₹25 Lakhs') {
    financialScore += 12;
  } else {
    financialScore += 8;
    recommendations.push('Maintain regular transaction entries in a dedicated business bank account to build creditworthiness for MUDRA and PMEGP loans.');
  }

  if (!challenges.includes('Difficulty getting credit') && !challenges.includes('Lack of capital')) {
    financialScore += 2;
  }

  // 3. Digital Readiness (Max 20)
  if (supportNeeds.includes('DIGITALISATION') || challenges.includes('Digital technology')) {
    digitalScore += 10;
    recommendations.push('Adopt QR-code based digital payments (UPI) to qualify for PM Vishwakarma digital incentives and automated cash-flow assessment.');
  } else {
    digitalScore += 16;
  }

  if (user.businessSector === 'Technology' || user.businessSector === 'Services') {
    digitalScore += 4;
  } else {
    digitalScore += 2;
  }

  // 4. Skills Readiness (Max 20)
  if (challenges.includes('Lack of skills')) {
    skillsScore += 8;
    recommendations.push('Participate in free EDP (Entrepreneurship Development Programmes) at local RSETI or MSME-DIs to satisfy loan subsidy training mandates.');
  } else {
    skillsScore += 16;
  }

  if (supportNeeds.includes('TRAINING_SKILLS')) {
    skillsScore += 2;
  } else {
    skillsScore += 4;
  }

  // 5. Market Readiness (Max 20)
  if (challenges.includes('Finding customers') || challenges.includes('Market access')) {
    marketScore += 8;
    recommendations.push('Onboard to Government e-Marketplace (GeM) and local exhibitions like Hunar Haat or NEDFi Haat to access guaranteed institutional buyer demand.');
  } else {
    marketScore += 15;
  }

  if (supportNeeds.includes('MARKET_ACCESS') || supportNeeds.includes('EXPORT_SUPPORT')) {
    marketScore += 3;
  } else {
    marketScore += 5;
  }

  const overall = Math.min(96, Math.max(25, formalisationScore + financialScore + digitalScore + skillsScore + marketScore));
  const tier = overall >= 75 ? 'High' : (overall >= 50 ? 'Moderate' : 'Needs Strengthening');

  return {
    overall,
    tier,
    dimensions: {
      formalisation: {
        score: formalisationScore,
        max: 20,
        label: 'Formalisation & Registration',
        tip: formalisationScore < 14 ? 'Formalising via Udyam Assist enables formal banking access.' : 'Good legal and institutional foundation.'
      },
      financialReadiness: {
        score: financialScore,
        max: 20,
        label: 'Financial & Credit Readiness',
        tip: financialScore < 14 ? 'Organizing simple bookkeeping helps secure bank credit.' : 'Sound cash flow track record.'
      },
      digitalReadiness: {
        score: digitalScore,
        max: 20,
        label: 'Digital & Tech Integration',
        tip: digitalScore < 14 ? 'Enabling digital transactions unlocks cash back & credit scores.' : 'Strong digital adoption readiness.'
      },
      skillsReadiness: {
        score: skillsScore,
        max: 20,
        label: 'Vocational & Management Skills',
        tip: skillsScore < 14 ? 'Government EDP certifications boost project approval rates.' : 'Adequate vocational capability.'
      },
      marketReadiness: {
        score: marketScore,
        max: 20,
        label: 'Market & Customer Access',
        tip: marketScore < 14 ? 'Leveraging state artisan expos expands direct customer sales.' : 'Active market channels.'
      }
    },
    recommendations: recommendations.slice(0, 4)
  };
}
