import fs from 'fs';
import path from 'path';

/**
 * ============================================================================
 * UDYAMSATHI DETERMINISTIC SCHEME MATCHING ENGINE
 * ============================================================================
 * 
 * This engine takes a user's entrepreneurial profile (demographics, business stage,
 * operational location, and required support) and calculates an objective compatibility
 * score (0 to 100) against verified government schemes.
 * 
 * HOW THE 100-POINT SCORING WORKS:
 * 1. Social & Demographic Profile (Max 40 points)
 *    - Social Category (SC, ST, OBC, Minority, General) & Divyangjan/PwD targeting
 *    - Gender specific priority quotas (e.g. Stand-Up India, TREAD)
 *    - Current Entrepreneur status (New, Existing, Artisan, Self-employed)
 *    - Minimum / Maximum age eligibility
 * 
 * 2. Business Compatibility (Max 30 points)
 *    - Operational Sector (Handicrafts, Manufacturing, Services, Trade, etc.)
 *    - Business Stage (Planning/Idea, Starting, Existing, Expanding)
 *    - Enterprise Classification (Micro, Small, Medium, Informal/Nano)
 * 
 * 3. Location & Geography Compatibility (Max 15 points)
 *    - All-India coverage vs. State-specific schemes (e.g., North-East NEDFi, Assam)
 * 
 * 4. Support & Objective Overlap (Max 15 points)
 *    - Collateral-free credit, subsidies, toolkits, training, market access, digitalisation
 * 
 * 5. Knockout Checks & Strict Disqualification Penalties:
 *    - If a scheme is strictly earmarked for SC (NSFDC), ST (NSTFDC), Minorities (NMDFC),
 *      Women (TREAD), or Divyangjan (NHFDC), non-qualifying applicants receive severe
 *      knockout penalty multipliers to ensure targeted welfare funds reach intended groups.
 * 
 * 6. Deterministic Explanations & Verification Checkpoints:
 *    - Generates human-readable "Why You Match" reasons and a 1-to-1 comparison matrix.
 * ============================================================================
 */

/**
 * Loads default schemes from disk if none are provided to the engine.
 * @returns {Array} List of active schemes
 */
function loadDefaultSchemes() {
  try {
    const primaryPath = path.join(process.cwd(), 'server', 'data', 'schemes.json');
    const fallbackPath = path.join(process.cwd(), 'data', 'schemes.json');
    
    if (fs.existsSync(primaryPath)) {
      return JSON.parse(fs.readFileSync(primaryPath, 'utf-8'));
    }
    if (fs.existsSync(fallbackPath)) {
      return JSON.parse(fs.readFileSync(fallbackPath, 'utf-8'));
    }
  } catch (err) {
    console.error('[MatchingEngine] Error loading default schemes:', err.message);
  }
  return [];
}

/**
 * Calculates deterministic compatibility scores for all provided schemes against a user profile.
 * 
 * @param {Object} user - The applicant's profile data from the questionnaire
 * @param {Array} [schemes] - Optional list of schemes; defaults to active schemes database
 * @returns {Array} Ranked list of SchemeMatch objects (sorted descending by matchScore)
 */
export function calculateSchemeMatches(user, schemes = null) {
  if (!user) {
    return [];
  }

  // If schemes list was not provided, load the verified active repository
  const schemeCatalog = Array.isArray(schemes) && schemes.length > 0
    ? schemes
    : loadDefaultSchemes();

  const matches = [];

  for (const scheme of schemeCatalog) {
    let profileScore = 0;
    let businessScore = 0;
    let locationScore = 0;
    let supportScore = 0;

    const reasons = [];
    const checkpoints = [];
    const comparisonMatrix = [];

    // ====================================================
    // PILLAR 1: PROFILE COMPATIBILITY (Max 40 points)
    // ====================================================
    let profilePoints = 0;

    // Social category & demographic flags
    const isSCorST = user.socialCategory === 'SC' || user.socialCategory === 'ST';
    const isWoman = user.gender === 'Female';
    const isMinority = user.socialCategory === 'Minority';
    const isPwD = Boolean(user.disabilityStatus);

    // A. Disability-Specific Schemes (Divyangjan / NHFDC)
    if (scheme.disability_specific) {
      if (isPwD) {
        profilePoints += 15;
        reasons.push('Specifically designed for Persons with Disabilities (Divyangjan)');
        comparisonMatrix.push({
          field: 'Disability Status',
          userValue: 'Divyangjan / PwD (Benchmark >40%)',
          schemeRequirement: 'Exclusively for Persons with Disabilities',
          matched: true
        });
      } else {
        comparisonMatrix.push({
          field: 'Disability Status',
          userValue: 'General / No Disability Recorded',
          schemeRequirement: 'Requires 40%+ benchmark disability (UDID)',
          matched: false,
          note: 'Scheme requires benchmark disability'
        });
        checkpoints.push('Requires UDID Card or 40%+ disability certificate');
      }
    } else {
      // General or Targeted Social Category Matching (SC, ST, OBC, Minority, General)
      const eligibleCategories = Array.isArray(scheme.eligible_categories) ? scheme.eligible_categories : [];
      if (eligibleCategories.includes(user.socialCategory)) {
        profilePoints += 10;
        reasons.push(`Covers ${user.socialCategory} category entrepreneurs`);
        comparisonMatrix.push({
          field: 'Social Category',
          userValue: user.socialCategory,
          schemeRequirement: eligibleCategories.join(', '),
          matched: true
        });
      } else {
        comparisonMatrix.push({
          field: 'Social Category',
          userValue: user.socialCategory,
          schemeRequirement: eligibleCategories.join(', '),
          matched: false,
          note: 'Primary focus is on specified priority categories'
        });
      }
    }

    // B. Gender Targeting & Women Entrepreneur Priorities
    const eligibleGenders = Array.isArray(scheme.eligible_genders) ? scheme.eligible_genders : [];
    if (eligibleGenders.includes(user.gender || 'Prefer not to say')) {
      profilePoints += 10;
      if (isWoman && (scheme.id.includes('stand-up') || scheme.id.includes('tread') || scheme.id.includes('amys'))) {
        reasons.push('Special concessions / priority quota for Women Entrepreneurs');
        profilePoints += 5;
      }
      comparisonMatrix.push({
        field: 'Gender',
        userValue: user.gender || 'Not specified',
        schemeRequirement: eligibleGenders.join(', '),
        matched: true
      });
    } else {
      comparisonMatrix.push({
        field: 'Gender',
        userValue: user.gender || 'Not specified',
        schemeRequirement: eligibleGenders.join(', '),
        matched: false,
        note: 'Scheme prioritizes other gender categories'
      });
    }

    // C. Entrepreneur Status (Aspiring, New, Existing, Artisan)
    const eligibleStatuses = Array.isArray(scheme.eligible_statuses) ? scheme.eligible_statuses : [];
    if (eligibleStatuses.includes(user.currentStatus)) {
      profilePoints += 10;
      reasons.push(`Applicable to ${user.currentStatus}s`);
      comparisonMatrix.push({
        field: 'Entrepreneur Status',
        userValue: user.currentStatus,
        schemeRequirement: eligibleStatuses.join(', '),
        matched: true
      });
    } else {
      profilePoints += 4;
      comparisonMatrix.push({
        field: 'Entrepreneur Status',
        userValue: user.currentStatus,
        schemeRequirement: eligibleStatuses.join(', '),
        matched: false,
        note: 'Prioritized for specific entrepreneur phases'
      });
    }

    // D. Age Limit Criteria
    if (user.age) {
      const minAge = scheme.min_age || 18;
      const maxAge = scheme.max_age || 100;
      if (user.age >= minAge && user.age <= maxAge) {
        profilePoints += 5;
      } else {
        checkpoints.push(`Age limit requirement (${minAge}+ years)`);
      }
    } else {
      profilePoints += 5;
    }

    profileScore = Math.min(40, profilePoints);

    // ====================================================
    // PILLAR 2: BUSINESS COMPATIBILITY (Max 30 points)
    // ====================================================
    let businessPoints = 0;

    // A. Sector Matching
    const sectors = Array.isArray(scheme.applicable_sectors) ? scheme.applicable_sectors : ['ALL'];
    const sectorMatch = sectors.includes('ALL') || sectors.includes(user.businessSector);

    if (sectorMatch) {
      businessPoints += 12;
      reasons.push(`Directly supports your sector (${user.businessSector})`);
      comparisonMatrix.push({
        field: 'Business Sector',
        userValue: user.businessSector,
        schemeRequirement: sectors.includes('ALL') ? 'All Sectors (Mfg/Services/Retail)' : sectors.join(', '),
        matched: true
      });
    } else {
      businessPoints += 3;
      comparisonMatrix.push({
        field: 'Business Sector',
        userValue: user.businessSector,
        schemeRequirement: sectors.join(', '),
        matched: false,
        note: 'Scheme focuses on targeted industries'
      });
      checkpoints.push(`Verify sector classification under ${scheme.short_code}`);
    }

    // B. Business Stage Matching (Planning, Starting, Existing, Expanding)
    const eligibleStages = Array.isArray(scheme.eligible_stages) ? scheme.eligible_stages : [];
    if (eligibleStages.includes(user.businessStage)) {
      businessPoints += 10;
      reasons.push(`Valid for your business stage (${user.businessStage})`);
      comparisonMatrix.push({
        field: 'Business Stage',
        userValue: user.businessStage,
        schemeRequirement: eligibleStages.join(', '),
        matched: true
      });
    } else {
      businessPoints += 3;
      comparisonMatrix.push({
        field: 'Business Stage',
        userValue: user.businessStage,
        schemeRequirement: eligibleStages.join(', '),
        matched: false
      });
    }

    // C. Enterprise Classification (Micro, Small, Medium, Informal/Nano)
    const eligibleEnterpriseTypes = Array.isArray(scheme.eligible_enterprise_types) ? scheme.eligible_enterprise_types : [];
    if (eligibleEnterpriseTypes.includes(user.enterpriseType)) {
      businessPoints += 8;
      reasons.push(`Accepts ${user.enterpriseType} enterprises`);
      comparisonMatrix.push({
        field: 'Enterprise Type',
        userValue: user.enterpriseType,
        schemeRequirement: eligibleEnterpriseTypes.join(', '),
        matched: true
      });
    } else {
      businessPoints += 2;
      checkpoints.push('May require formal MSME Udyam classification');
      comparisonMatrix.push({
        field: 'Enterprise Type',
        userValue: user.enterpriseType,
        schemeRequirement: eligibleEnterpriseTypes.join(', '),
        matched: false,
        note: 'Formalisation or Udyam certificate may be required'
      });
    }

    businessScore = Math.min(30, businessPoints);

    // ====================================================
    // PILLAR 3: LOCATION COMPATIBILITY (Max 15 points)
    // ====================================================
    let locationPoints = 0;
    const applicableStates = Array.isArray(scheme.applicable_states) ? scheme.applicable_states : ['ALL'];
    const userOperationalState = user.businessState || user.state || '';
    const isStateApplicable = applicableStates.includes('ALL') || applicableStates.includes(userOperationalState);

    if (isStateApplicable) {
      locationPoints = 15;
      const stateName = userOperationalState || 'All India';
      reasons.push(`Available in your operational state (${stateName})`);
      comparisonMatrix.push({
        field: 'Location Applicability',
        userValue: `${user.district || user.businessDistrict || ''}, ${stateName}`.replace(/^, /, ''),
        schemeRequirement: applicableStates.includes('ALL') ? 'All-India Coverage (All States & UTs)' : applicableStates.join(', '),
        matched: true
      });
    } else {
      locationPoints = 0;
      comparisonMatrix.push({
        field: 'Location Applicability',
        userValue: userOperationalState || 'Not specified',
        schemeRequirement: applicableStates.join(', '),
        matched: false,
        note: 'Limited to specified states/regions'
      });
      checkpoints.push('Check if local district branch or state counterpart exists');
    }

    locationScore = locationPoints;

    // ====================================================
    // PILLAR 4: SUPPORT REQUIREMENT OVERLAP (Max 15 points)
    // ====================================================
    let supportPoints = 0;
    const userNeeds = Array.isArray(user.supportNeeds) ? user.supportNeeds : [];
    const schemeSupports = Array.isArray(scheme.support_types) ? scheme.support_types : [];
    const matchingNeeds = userNeeds.filter(need => schemeSupports.includes(need));

    if (matchingNeeds.length > 0) {
      const matchFraction = matchingNeeds.length / Math.max(1, userNeeds.length);
      supportPoints = Math.min(15, Math.round(matchFraction * 15) + (matchingNeeds.length >= 2 ? 4 : 2));
      supportPoints = Math.min(15, supportPoints);

      const formattedNeeds = matchingNeeds.map(n => n.replace(/_/g, ' ').toLowerCase()).join(', ');
      reasons.push(`Provides the support you requested: ${formattedNeeds}`);

      comparisonMatrix.push({
        field: 'Support Required',
        userValue: userNeeds.map(n => n.replace(/_/g, ' ')).join(', '),
        schemeRequirement: schemeSupports.map(n => n.replace(/_/g, ' ')).join(', '),
        matched: true
      });
    } else {
      supportPoints = 3; // baseline value
      comparisonMatrix.push({
        field: 'Support Required',
        userValue: userNeeds.map(n => n.replace(/_/g, ' ')).join(', '),
        schemeRequirement: schemeSupports.map(n => n.replace(/_/g, ' ')).join(', '),
        matched: false,
        note: 'Provides alternate valuable support'
      });
    }

    supportScore = supportPoints;

    // ====================================================
    // KNOCKOUT RULES & STRICT DISQUALIFIER PENALTIES
    // ====================================================
    // If an applicant does not meet core mandated statutory qualifications for a targeted scheme,
    // apply strict penalty multipliers to prevent misallocation of reserved affirmative funds.

    if (!isStateApplicable) {
      profileScore = Math.floor(profileScore * 0.4);
      businessScore = Math.floor(businessScore * 0.4);
    }
    if (scheme.disability_specific && !isPwD) {
      profileScore = Math.floor(profileScore * 0.2);
    }
    if (scheme.id.includes('nsfdc') && user.socialCategory !== 'SC') {
      profileScore = Math.floor(profileScore * 0.1);
    }
    if (scheme.id.includes('nstfdc') && user.socialCategory !== 'ST') {
      profileScore = Math.floor(profileScore * 0.1);
    }
    if (scheme.id.includes('nmdfc') && user.socialCategory !== 'Minority') {
      profileScore = Math.floor(profileScore * 0.1);
    }
    if (scheme.id.includes('tread') && user.gender !== 'Female') {
      profileScore = Math.floor(profileScore * 0.2);
    }
    if (scheme.id.includes('stand-up') && !isWoman && !isSCorST) {
      profileScore = Math.floor(profileScore * 0.2);
    }

    // Calculate total raw score and cap between 15% and 98%
    const totalRaw = profileScore + businessScore + locationScore + supportScore;
    const finalScore = Math.max(15, Math.min(98, totalRaw));

    // Match Confidence Threshold
    const matchConfidence = finalScore >= 75 ? 'MATCH' : 'POTENTIAL_MATCH';

    // If potential match with no checkpoints, add default branch guidance
    if (matchConfidence === 'POTENTIAL_MATCH' && checkpoints.length === 0) {
      checkpoints.push('Verify exact branch limits or quota availability in your district');
    }

    matches.push({
      scheme,
      matchScore: finalScore,
      matchConfidence,
      scoreBreakdown: {
        profileScore,
        businessScore,
        locationScore,
        supportScore
      },
      matchReasons: reasons.slice(0, 4),
      verificationCheckpoints: checkpoints.slice(0, 3),
      comparisonMatrix
    });
  }

  // Sort descending by highest matchScore
  matches.sort((a, b) => b.matchScore - a.matchScore);

  return matches;
}

export default {
  calculateSchemeMatches
};
