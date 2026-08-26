export type Language = 'en' | 'hi' | 'as';

export type Gender = 'Female' | 'Male' | 'Transgender' | 'Prefer not to say';

export type SocialCategory = 'General' | 'OBC' | 'SC' | 'ST' | 'Minority';

export type EntrepreneurStatus = 
  | 'Aspiring entrepreneur'
  | 'New entrepreneur'
  | 'Existing entrepreneur'
  | 'Expanding entrepreneur';

export type BusinessStage = 'Planning' | 'Starting' | 'Existing' | 'Expanding';

export type BusinessSector = 
  | 'Manufacturing'
  | 'Retail'
  | 'Services'
  | 'Handicrafts'
  | 'Food processing'
  | 'Textile'
  | 'Tourism'
  | 'Technology'
  | 'Healthcare'
  | 'Education'
  | 'Construction'
  | 'Logistics'
  | 'Other';

export type EnterpriseType = 
  | 'Micro'
  | 'Small'
  | 'Medium'
  | 'Startup'
  | 'Informal / unregistered'
  | 'Other';

export type TurnoverRange = 
  | '< ₹5 Lakhs'
  | '₹5L - ₹25 Lakhs'
  | '₹25L - ₹1 Crore'
  | '₹1 Cr - ₹5 Crore'
  | '> ₹5 Crore';

export type SupportNeed = 
  | 'FUNDING'
  | 'LOANS_CREDIT'
  | 'BUSINESS_EXPANSION'
  | 'TRAINING_SKILLS'
  | 'DIGITALISATION'
  | 'EQUIPMENT_INFRASTRUCTURE'
  | 'MARKET_ACCESS'
  | 'SUBSIDIES'
  | 'EXPORT_SUPPORT'
  | 'INNOVATION'
  | 'EMPLOYMENT_SUPPORT'
  | 'BUSINESS_FORMALISATION';

export type BusinessChallenge = 
  | 'Lack of capital'
  | 'Difficulty getting credit'
  | 'Lack of equipment'
  | 'Lack of skills'
  | 'Finding customers'
  | 'Marketing'
  | 'Digital technology'
  | 'Business registration'
  | 'Expansion'
  | 'Market access'
  | 'Finding workers'
  | 'Other';

export interface UserProfile {
  // Step 1: About You
  age?: number;
  gender?: Gender;
  state: string;
  district: string;
  socialCategory: SocialCategory;
  disabilityStatus: boolean;
  education?: string;
  currentStatus: EntrepreneurStatus;

  // Step 2: Your Business
  businessStage: BusinessStage;
  businessSector: BusinessSector;
  businessState: string;
  businessDistrict: string;
  enterpriseType: EnterpriseType;
  businessAgeYears?: number;
  annualTurnover: TurnoverRange;

  // Step 3: What do you need?
  supportNeeds: SupportNeed[];

  // Step 4: Biggest challenges
  challenges: BusinessChallenge[];
}

export type GrowthStage = 'START' | 'FUND' | 'BUILD' | 'GROW' | 'SCALE';

export type DeadlineStatus = 'OPEN' | 'CLOSING_SOON' | 'APPROACHING' | 'NOT_SPECIFIED';

export type SchemeStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED';

export type VerificationStatus = 'VERIFIED' | 'NEEDS_VERIFICATION' | 'OUTDATED';

export interface SchemeDocument {
  id: string;
  name: string;
  isMandatory: boolean;
  purpose: string;
  issuingAuthority?: string;
  tips?: string;
}

export interface ApplicationStep {
  stepNumber: number;
  title: string;
  description: string;
  timeEstimate?: string;
  channel: 'Online Portal' | 'Bank Branch' | 'District Industry Centre (DIC)' | 'Common Service Centre (CSC)';
  actionUrl?: string;
}

export interface SchemeVersionHistory {
  version: number;
  updatedDate: string;
  updatedBy: string;
  changesSummary: string;
  changedFields?: string[];
}

export interface Scheme {
  id: string;
  official_name: string;
  short_code: string;
  ministry_department: string;
  description: string;
  target_beneficiaries: string[];
  
  // Status & Control
  status?: SchemeStatus; // ACTIVE, DRAFT, ARCHIVED (default: ACTIVE)
  verification_status?: VerificationStatus; // VERIFIED, NEEDS_VERIFICATION, OUTDATED
  verified_by?: string;
  version?: number;
  version_history?: SchemeVersionHistory[];
  updated_at?: string;
  created_at?: string;
  
  // Detailed Eligibility Rules
  eligible_statuses: EntrepreneurStatus[];
  eligible_stages: BusinessStage[];
  eligible_genders: Gender[];
  eligible_categories: SocialCategory[];
  disability_specific: boolean;
  min_age?: number;
  max_age?: number;
  applicable_states: string[]; // ['ALL'] or state names
  applicable_sectors: BusinessSector[] | ['ALL'];
  eligible_enterprise_types: EnterpriseType[];
  max_turnover_limit?: string;
  
  // Support & Benefits
  support_types: SupportNeed[];
  benefits_summary: string;
  detailed_benefits: string[];
  subsidy_percentage?: string;
  max_loan_amount?: string;
  interest_subvention?: string;
  
  // Requirements & Roadmap
  documents: SchemeDocument[];
  application_roadmap: ApplicationStep[];
  
  // Verification & Official Links
  official_source: string;
  official_application_url: string;
  deadline_status: DeadlineStatus;
  deadline_text?: string;
  last_verified: string;
  
  // Growth classification
  growth_stage: GrowthStage;
  tags: string[];
}

export interface AuditLogEntry {
  id: string;
  action: 'SCHEME_CREATED' | 'SCHEME_UPDATED' | 'SCHEME_ARCHIVED' | 'SCHEME_RESTORED' | 'SCHEMES_IMPORTED' | 'SCHEME_DRAFTED' | 'STATUS_CHANGED';
  schemeId?: string;
  schemeName?: string;
  details: string;
  timestamp: string;
  adminUser: string;
  changedFields?: string[];
  previousValues?: Record<string, any>;
  newValues?: Record<string, any>;
}

export interface AdminStats {
  totalSchemes: number;
  activeSchemes: number;
  draftSchemes: number;
  archivedSchemes: number;
  needsVerification: number;
  verifiedSchemes: number;
  outdatedSchemes: number;
  lastUpdated: string;
  totalSectorsCovered: number;
  totalCategoriesCovered: number;
}

export interface ComparisonItem {
  field: string;
  userValue: string;
  schemeRequirement: string;
  matched: boolean;
  note?: string;
}

export interface SchemeMatch {
  scheme: Scheme;
  matchScore: number; // 0 to 100
  matchConfidence: 'MATCH' | 'POTENTIAL_MATCH';
  scoreBreakdown: {
    profileScore: number; // 40% weight
    businessScore: number; // 30% weight
    locationScore: number; // 15% weight
    supportScore: number; // 15% weight
  };
  matchReasons: string[];
  verificationCheckpoints: string[];
  comparisonMatrix: ComparisonItem[];
}

export interface ReadinessDimension {
  score: number;
  max: number;
  label: string;
  tip: string;
}

export interface ReadinessScore {
  overall: number; // 0 to 100
  dimensions: {
    formalisation: ReadinessDimension;
    financialReadiness: ReadinessDimension;
    digitalReadiness: ReadinessDimension;
    skillsReadiness: ReadinessDimension;
    marketReadiness: ReadinessDimension;
  };
  recommendations: string[];
}

export interface SavedSchemeItem {
  schemeId: string;
  savedAt: string;
  notes?: string;
}

export interface DocumentChecklistState {
  [schemeId: string]: {
    [docId: string]: boolean;
  };
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedPrompts?: string[];
  relatedSchemeId?: string;
}
