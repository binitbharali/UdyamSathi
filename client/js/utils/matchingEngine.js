/**
 * Deterministic 100-Point Scheme Compatibility Calculator
 * Evaluates 4 Weighted Pillars:
 * 1. Social & Demographic Profile (40 pts)
 * 2. Business Stage, Sector & Size (30 pts)
 * 3. Location & State Applicability (15 pts)
 * 4. Support Needs & Objectives (15 pts)
 *
 * @param {object} user - User profile object
 * @param {Array} schemes - List of active schemes
 * @returns {Array} List of SchemeMatch objects sorted by matchScore descending
 */
export function calculateSchemeMatches(user, schemes = []) {
  if (!user || !Array.isArray(schemes)) return [];

  const matches = [];

  for (const scheme of schemes) {
    let profileScore = 0;
    let businessScore = 0;
    let locationScore = 0;
    let supportScore = 0;

    const reasons = [];
    const checkpoints = [];
    const comparisonMatrix = [];

    // ----------------------------------------------------
    // 1. PROFILE COMPATIBILITY (Max 40 points)
    // ----------------------------------------------------
    let profilePoints = 0;

    const isSCorST = user.socialCategory === 'SC' || user.socialCategory === 'ST';
    const isWoman = user.gender === 'Female';
    const isMinority = user.socialCategory === 'Minority';
    const isPwD = Boolean(user.disabilityStatus);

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
      const eligibleCats = Array.isArray(scheme.eligible_categories) ? scheme.eligible_categories : [];
      if (eligibleCats.includes(user.socialCategory)) {
        profilePoints += 10;
        reasons.push(`Covers ${user.socialCategory} category entrepreneurs`);
        comparisonMatrix.push({
          field: 'Social Category',
          userValue: user.socialCategory,
          schemeRequirement: eligibleCats.join(', '),
          matched: true
        });
      } else {
        comparisonMatrix.push({
          field: 'Social Category',
          userValue: user.socialCategory,
          schemeRequirement: eligibleCats.join(', '),
          matched: false,
          note: 'Primary focus is on specified priority categories'
        });
      }
    }

    // Gender targeting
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

    // Entrepreneur Status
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

    // Age criteria
    if (user.age) {
      if ((!scheme.min_age || user.age >= scheme.min_age) && (!scheme.max_age || user.age <= scheme.max_age)) {
        profilePoints += 5;
      } else {
        checkpoints.push(`Age limit requirement (${scheme.min_age || 18}+ years)`);
      }
    } else {
      profilePoints += 5;
    }

    profileScore = Math.min(40, profilePoints);

    // ----------------------------------------------------
    // 2. BUSINESS COMPATIBILITY (Max 30 points)
    // ----------------------------------------------------
    let businessPoints = 0;

    // Sector match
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

    // Stage match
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

    // Enterprise Type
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
      checkpoints.push(`May require formal MSME Udyam classification`);
      comparisonMatrix.push({
        field: 'Enterprise Type',
        userValue: user.enterpriseType,
        schemeRequirement: eligibleEnterpriseTypes.join(', '),
        matched: false,
        note: 'Formalisation or Udyam certificate may be required'
      });
    }

    businessScore = Math.min(30, businessPoints);

    // ----------------------------------------------------
    // 3. LOCATION COMPATIBILITY (Max 15 points)
    // ----------------------------------------------------
    let locationPoints = 0;
    const applicableStates = Array.isArray(scheme.applicable_states) ? scheme.applicable_states : ['ALL'];
    const isStateApplicable = applicableStates.includes('ALL') || 
      applicableStates.includes(user.businessState || user.state);

    if (isStateApplicable) {
      locationPoints = 15;
      const stateName = user.businessState || user.state || 'All India';
      reasons.push(`Available in your operational state (${stateName})`);
      comparisonMatrix.push({
        field: 'Location Applicability',
        userValue: `${user.district || user.businessDistrict || ''}, ${stateName}`,
        schemeRequirement: applicableStates.includes('ALL') ? 'All-India Coverage (All States & UTs)' : applicableStates.join(', '),
        matched: true
      });
    } else {
      locationPoints = 0;
      comparisonMatrix.push({
        field: 'Location Applicability',
        userValue: `${user.businessState || user.state}`,
        schemeRequirement: applicableStates.join(', '),
        matched: false,
        note: 'Limited to specified states/regions'
      });
      checkpoints.push(`Check if local district branch or state counterpart exists`);
    }

    locationScore = locationPoints;

    // ----------------------------------------------------
    // 4. SUPPORT REQUIREMENT OVERLAP (Max 15 points)
    // ----------------------------------------------------
    let supportPoints = 0;
    const userNeeds = Array.isArray(user.supportNeeds) ? user.supportNeeds : [];
    const schemeSupports = Array.isArray(scheme.support_types) ? scheme.support_types : [];
    const matchingNeeds = userNeeds.filter(need => schemeSupports.includes(need));

    if (matchingNeeds.length > 0) {
      const matchFraction = matchingNeeds.length / Math.max(1, userNeeds.length);
      supportPoints = Math.min(15, Math.round(matchFraction * 15) + (matchingNeeds.length >= 2 ? 4 : 2));
      supportPoints = Math.min(15, supportPoints);

      const formattedNeeds = matchingNeeds.map(n => n.replace('_', ' ').toLowerCase()).join(', ');
      reasons.push(`Provides the support you requested: ${formattedNeeds}`);

      comparisonMatrix.push({
        field: 'Support Required',
        userValue: userNeeds.map(n => n.replace('_', ' ')).join(', '),
        schemeRequirement: schemeSupports.map(n => n.replace('_', ' ')).join(', '),
        matched: true
      });
    } else {
      supportPoints = 3;
      comparisonMatrix.push({
        field: 'Support Required',
        userValue: userNeeds.map(n => n.replace('_', ' ')).join(', '),
        schemeRequirement: schemeSupports.map(n => n.replace('_', ' ')).join(', '),
        matched: false,
        note: 'Provides alternate valuable support'
      });
    }

    supportScore = supportPoints;

    // ----------------------------------------------------
    // TOTAL SCORE CALCULATION & PENALTIES
    // ----------------------------------------------------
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

    const totalRaw = profileScore + businessScore + locationScore + supportScore;
    const finalScore = Math.max(15, Math.min(98, totalRaw));

    // Confidence
    const matchConfidence = finalScore >= 75 ? 'HIGH_MATCH' : (finalScore >= 50 ? 'MEDIUM_MATCH' : 'LOW_MATCH');

    if (matchConfidence !== 'HIGH_MATCH' && checkpoints.length === 0) {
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

  // Sort descending by matchScore
  matches.sort((a, b) => b.matchScore - a.matchScore);

  return matches;
}
