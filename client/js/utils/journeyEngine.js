/**
 * Growth Journey Roadmap Engine
 * Organizes schemes across 5 sequential stages:
 * 1. START (Ideation & Registration)
 * 2. FUND (Concessional Credit & Subsidies)
 * 3. BUILD (Machinery & Skill Certifications)
 * 4. GROW (Market Access & GeM)
 * 5. SCALE (High-Value Guarantee & Regional Expansion)
 *
 * @param {Array} matches - Calculated SchemeMatch objects
 * @returns {Array} List of JourneyStage objects
 */
export function buildGrowthJourney(matches = []) {
  const stageDefinitions = {
    START: {
      title: '1. START',
      subtitle: 'Registration, Identity & Foundational Support',
      iconClass: 'bi-stars text-success',
      badgeClass: 'bg-success-subtle text-success border border-success-subtle',
      milestones: [
        'Obtain free Udyam / Udyam Assist Registration',
        'Open a dedicated Enterprise Bank Account',
        'Verify Artisan / Special Category certifications'
      ]
    },
    FUND: {
      title: '2. FUND',
      subtitle: 'Concessional Loans, Subsidies & Credit Guarantees',
      iconClass: 'bi-cash-coin text-warning',
      badgeClass: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
      milestones: [
        'Prepare basic project profile / cost estimates',
        'Apply for collateral-free bank loans (MUDRA / SUIS / PMEGP)',
        'Lock-in government interest subsidies (4%-5%)'
      ]
    },
    BUILD: {
      title: '3. BUILD',
      subtitle: 'Modern Machinery, Toolkits & Vocational Skills',
      iconClass: 'bi-tools text-primary',
      badgeClass: 'bg-primary-subtle text-primary border border-primary-subtle',
      milestones: [
        'Claim ₹15,000 modern toolkit e-voucher or technology subsidies',
        'Complete certified Entrepreneurship Development Training (EDP)',
        'Upgrade production workspace & quality standards'
      ]
    },
    GROW: {
      title: '4. GROW',
      subtitle: 'Market Access, Exhibitions & Institutional Sales',
      iconClass: 'bi-graph-up-arrow text-info',
      badgeClass: 'bg-info-subtle text-info-emphasis border border-info-subtle',
      milestones: [
        'Onboard to Government e-Marketplace (GeM)',
        'Participate in national craft expos & buyer-seller meets',
        'Expand retail channels & digital invoicing'
      ]
    },
    SCALE: {
      title: '5. SCALE',
      subtitle: 'Regional Expansion, Cluster Hubs & High-Value Credit',
      iconClass: 'bi-rocket-takeoff text-purple',
      badgeClass: 'bg-purple-subtle text-purple border border-purple-subtle',
      milestones: [
        'Unlock second-tranche expansion financing up to ₹1-5 Crore',
        'Establish regional distribution & institutional vendor supply',
        'Access specialized regional development funds (NEDFi / SIDBI)'
      ]
    }
  };

  const stages = [];
  const stagesOrder = ['START', 'FUND', 'BUILD', 'GROW', 'SCALE'];

  for (const stageKey of stagesOrder) {
    const def = stageDefinitions[stageKey];
    
    const matchingSchemes = matches.filter(m => {
      const s = m.scheme;
      if (s.growth_stage === stageKey) return true;
      if (stageKey === 'START' && (s.id.includes('formal') || s.id.includes('vishwakarma') || s.id.includes('aspire'))) return true;
      if (stageKey === 'FUND' && (s.id.includes('mudra') || s.id.includes('stand-up') || s.id.includes('pmegp') || s.id.includes('nsfdc') || s.id.includes('nstfdc') || s.id.includes('nhfdc') || s.id.includes('cgtmse'))) return true;
      if (stageKey === 'BUILD' && (s.id.includes('sclcss') || s.id.includes('tread') || s.id.includes('vishwakarma'))) return true;
      if (stageKey === 'GROW' && (s.id.includes('nedfi') || s.id.includes('nmdfc') || s.id.includes('tread'))) return true;
      if (stageKey === 'SCALE' && (s.id.includes('cgtmse') || s.id.includes('nedfi') || s.id.includes('stand-up'))) return true;
      return false;
    });

    const uniqueSchemes = Array.from(new Set(matchingSchemes.map(s => s.scheme.id)))
      .map(id => matchingSchemes.find(s => s.scheme.id === id));

    stages.push({
      id: stageKey,
      title: def.title,
      subtitle: def.subtitle,
      iconClass: def.iconClass,
      badgeClass: def.badgeClass,
      schemes: uniqueSchemes.slice(0, 3),
      milestones: def.milestones
    });
  }

  return stages;
}
