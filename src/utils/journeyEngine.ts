import { SchemeMatch, GrowthStage } from '../types';

export interface JourneyStage {
  id: GrowthStage;
  title: string;
  subtitle: string;
  iconName: string;
  color: string;
  schemes: SchemeMatch[];
  milestones: string[];
}

export function buildGrowthJourney(matches: SchemeMatch[]): JourneyStage[] {
  const stageDefinitions: { [key in GrowthStage]: { title: string; subtitle: string; iconName: string; color: string; milestones: string[] } } = {
    START: {
      title: '1. START',
      subtitle: 'Registration, Identity & Foundational Support',
      iconName: 'Sparkles',
      color: 'emerald',
      milestones: [
        'Obtain free Udyam / Udyam Assist Registration',
        'Open a dedicated Enterprise Bank Account',
        'Verify Artisan / Special Category certifications'
      ]
    },
    FUND: {
      title: '2. FUND',
      subtitle: 'Concessional Loans, Subsidies & Credit Guarantees',
      iconName: 'Coins',
      color: 'amber',
      milestones: [
        'Prepare basic project profile / cost estimates',
        'Apply for collateral-free bank loans (MUDRA / SUIS / PMEGP)',
        'Lock-in government interest subsidies (4%-5%)'
      ]
    },
    BUILD: {
      title: '3. BUILD',
      subtitle: 'Modern Machinery, Toolkits & Vocational Skills',
      iconName: 'Wrench',
      color: 'indigo',
      milestones: [
        'Claim ₹15,000 modern toolkit e-voucher or technology subsidies',
        'Complete certified Entrepreneurship Development Training (EDP)',
        'Upgrade production workspace & quality standards'
      ]
    },
    GROW: {
      title: '4. GROW',
      subtitle: 'Market Access, Exhibitions & Institutional Sales',
      iconName: 'TrendingUp',
      color: 'teal',
      milestones: [
        'Onboard to Government e-Marketplace (GeM)',
        'Participate in national craft expos & buyer-seller meets',
        'Expand retail channels & digital invoicing'
      ]
    },
    SCALE: {
      title: '5. SCALE',
      subtitle: 'Regional Expansion, Cluster Hubs & High-Value Credit',
      iconName: 'Rocket',
      color: 'purple',
      milestones: [
        'Unlock second-tranche expansion financing up to ₹1-5 Crore',
        'Establish regional distribution & institutional vendor supply',
        'Access specialized regional development funds (NEDFi / SIDBI)'
      ]
    }
  };

  const stages: JourneyStage[] = [];

  const stagesOrder: GrowthStage[] = ['START', 'FUND', 'BUILD', 'GROW', 'SCALE'];

  for (const stageKey of stagesOrder) {
    const def = stageDefinitions[stageKey];
    // Filter matches that fit this growth stage or have matching support types
    const matchingSchemes = matches.filter(m => {
      if (m.scheme.growth_stage === stageKey) return true;
      if (stageKey === 'START' && (m.scheme.id.includes('formal') || m.scheme.id.includes('vishwakarma') || m.scheme.id.includes('aspire'))) return true;
      if (stageKey === 'FUND' && (m.scheme.id.includes('mudra') || m.scheme.id.includes('stand-up') || m.scheme.id.includes('pmegp') || m.scheme.id.includes('nsfdc') || m.scheme.id.includes('nstfdc') || m.scheme.id.includes('nhfdc') || m.scheme.id.includes('cgtmse'))) return true;
      if (stageKey === 'BUILD' && (m.scheme.id.includes('sclcss') || m.scheme.id.includes('tread') || m.scheme.id.includes('vishwakarma'))) return true;
      if (stageKey === 'GROW' && (m.scheme.id.includes('nedfi') || m.scheme.id.includes('nmdfc') || m.scheme.id.includes('tread'))) return true;
      if (stageKey === 'SCALE' && (m.scheme.id.includes('cgtmse') || m.scheme.id.includes('nedfi') || m.scheme.id.includes('stand-up'))) return true;
      return false;
    });

    // Deduplicate schemes if they matched
    const uniqueSchemes = Array.from(new Set(matchingSchemes.map(s => s.scheme.id)))
      .map(id => matchingSchemes.find(s => s.scheme.id === id)!);

    // Only include stages if relevant or top recommendations exist
    stages.push({
      id: stageKey,
      title: def.title,
      subtitle: def.subtitle,
      iconName: def.iconName,
      color: def.color,
      schemes: uniqueSchemes.slice(0, 3),
      milestones: def.milestones
    });
  }

  return stages;
}
