/**
 * ============================================================================
 * UDYAMSATHI GROWTH JOURNEY ENGINE
 * ============================================================================
 * 
 * What this module does:
 * ---------------------
 * This module takes the list of scheme matches generated for an entrepreneur and
 * arranges them into a clear, 5-stage chronological roadmap (from initial idea to
 * regional expansion).
 * 
 * Why this is important:
 * ---------------------
 * Applying for 10 government schemes at once can be overwhelming.
 * The Growth Journey tells the business owner:
 *   "First, get registered (START).
 *    Next, get your initial working capital (FUND).
 *    Then, buy your modern tools and get trained (BUILD).
 *    After that, sell on government portals and expos (GROW).
 *    Finally, unlock large credit guarantees and scale regionally (SCALE)."
 * 
 * The 5 Sequential Stages:
 * ------------------------
 * 1. START  - Registration, identity certificates & foundational setup
 * 2. FUND   - Concessional loans, margin subsidies & credit lines
 * 3. BUILD  - Toolkits, equipment modernization & skill certifications (EDP)
 * 4. GROW   - Market access, GeM onboarding & trade exhibitions
 * 5. SCALE  - High-value credit guarantees & regional expansion
 * ============================================================================
 */

/**
 * Standard definitions for each of the 5 growth stages.
 * Includes friendly titles, descriptive subtitles, visual icon keys, colors, and key milestones.
 */
export const STAGE_DEFINITIONS = {
  START: {
    id: 'START',
    title: '1. START',
    subtitle: 'Registration, Identity & Foundational Support',
    iconName: 'Sparkles',
    iconClass: 'bi-stars text-success',
    color: 'emerald',
    badgeClass: 'bg-success-subtle text-success border border-success-subtle',
    milestones: [
      'Obtain free Udyam / Udyam Assist Registration',
      'Open a dedicated Enterprise Bank Account',
      'Verify Artisan / Special Category certifications'
    ]
  },
  FUND: {
    id: 'FUND',
    title: '2. FUND',
    subtitle: 'Concessional Loans, Subsidies & Credit Guarantees',
    iconName: 'Coins',
    iconClass: 'bi-cash-coin text-warning',
    color: 'amber',
    badgeClass: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
    milestones: [
      'Prepare basic project profile / cost estimates',
      'Apply for collateral-free bank loans (MUDRA / SUIS / PMEGP)',
      'Lock-in government interest subsidies (4%-5%)'
    ]
  },
  BUILD: {
    id: 'BUILD',
    title: '3. BUILD',
    subtitle: 'Modern Machinery, Toolkits & Vocational Skills',
    iconName: 'Wrench',
    iconClass: 'bi-tools text-primary',
    color: 'indigo',
    badgeClass: 'bg-primary-subtle text-primary border border-primary-subtle',
    milestones: [
      'Claim ₹15,000 modern toolkit e-voucher or technology subsidies',
      'Complete certified Entrepreneurship Development Training (EDP)',
      'Upgrade production workspace & quality standards'
    ]
  },
  GROW: {
    id: 'GROW',
    title: '4. GROW',
    subtitle: 'Market Access, Exhibitions & Institutional Sales',
    iconName: 'TrendingUp',
    iconClass: 'bi-graph-up-arrow text-info',
    color: 'teal',
    badgeClass: 'bg-info-subtle text-info-emphasis border border-info-subtle',
    milestones: [
      'Onboard to Government e-Marketplace (GeM)',
      'Participate in national craft expos & buyer-seller meets',
      'Expand retail channels & digital invoicing'
    ]
  },
  SCALE: {
    id: 'SCALE',
    title: '5. SCALE',
    subtitle: 'Regional Expansion, Cluster Hubs & High-Value Credit',
    iconName: 'Rocket',
    iconClass: 'bi-rocket-takeoff text-purple',
    color: 'purple',
    badgeClass: 'bg-purple-subtle text-purple border border-purple-subtle',
    milestones: [
      'Unlock second-tranche expansion financing up to ₹1-5 Crore',
      'Establish regional distribution & institutional vendor supply',
      'Access specialized regional development funds (NEDFi / SIDBI)'
    ]
  }
};

/**
 * Builds a structured 5-stage growth journey from the user's matched schemes.
 * 
 * @param {Array} matches - Array of SchemeMatch objects produced by the matching engine
 * @returns {Array} List of 5 JourneyStage objects with top recommendations & action milestones
 */
export function buildGrowthJourney(matches = []) {
  const stages = [];
  const stagesOrder = ['START', 'FUND', 'BUILD', 'GROW', 'SCALE'];

  for (const stageKey of stagesOrder) {
    const def = STAGE_DEFINITIONS[stageKey];

    // Filter matches that fit this specific stage
    const matchingSchemes = matches.filter(m => {
      if (!m || !m.scheme) return false;
      const s = m.scheme;

      // 1. Direct growth_stage tag on the scheme definition
      if (s.growth_stage === stageKey) return true;

      // 2. Stage-specific scheme routing rules
      if (stageKey === 'START' && (s.id.includes('formal') || s.id.includes('vishwakarma') || s.id.includes('aspire'))) {
        return true;
      }
      if (stageKey === 'FUND' && (s.id.includes('mudra') || s.id.includes('stand-up') || s.id.includes('pmegp') || s.id.includes('nsfdc') || s.id.includes('nstfdc') || s.id.includes('nhfdc') || s.id.includes('cgtmse'))) {
        return true;
      }
      if (stageKey === 'BUILD' && (s.id.includes('sclcss') || s.id.includes('tread') || s.id.includes('vishwakarma'))) {
        return true;
      }
      if (stageKey === 'GROW' && (s.id.includes('nedfi') || s.id.includes('nmdfc') || s.id.includes('tread'))) {
        return true;
      }
      if (stageKey === 'SCALE' && (s.id.includes('cgtmse') || s.id.includes('nedfi') || s.id.includes('stand-up'))) {
        return true;
      }

      return false;
    });

    // Deduplicate schemes so the same scheme is not repeated in the same stage
    const uniqueSchemes = Array.from(new Set(matchingSchemes.map(s => s.scheme.id)))
      .map(id => matchingSchemes.find(s => s.scheme.id === id))
      .filter(Boolean);

    // Assemble the complete stage object
    stages.push({
      id: stageKey,
      title: def.title,
      subtitle: def.subtitle,
      iconName: def.iconName,
      iconClass: def.iconClass,
      color: def.color,
      badgeClass: def.badgeClass,
      schemes: uniqueSchemes.slice(0, 3), // Provide top 3 recommended schemes per stage
      milestones: def.milestones
    });
  }

  return stages;
}

export default {
  STAGE_DEFINITIONS,
  buildGrowthJourney
};
