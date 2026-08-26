import { Scheme } from '../types';

export const SCHEMES_DATABASE: Scheme[] = [
  {
    id: 'stand-up-india',
    official_name: 'Stand-Up India Scheme (SUIS)',
    short_code: 'SUIS',
    ministry_department: 'Ministry of Finance / SIDBI & Department of Financial Services',
    description: 'Facilitates bank loans between ₹10 Lakh and ₹1 Crore to at least one Scheduled Caste (SC) or Scheduled Tribe (ST) borrower and at least one woman borrower per bank branch for setting up a greenfield enterprise.',
    target_beneficiaries: [
      'Women Entrepreneurs (All categories)',
      'Scheduled Caste (SC) Entrepreneurs',
      'Scheduled Tribe (ST) Entrepreneurs',
      'First-generation & Greenfield Business Owners'
    ],
    eligible_statuses: ['Aspiring entrepreneur', 'New entrepreneur', 'Existing entrepreneur', 'Expanding entrepreneur'],
    eligible_stages: ['Planning', 'Starting', 'Existing', 'Expanding'],
    eligible_genders: ['Female', 'Male', 'Transgender'], // Male eligible if SC/ST
    eligible_categories: ['SC', 'ST', 'General', 'OBC', 'Minority'], // General/OBC/Minority eligible if Female
    disability_specific: false,
    min_age: 18,
    applicable_states: ['ALL'],
    applicable_sectors: ['Manufacturing', 'Services', 'Retail', 'Handicrafts', 'Food processing', 'Textile', 'Tourism', 'Technology', 'Healthcare', 'Education', 'Construction', 'Logistics', 'Other'],
    eligible_enterprise_types: ['Micro', 'Small', 'Medium', 'Startup', 'Informal / unregistered'],
    support_types: ['FUNDING', 'LOANS_CREDIT', 'BUSINESS_EXPANSION', 'EQUIPMENT_INFRASTRUCTURE'],
    max_loan_amount: '₹10 Lakh to ₹100 Lakhs (₹1 Crore)',
    interest_subvention: 'Lowest applicable rate of the bank for that category (Base Rate / MCLR + 3% + tenor premium)',
    benefits_summary: 'Composite loan (term loan + working capital) of ₹10 Lakh to ₹1 Crore for manufacturing, services, agri-allied, or trading greenfield projects.',
    detailed_benefits: [
      'Bank credit between ₹10 Lakhs and ₹100 Lakhs covering up to 85% of total project cost.',
      'Margin money requirement is only 15% (can be converged with eligible state/central subsidies).',
      'Repayable in up to 7 years with a maximum moratorium period of 18 months.',
      'Handholding support provided through SIDBI Standupmitra portal for project reports, skilling, and mentor networks.'
    ],
    documents: [
      { id: 'doc-identity', name: 'Identity Proof (Aadhaar Card / Voter ID / Passport)', isMandatory: true, purpose: 'KYC and identity verification', issuingAuthority: 'Govt of India (UIDAI / Election Commission)' },
      { id: 'doc-address', name: 'Proof of Residence (Electricity Bill / Ration Card / Aadhaar)', isMandatory: true, purpose: 'Local address verification' },
      { id: 'doc-caste', name: 'Caste Certificate (for SC / ST applicants)', isMandatory: false, purpose: 'Category verification (Mandatory for male SC/ST applicants; not required for general women applicants)', issuingAuthority: 'District Revenue Authority / Tehsildar' },
      { id: 'doc-project-report', name: 'Detailed Project Report (DPR) / Business Plan', isMandatory: true, purpose: 'Technical feasibility and financial viability of the enterprise', tips: 'Can be generated via StandUpMitra DPR templates' },
      { id: 'doc-premises', name: 'Proof of Business Premises (Rent agreement / Ownership deed / Allotment letter)', isMandatory: true, purpose: 'Physical verification of the enterprise' },
      { id: 'doc-pan', name: 'PAN Card (Individual and Enterprise if formed)', isMandatory: true, purpose: 'Tax identity and credit bureau evaluation', issuingAuthority: 'Income Tax Department' }
    ],
    application_roadmap: [
      { stepNumber: 1, title: 'Confirm Category & Greenfield Status', description: 'Ensure the applicant is a Woman or SC/ST individual, and the venture is a first-time setup (greenfield) in manufacturing, services, or trading.', channel: 'Online Portal' },
      { stepNumber: 2, title: 'Prepare Detailed Project Report (DPR)', description: 'Draft the project proposal detailing machinery requirements, working capital estimates, and estimated revenue for 3-5 years.', channel: 'Online Portal' },
      { stepNumber: 3, title: 'Register on StandUpMitra Portal', description: 'Fill the common application form on standupmitra.in and select preferred Lead Bank branch in your district.', channel: 'Online Portal', actionUrl: 'https://www.standupmitra.in' },
      { stepNumber: 4, title: 'Bank Branch Evaluation & Sanction', description: 'The designated bank manager reviews the DPR, conducts field inspection of premises, and issues loan sanction letter.', channel: 'Bank Branch' },
      { stepNumber: 5, title: 'Disbursement & Working Capital Issuance', description: 'Loan amount disbursed against machinery invoices; RuPay debit card issued for working capital overdraft limit.', channel: 'Bank Branch' }
    ],
    official_source: 'Department of Financial Services & Small Industries Development Bank of India (SIDBI)',
    official_application_url: 'https://www.standupmitra.in',
    deadline_status: 'OPEN',
    deadline_text: 'Active nationwide scheme under Government of India DFS mandate (extended through 2026).',
    last_verified: 'August 2026',
    growth_stage: 'FUND',
    tags: ['Women Entrepreneurs', 'SC/ST', 'Bank Loan', 'Greenfield', 'SIDBI']
  },
  {
    id: 'pm-vishwakarma',
    official_name: 'PM Vishwakarma Scheme',
    short_code: 'PM-VISHWAKARMA',
    ministry_department: 'Ministry of Micro, Small and Medium Enterprises (MSME)',
    description: 'Central sector scheme to provide end-to-end holistic support to traditional artisans and craftspeople engaged in 18 traditional trades with hands and tools.',
    target_beneficiaries: [
      'Artisans & Traditional Craftspeople (18 designated trades)',
      'Carpenters (Suthar), Blacksmiths (Lohar), Goldsmiths (Sonar), Potters (Kumhaar), Sculptors (Moortikar)',
      'Cobblers (Charmakar), Masons (Rajmistri), Basket/Mat/Broom makers, Doll & Toy makers',
      'Barbers (Naai), Garland makers (Malakaar), Washermen (Dhobi), Tailors (Darzi), Fishing Net makers',
      'Rural & Semi-urban Micro Artisans'
    ],
    eligible_statuses: ['Aspiring entrepreneur', 'New entrepreneur', 'Existing entrepreneur', 'Expanding entrepreneur'],
    eligible_stages: ['Planning', 'Starting', 'Existing', 'Expanding'],
    eligible_genders: ['Female', 'Male', 'Transgender'],
    eligible_categories: ['General', 'OBC', 'SC', 'ST', 'Minority'],
    disability_specific: false,
    min_age: 18,
    applicable_states: ['ALL'],
    applicable_sectors: ['Handicrafts', 'Textile', 'Manufacturing', 'Services', 'Construction', 'Other'],
    eligible_enterprise_types: ['Micro', 'Informal / unregistered'],
    support_types: ['FUNDING', 'LOANS_CREDIT', 'TRAINING_SKILLS', 'EQUIPMENT_INFRASTRUCTURE', 'DIGITALISATION', 'MARKET_ACCESS', 'SUBSIDIES'],
    max_loan_amount: 'Up to ₹3,00,000 (₹1 Lakh in Tranche 1, ₹2 Lakhs in Tranche 2)',
    interest_subvention: 'Concessional interest rate of only 5% with 8% GOI interest subvention',
    subsidy_percentage: '100% grant for Toolkit (₹15,000 e-voucher) + ₹500/day skill training stipend',
    benefits_summary: 'PM Vishwakarma Certificate & ID Card, ₹15,000 toolkit e-voucher, collateral-free enterprise loan up to ₹3 Lakh @ 5%, ₹500/day training stipend, and digital transaction incentives.',
    detailed_benefits: [
      'Recognition: Issuance of official PM Vishwakarma Certificate and Digital ID Card.',
      'Skill Upgradation: 5-7 days basic skilling (40 hours) & 15+ days advanced training with ₹500 daily stipend.',
      'Toolkit Incentive: ₹15,000 financial incentive in the form of e-vouchers for purchasing modern toolkits.',
      'Credit Support: Collateral-free enterprise development loans: Tranche 1 (₹1,00,000 @ 5% for 18 months), Tranche 2 (₹2,00,000 @ 5% for 30 months).',
      'Digital Incentive: ₹1 per digital transaction up to 100 transactions per month.',
      'Marketing Support: National branding, onboarded to GeM portal, and quality certification.'
    ],
    documents: [
      { id: 'doc-aadhaar-mobile', name: 'Aadhaar Card with linked active Mobile Number', isMandatory: true, purpose: 'Biometric verification on CSC portal' },
      { id: 'doc-bank-passbook', name: 'Bank Account Passbook / Statement', isMandatory: true, purpose: 'Direct Benefit Transfer (DBT) of training stipend and loan disbursement' },
      { id: 'doc-ration-card', name: 'Ration Card / Family Declaration', isMandatory: true, purpose: 'Ensuring only one member per family avails the primary benefit' },
      { id: 'doc-trade-proof', name: 'Declaration of Self-Employment in one of the 18 eligible trades', isMandatory: true, purpose: 'Gram Panchayat / Urban Local Body verification' }
    ],
    application_roadmap: [
      { stepNumber: 1, title: 'Visit Local CSC (Common Service Centre)', description: 'Visit your nearest Village CSC or register online with Aadhaar biometric authentication.', channel: 'Common Service Centre (CSC)', actionUrl: 'https://pmvishwakarma.gov.in' },
      { stepNumber: 2, title: 'Three-Stage Verification', description: 'Application verified by: (1) Gram Panchayat Head / ULB Executive, (2) District Implementation Committee, (3) Screening Committee.', channel: 'District Industry Centre (DIC)' },
      { stepNumber: 3, title: 'Basic Skill Training & Certification', description: 'Undergo 5-7 days basic skilling at MSME-DI/ITI with ₹500/day stipend; receive Vishwakarma ID card.', channel: 'District Industry Centre (DIC)' },
      { stepNumber: 4, title: 'Toolkit e-Voucher & First Loan Tranche', description: 'Receive ₹15,000 e-voucher for modern tools, followed by eligibility for ₹1 Lakh loan @ 5% interest.', channel: 'Bank Branch' },
      { stepNumber: 5, title: 'Scale to Advanced Tranche & Market Linkage', description: 'After successful repayment of Tranche 1, unlock ₹2 Lakh Tranche 2 and GeM marketplace onboarding.', channel: 'Online Portal' }
    ],
    official_source: 'Ministry of Micro, Small & Medium Enterprises (MSME)',
    official_application_url: 'https://pmvishwakarma.gov.in',
    deadline_status: 'OPEN',
    deadline_text: 'Open enrollment nationwide across all Gram Panchayats and Urban Local Bodies.',
    last_verified: 'August 2026',
    growth_stage: 'START',
    tags: ['Artisans', 'Craftspeople', 'Vishwakarma', 'Skill Stipend', '5% Loan', 'Toolkit Grant']
  },
  {
    id: 'pmegp-subsidy',
    official_name: "Prime Minister's Employment Generation Programme (PMEGP)",
    short_code: 'PMEGP',
    ministry_department: 'Ministry of MSME / Khadi and Village Industries Commission (KVIC)',
    description: 'Credit-linked subsidy programme to generate continuous employment in non-farm sectors by setting up micro-enterprises in manufacturing and services.',
    target_beneficiaries: [
      'Micro Enterprises (New setup & expansion)',
      'Women Entrepreneurs (Rural & Urban)',
      'SC / ST / OBC / Minorities / PwD / Ex-Servicemen (Special Categories)',
      'Rural & Semi-Urban Entrepreneurs'
    ],
    eligible_statuses: ['Aspiring entrepreneur', 'New entrepreneur', 'Existing entrepreneur', 'Expanding entrepreneur'],
    eligible_stages: ['Planning', 'Starting', 'Existing', 'Expanding'],
    eligible_genders: ['Female', 'Male', 'Transgender'],
    eligible_categories: ['SC', 'ST', 'OBC', 'Minority', 'General'],
    disability_specific: false,
    min_age: 18,
    applicable_states: ['ALL'],
    applicable_sectors: ['Manufacturing', 'Services', 'Handicrafts', 'Food processing', 'Textile', 'Tourism', 'Technology', 'Healthcare', 'Education', 'Construction', 'Logistics', 'Other'],
    eligible_enterprise_types: ['Micro', 'Small', 'Informal / unregistered'],
    support_types: ['FUNDING', 'LOANS_CREDIT', 'SUBSIDIES', 'BUSINESS_EXPANSION', 'EQUIPMENT_INFRASTRUCTURE'],
    max_loan_amount: 'Manufacturing: Up to ₹50 Lakhs | Services: Up to ₹20 Lakhs (Expansion: up to ₹1 Crore)',
    subsidy_percentage: 'Special Categories (SC/ST/OBC/Women/PwD/Minorities): 35% in Rural, 25% in Urban | General: 25% in Rural, 15% in Urban',
    benefits_summary: 'Up to 35% Government Capital Subsidy (Margin Money) on bank loans up to ₹50 Lakhs for manufacturing and ₹20 Lakhs for service units.',
    detailed_benefits: [
      'Non-refundable Government Capital Subsidy of 25% to 35% for special category beneficiaries (SC, ST, OBC, Women, PwD, Minorities).',
      'Own contribution is merely 5% of project cost for special categories (10% for general category).',
      'Balance project cost (90% to 95%) is funded by commercial banks as term loan & working capital.',
      'Second loan up to ₹1 Crore for existing well-performing PMEGP/MUDRA units with 15-20% subsidy.'
    ],
    documents: [
      { id: 'doc-aadhaar', name: 'Aadhaar Card & PAN Card', isMandatory: true, purpose: 'Primary KYC identification' },
      { id: 'doc-caste-special', name: 'Special Category Certificate (SC/ST/OBC/Disability/Ex-Servicemen)', isMandatory: false, purpose: 'Claiming higher 35% rural or 25% urban subsidy rate' },
      { id: 'doc-edu-8th', name: 'Educational Qualification Certificate (8th Pass minimum for projects >₹10L Mfg / >₹5L Svc)', isMandatory: true, purpose: 'Statutory eligibility check for large projects' },
      { id: 'doc-project-report-pmegp', name: 'Project Profile / Cost Estimate Sheet', isMandatory: true, purpose: 'Assessment of capital expenditure and working capital requirements' },
      { id: 'doc-rural-cert', name: 'Rural Area Certificate from Gram Panchayat (for rural subsidy claim)', isMandatory: false, purpose: '35% subsidy verification' }
    ],
    application_roadmap: [
      { stepNumber: 1, title: 'Submit Online Application on KVIC Portal', description: 'Select sponsoring agency (KVIC, KVIB, or DIC) and fill entrepreneur profile with project cost estimates.', channel: 'Online Portal', actionUrl: 'https://www.kviconline.gov.in/pmegpeportal' },
      { stepNumber: 2, title: 'District Level Task Force Committee (DLTFC) Review', description: 'The DLTFC committee reviews the application and forwards recommended applications directly to the selected financing bank.', channel: 'District Industry Centre (DIC)' },
      { stepNumber: 3, title: 'Bank Credit Appraisal & Sanction', description: 'Bank inspects viability, sanctions loan, and collects 5% own contribution.', channel: 'Bank Branch' },
      { stepNumber: 4, title: 'Mandatory EDP (Entrepreneurship Development Training)', description: 'Complete online/offline 5 to 10-day EDP training via Udyami portal or local RSETI.', channel: 'Online Portal' },
      { stepNumber: 5, title: 'Disbursement & Subsidy Lock-in', description: 'Subsidy kept in Margin Money TDR account for 3 years, adjusted upon successful enterprise continuity.', channel: 'Bank Branch' }
    ],
    official_source: 'Khadi and Village Industries Commission (KVIC) & Ministry of MSME',
    official_application_url: 'https://www.kviconline.gov.in/pmegpeportal',
    deadline_status: 'OPEN',
    deadline_text: 'Applications accepted year-round via the PMEGP e-Portal.',
    last_verified: 'August 2026',
    growth_stage: 'FUND',
    tags: ['Subsidy 35%', 'PMEGP', 'KVIC', 'Micro Enterprise', 'Women & SC/ST Priority']
  },
  {
    id: 'pm-mudra-yojana',
    official_name: 'Pradhan Mantri MUDRA Yojana (PMMY)',
    short_code: 'PMMY',
    ministry_department: 'Ministry of Finance / National Credit Guarantee Trustee Company (NCGTC)',
    description: 'Provides collateral-free institutional loans up to ₹20 Lakhs to non-corporate, non-farm micro and small enterprises across Shishu, Kishore, and Tarun tiers.',
    target_beneficiaries: [
      'Micro Enterprises & Petty Retailers',
      'Artisans, Vendors, Food stalls, Service providers',
      'Women Entrepreneurs (Mudra Mahila Udyami)',
      'SC/ST/OBC Micro-business Owners',
      'Small scale transport operators & repair shops'
    ],
    eligible_statuses: ['Aspiring entrepreneur', 'New entrepreneur', 'Existing entrepreneur', 'Expanding entrepreneur'],
    eligible_stages: ['Planning', 'Starting', 'Existing', 'Expanding'],
    eligible_genders: ['Female', 'Male', 'Transgender'],
    eligible_categories: ['General', 'OBC', 'SC', 'ST', 'Minority'],
    disability_specific: false,
    min_age: 18,
    applicable_states: ['ALL'],
    applicable_sectors: ['Retail', 'Services', 'Manufacturing', 'Handicrafts', 'Food processing', 'Textile', 'Tourism', 'Technology', 'Healthcare', 'Education', 'Construction', 'Logistics', 'Other'],
    eligible_enterprise_types: ['Micro', 'Small', 'Informal / unregistered'],
    support_types: ['LOANS_CREDIT', 'FUNDING', 'BUSINESS_EXPANSION', 'EQUIPMENT_INFRASTRUCTURE'],
    max_loan_amount: 'Shishu: Up to ₹50,000 | Kishore: ₹50,001 to ₹5 Lakhs | Tarun: ₹5 Lakhs to ₹20 Lakhs',
    benefits_summary: '100% Collateral-free bank loans up to ₹20 Lakhs with zero processing fees for Shishu loans and affordable interest rates.',
    detailed_benefits: [
      'No collateral security or third-party guarantor required by any commercial bank, RRB, or MFI.',
      'Three progressive stages tailored to business growth: Shishu (up to ₹50K), Kishore (₹50K-₹5L), Tarun/Tarun Plus (up to ₹20L).',
      'Mudra Card (prepaid debit card) provided for flexible working capital withdrawals and interest calculation on daily usage.',
      'Nominal interest rates with dedicated concessions for women micro-borrowers.'
    ],
    documents: [
      { id: 'doc-mudra-kyc', name: 'Identity and Address Proof (Aadhaar / Voter Card)', isMandatory: true, purpose: 'KYC registration' },
      { id: 'doc-mudra-biz-proof', name: 'Proof of Business (Udyam Registration / Trade License / Shop Act / Self-declaration)', isMandatory: false, purpose: 'Proof of micro-enterprise activity' },
      { id: 'doc-mudra-bank-stmt', name: 'Bank Statement of last 6 months', isMandatory: true, purpose: 'Assessing cash flows' },
      { id: 'doc-mudra-quotation', name: 'Quotation of Machinery / Items to be purchased', isMandatory: false, purpose: 'Required for Kishore and Tarun term loan disbursements' }
    ],
    application_roadmap: [
      { stepNumber: 1, title: 'Determine MUDRA Loan Category', description: 'Choose Shishu (up to ₹50,000 for starting), Kishore (₹50k-5L for tooling), or Tarun (up to ₹20L for scaling).', channel: 'Online Portal' },
      { stepNumber: 2, title: 'Apply on JanSamarth or Bank Branch', description: 'Fill the single-page application on jansamarth.in or directly approach your nearest public/private bank branch.', channel: 'Online Portal', actionUrl: 'https://www.jansamarth.in' },
      { stepNumber: 3, title: 'Bank Appraisal & Verification', description: 'Bank evaluates business viability without demanding physical mortgage security.', channel: 'Bank Branch' },
      { stepNumber: 4, title: 'Disbursement & MUDRA Card Issuance', description: 'Loan credited to account and MUDRA RuPay card issued for hassle-free daily withdrawals.', channel: 'Bank Branch' }
    ],
    official_source: 'MUDRA (Micro Units Development & Refinance Agency Ltd) & Department of Financial Services',
    official_application_url: 'https://www.mudra.org.in',
    deadline_status: 'OPEN',
    deadline_text: 'Open continuous facility available through all scheduled banks, RRBs, and NBFC-MFIs.',
    last_verified: 'August 2026',
    growth_stage: 'FUND',
    tags: ['MUDRA', 'Collateral-free', 'Micro Loans', 'Shishu Kishore Tarun', 'JanSamarth']
  },
  {
    id: 'nsfdc-sc-entrepreneur',
    official_name: 'NSFDC Term Loan & Micro Credit Scheme for SC Entrepreneurs',
    short_code: 'NSFDC-TL',
    ministry_department: 'Ministry of Social Justice and Empowerment / NSFDC',
    description: 'Concessional credit and equity assistance to Scheduled Caste entrepreneurs for setting up income-generating viable units up to ₹50 Lakhs.',
    target_beneficiaries: [
      'Scheduled Caste (SC) Entrepreneurs',
      'SC Women (Mahila Samriddhi Yojana under NSFDC)',
      'SC Youth seeking self-employment in manufacturing and service sectors'
    ],
    eligible_statuses: ['Aspiring entrepreneur', 'New entrepreneur', 'Existing entrepreneur', 'Expanding entrepreneur'],
    eligible_stages: ['Planning', 'Starting', 'Existing', 'Expanding'],
    eligible_genders: ['Female', 'Male', 'Transgender'],
    eligible_categories: ['SC'],
    disability_specific: false,
    min_age: 18,
    applicable_states: ['ALL'],
    applicable_sectors: ['Manufacturing', 'Services', 'Retail', 'Handicrafts', 'Food processing', 'Textile', 'Tourism', 'Technology', 'Healthcare', 'Education', 'Construction', 'Logistics', 'Other'],
    eligible_enterprise_types: ['Micro', 'Small', 'Informal / unregistered'],
    support_types: ['FUNDING', 'LOANS_CREDIT', 'SUBSIDIES', 'TRAINING_SKILLS', 'EQUIPMENT_INFRASTRUCTURE'],
    max_loan_amount: 'Up to ₹50 Lakhs (Unit cost up to ₹50L with 90-95% NSFDC loan share)',
    interest_subvention: 'Extremely concessional interest rate: 4% to 8% p.a. (Mahila Samriddhi: 4% p.a.)',
    benefits_summary: 'Up to 95% project financing at low 4% to 8% annual interest rate for Scheduled Caste entrepreneurs.',
    detailed_benefits: [
      'NSFDC finances up to 90% to 95% of total project cost for SC micro and small enterprises.',
      'Subsidized annual interest rates: 4% p.a. for women micro-entrepreneurs and 6-8% p.a. for general SC term loans.',
      'Repayment tenure extended up to 5 to 10 years with comfortable moratorium up to 12 months.',
      'Skill development training fully sponsored with monthly stipend.'
    ],
    documents: [
      { id: 'doc-nsfdc-caste', name: 'SC Caste Certificate issued by Competent Authority', isMandatory: true, purpose: 'Statutory verification of SC category', issuingAuthority: 'Tehsildar / District Magistrate' },
      { id: 'doc-nsfdc-income', name: 'Annual Family Income Certificate', isMandatory: true, purpose: 'Income eligibility verification' },
      { id: 'doc-nsfdc-kyc', name: 'Aadhaar Card, Voter ID & Bank Passbook', isMandatory: true, purpose: 'Identity & DBT verification' },
      { id: 'doc-nsfdc-quotation', name: 'Quotations for Machinery/Equipment and Business Plan', isMandatory: true, purpose: 'Project evaluation by State Channelising Agency' }
    ],
    application_roadmap: [
      { stepNumber: 1, title: 'Identify Business Activity', description: 'Formulate business plan for viable trade, service, or manufacturing unit in your local area.', channel: 'District Industry Centre (DIC)' },
      { stepNumber: 2, title: 'Submit to State Channelising Agency (SCA)', description: 'Submit application along with SC certificate to the State SC Development Corporation / RRB / designated public sector bank.', channel: 'District Industry Centre (DIC)', actionUrl: 'https://nsfdc.nic.in' },
      { stepNumber: 3, title: 'SCA Appraisal & Loan Sanction', description: 'The SCA appraises the proposal and forwards refinance request to NSFDC.', channel: 'Bank Branch' },
      { stepNumber: 4, title: 'Disbursement at 4%-8% Interest', description: 'Loan released directly to equipment suppliers / entrepreneur bank account.', channel: 'Bank Branch' }
    ],
    official_source: 'National Scheduled Castes Finance and Development Corporation (NSFDC)',
    official_application_url: 'https://nsfdc.nic.in',
    deadline_status: 'OPEN',
    deadline_text: 'Continuous channel through State SC Finance Corporations and partner banks.',
    last_verified: 'August 2026',
    growth_stage: 'FUND',
    tags: ['SC Entrepreneurs', 'Low Interest (4-8%)', 'NSFDC', 'Social Justice']
  },
  {
    id: 'nstfdc-st-entrepreneur',
    official_name: 'NSTFDC Adivasi Mahila & Term Loan Schemes for Tribal Entrepreneurs',
    short_code: 'NSTFDC-AMSY',
    ministry_department: 'Ministry of Tribal Affairs / NSTFDC',
    description: 'Exclusive concessional financial assistance to Scheduled Tribe (ST) individuals and groups to establish viable micro-enterprises and sustainable businesses.',
    target_beneficiaries: [
      'Scheduled Tribe (ST) Entrepreneurs',
      'Tribal Women Entrepreneurs (Adivasi Mahila Sashaktikaran Yojana - AMSY)',
      'Forest-produce, Agro-allied, Artisan & Micro Enterprise ST owners'
    ],
    eligible_statuses: ['Aspiring entrepreneur', 'New entrepreneur', 'Existing entrepreneur', 'Expanding entrepreneur'],
    eligible_stages: ['Planning', 'Starting', 'Existing', 'Expanding'],
    eligible_genders: ['Female', 'Male', 'Transgender'],
    eligible_categories: ['ST'],
    disability_specific: false,
    min_age: 18,
    applicable_states: ['ALL'],
    applicable_sectors: ['Handicrafts', 'Food processing', 'Textile', 'Manufacturing', 'Services', 'Retail', 'Tourism', 'Technology', 'Healthcare', 'Education', 'Construction', 'Logistics', 'Other'],
    eligible_enterprise_types: ['Micro', 'Small', 'Informal / unregistered'],
    support_types: ['FUNDING', 'LOANS_CREDIT', 'TRAINING_SKILLS', 'MARKET_ACCESS', 'BUSINESS_EXPANSION', 'EQUIPMENT_INFRASTRUCTURE'],
    max_loan_amount: 'AMSY: Up to ₹2 Lakhs | Term Loans: Up to ₹50 Lakhs per unit',
    interest_subvention: 'Concessional interest rate: 4% p.a. for Tribal Women (AMSY) and 6% p.a. for General ST Term Loans',
    benefits_summary: 'Up to 90% project loan assistance at ultra-low 4% to 6% interest for Scheduled Tribe entrepreneurs and tribal women.',
    detailed_benefits: [
      'Adivasi Mahila Sashaktikaran Yojana (AMSY) provides up to ₹2 Lakhs at just 4% interest per annum with 90% NSTFDC funding.',
      'Term Loan scheme supports unit costs up to ₹50 Lakhs at 6% annual interest for ST entrepreneurs.',
      'Margin money requirement as low as 2% to 5%.',
      'TRIFED marketing linkage support for non-timber forest products, handicrafts, handlooms, and natural food products.'
    ],
    documents: [
      { id: 'doc-nstfdc-st-cert', name: 'ST Certificate issued by authorized District Officer', isMandatory: true, purpose: 'Statutory proof of Scheduled Tribe category', issuingAuthority: 'District Revenue Authority' },
      { id: 'doc-nstfdc-income', name: 'Family Income Certificate', isMandatory: true, purpose: 'Income eligibility verification' },
      { id: 'doc-nstfdc-kyc', name: 'Aadhaar Card and Bank Account details', isMandatory: true, purpose: 'Identity & Direct Benefit Transfer' },
      { id: 'doc-nstfdc-biz-plan', name: 'Simple Business Plan / Quotations for tools/materials', isMandatory: true, purpose: 'Project assessment' }
    ],
    application_roadmap: [
      { stepNumber: 1, title: 'Formulate Tribal Enterprise Plan', description: 'Identify business activity (e.g. food processing, handloom, retail, carpentry, eco-tourism).', channel: 'District Industry Centre (DIC)' },
      { stepNumber: 2, title: 'Submit to State Tribal Development Agency', description: 'Approach District Tribal Development Officer or State Channelising Agency (SCA).', channel: 'District Industry Centre (DIC)', actionUrl: 'https://nstfdc.tribal.gov.in' },
      { stepNumber: 3, title: 'Sanction and Concessional Disbursement', description: 'Loan sanctioned at 4% (women) or 6% (general) with long repayment tenures up to 5-8 years.', channel: 'Bank Branch' },
      { stepNumber: 4, title: 'TRIFED Marketplace Onboarding', description: 'Get onboarded to Tribes India retail network and tribal artisan exhibitions.', channel: 'Online Portal' }
    ],
    official_source: 'National Scheduled Tribes Finance and Development Corporation (NSTFDC)',
    official_application_url: 'https://nstfdc.tribal.gov.in',
    deadline_status: 'OPEN',
    deadline_text: 'Active continuous facility through State ST Development Corporations.',
    last_verified: 'August 2026',
    growth_stage: 'FUND',
    tags: ['ST Entrepreneurs', 'Tribal Women (4%)', 'NSTFDC', 'TRIFED', 'Affordable Credit']
  },
  {
    id: 'nhfdc-pwd-entrepreneur',
    official_name: 'Divyangjan Swavalamban Yojana (NHFDC / DEPwD)',
    short_code: 'NHFDC-DSY',
    ministry_department: 'Department of Empowerment of Persons with Disabilities (DEPwD)',
    description: 'Concessional credit scheme for Persons with Disabilities (PwD) to start self-employment ventures, purchase assistive equipment, and expand small businesses.',
    target_beneficiaries: [
      'Entrepreneurs with Benchmark Disabilities (40% or more disability)',
      'Divyangjan Women Entrepreneurs (special 1% interest rebate)',
      'Micro-enterprises, Assistive tech, and Service startups run by PwD'
    ],
    eligible_statuses: ['Aspiring entrepreneur', 'New entrepreneur', 'Existing entrepreneur', 'Expanding entrepreneur'],
    eligible_stages: ['Planning', 'Starting', 'Existing', 'Expanding'],
    eligible_genders: ['Female', 'Male', 'Transgender'],
    eligible_categories: ['General', 'OBC', 'SC', 'ST', 'Minority'],
    disability_specific: true,
    min_age: 18,
    applicable_states: ['ALL'],
    applicable_sectors: ['Services', 'Retail', 'Technology', 'Handicrafts', 'Manufacturing', 'Food processing', 'Textile', 'Tourism', 'Healthcare', 'Education', 'Construction', 'Logistics', 'Other'],
    eligible_enterprise_types: ['Micro', 'Small', 'Startup', 'Informal / unregistered'],
    support_types: ['FUNDING', 'LOANS_CREDIT', 'EQUIPMENT_INFRASTRUCTURE', 'DIGITALISATION', 'BUSINESS_EXPANSION', 'TRAINING_SKILLS'],
    max_loan_amount: 'Up to ₹50 Lakhs (Micro-loans up to ₹5 Lakhs without collateral)',
    interest_subvention: 'Low interest rates: 5% p.a. (up to ₹50,000), 6% p.a. (up to ₹5L), 7-8% p.a. (up to ₹50L). 1% special rebate for Women with Disabilities.',
    benefits_summary: 'Low-interest loans from 5% to 8% p.a. up to ₹50 Lakhs with 100% assistive equipment funding and 1% extra rebate for women with disabilities.',
    detailed_benefits: [
      'Loans up to ₹50 Lakhs for any income-generating business activity.',
      'Concessional interest rate between 5% and 8% per annum, with 1% additional interest rebate for women entrepreneurs with disabilities.',
      'Purchase of customized retrofitted vehicles, assistive digital devices, and specialized workspace tooling included in project cost.',
      'Repayment period up to 7 to 10 years.'
    ],
    documents: [
      { id: 'doc-nhfdc-udid', name: 'UDID Card / Disability Certificate (40% and above)', isMandatory: true, purpose: 'Statutory verification of benchmark disability', issuingAuthority: 'District Medical Board / Swavlamban Portal' },
      { id: 'doc-nhfdc-kyc', name: 'Aadhaar Card, PAN Card, and Bank Passbook', isMandatory: true, purpose: 'KYC and loan disbursement' },
      { id: 'doc-nhfdc-plan', name: 'Business Proposal / Estimate of Tools and Machinery', isMandatory: true, purpose: 'Technical appraisal' }
    ],
    application_roadmap: [
      { stepNumber: 1, title: 'Check UDID & Disability Certificate', description: 'Ensure valid UDID card with 40%+ disability status.', channel: 'Online Portal' },
      { stepNumber: 2, title: 'Apply through State Channelising Agency / PNB / Canara Bank', description: 'Submit loan application through designated partner banks or State PwD Welfare Corporation.', channel: 'Bank Branch', actionUrl: 'https://www.nhfdc.nic.in' },
      { stepNumber: 3, title: 'Appraisal & Assistive Customization', description: 'Inclusion of assistive devices and customized workplace modification in sanctioned amount.', channel: 'Bank Branch' },
      { stepNumber: 4, title: 'Sanction & Repayment at 5%-8%', description: 'Concessional credit released with 1% interest rebate for timely repayments.', channel: 'Bank Branch' }
    ],
    official_source: 'National Handicapped Finance and Development Corporation (NHFDC / DEPwD)',
    official_application_url: 'https://www.nhfdc.nic.in',
    deadline_status: 'OPEN',
    deadline_text: 'Continuous scheme operational through designated state channelising agencies and public banks.',
    last_verified: 'August 2026',
    growth_stage: 'FUND',
    tags: ['PwD Entrepreneurs', 'Divyangjan', 'UDID', 'Low Interest (5-8%)', 'Assistive Tech']
  },
  {
    id: 'nmdfc-minority-entrepreneur',
    official_name: 'NMDFC Virasat & Term Loan Scheme for Minority Entrepreneurs',
    short_code: 'NMDFC-VIRASAT',
    ministry_department: 'Ministry of Minority Affairs / NMDFC',
    description: 'Financial assistance and skill development for craftspersons and entrepreneurs belonging to notified Minority communities (Muslims, Christians, Sikhs, Buddhists, Jains, Parsis).',
    target_beneficiaries: [
      'Notified Minority Entrepreneurs (Muslim, Christian, Sikh, Buddhist, Jain, Parsi)',
      'Minority Artisans & Craftspersons (Virasat Scheme)',
      'Minority Women Entrepreneurs (Mahila Samriddhi Scheme for Minorities)'
    ],
    eligible_statuses: ['Aspiring entrepreneur', 'New entrepreneur', 'Existing entrepreneur', 'Expanding entrepreneur'],
    eligible_stages: ['Planning', 'Starting', 'Existing', 'Expanding'],
    eligible_genders: ['Female', 'Male', 'Transgender'],
    eligible_categories: ['Minority'],
    disability_specific: false,
    min_age: 18,
    applicable_states: ['ALL'],
    applicable_sectors: ['Handicrafts', 'Textile', 'Services', 'Retail', 'Food processing', 'Manufacturing', 'Tourism', 'Technology', 'Healthcare', 'Education', 'Construction', 'Logistics', 'Other'],
    eligible_enterprise_types: ['Micro', 'Small', 'Informal / unregistered'],
    support_types: ['FUNDING', 'LOANS_CREDIT', 'TRAINING_SKILLS', 'MARKET_ACCESS', 'BUSINESS_EXPANSION'],
    max_loan_amount: 'Virasat (Artisans): Up to ₹10 Lakhs | General Term Loan: Up to ₹30 Lakhs per unit',
    interest_subvention: 'Low concessional interest: 5% p.a. for Virasat artisan loans (4% p.a. for women artisans); 6% to 8% p.a. for Term Loans.',
    benefits_summary: 'Concessional credit at 4% to 6% p.a. up to ₹30 Lakhs for notified minority entrepreneurs and traditional artisans.',
    detailed_benefits: [
      'Virasat Scheme finances craft machinery, raw material credit, and workspace setup up to ₹10 Lakhs at 5% p.a. (4% for women).',
      'Credit line up to 90% of total project cost.',
      'Direct exhibitions, Hunar Haat / Shilp Utsav market access stalls provided free of rent.',
      'Working capital micro-financing through SHGs.'
    ],
    documents: [
      { id: 'doc-nmdfc-minority', name: 'Self-declaration / Community Certificate of Notified Minority Category', isMandatory: true, purpose: 'Statutory community eligibility verification' },
      { id: 'doc-nmdfc-income', name: 'Annual Income Certificate / BPL Certificate', isMandatory: true, purpose: 'Income criteria assessment' },
      { id: 'doc-nmdfc-kyc', name: 'Aadhaar Card and Bank Account Details', isMandatory: true, purpose: 'KYC & DBT' },
      { id: 'doc-nmdfc-trade', name: 'Proof of Craft / Business activity proposal', isMandatory: true, purpose: 'Project evaluation' }
    ],
    application_roadmap: [
      { stepNumber: 1, title: 'Prepare Business Proposal', description: 'Detail trade, machinery requirements, or craft product line.', channel: 'District Industry Centre (DIC)' },
      { stepNumber: 2, title: 'Submit to State Minority Development Corporation', description: 'Apply via State Channelising Agency (SCA) or NMDFC nodal bank.', channel: 'District Industry Centre (DIC)', actionUrl: 'http://www.nmdfc.org' },
      { stepNumber: 3, title: 'Loan Sanction at 4%-5%', description: 'Concessional credit released with easy monthly EMI options over 5 years.', channel: 'Bank Branch' },
      { stepNumber: 4, title: 'Participate in National Craft Expos', description: 'Avail sponsored stall space at government craft marts and export buyer-seller meets.', channel: 'Online Portal' }
    ],
    official_source: 'National Minorities Development and Finance Corporation (NMDFC)',
    official_application_url: 'http://www.nmdfc.org',
    deadline_status: 'OPEN',
    deadline_text: 'Year-round enrollment through State Minority Development Boards.',
    last_verified: 'August 2026',
    growth_stage: 'FUND',
    tags: ['Minority Entrepreneurs', 'Virasat', 'Artisans', '4-5% Concessional Loan', 'Hunar Haat']
  },
  {
    id: 'cgtmse-credit-guarantee',
    official_name: 'Credit Guarantee Scheme for Micro & Small Enterprises (CGTMSE)',
    short_code: 'CGTMSE',
    ministry_department: 'Ministry of MSME & SIDBI',
    description: 'Provides sovereign collateral-free credit guarantee to member lending institutions (MLIs) for extending collateral-free loans up to ₹5 Crore with enhanced 85% coverage for women & SC/ST entrepreneurs.',
    target_beneficiaries: [
      'Micro and Small Enterprises (New & Existing)',
      'Women Entrepreneurs (Enhanced 85% guarantee coverage)',
      'SC / ST Entrepreneurs (Enhanced 85% guarantee & concessional fee)',
      'Underserved / Aspirational District Entrepreneurs'
    ],
    eligible_statuses: ['Aspiring entrepreneur', 'New entrepreneur', 'Existing entrepreneur', 'Expanding entrepreneur'],
    eligible_stages: ['Starting', 'Existing', 'Expanding'],
    eligible_genders: ['Female', 'Male', 'Transgender'],
    eligible_categories: ['General', 'OBC', 'SC', 'ST', 'Minority'],
    disability_specific: false,
    min_age: 18,
    applicable_states: ['ALL'],
    applicable_sectors: ['Manufacturing', 'Services', 'Retail', 'Handicrafts', 'Food processing', 'Textile', 'Tourism', 'Technology', 'Healthcare', 'Education', 'Construction', 'Logistics', 'Other'],
    eligible_enterprise_types: ['Micro', 'Small', 'Startup'],
    support_types: ['LOANS_CREDIT', 'FUNDING', 'BUSINESS_EXPANSION', 'EQUIPMENT_INFRASTRUCTURE'],
    max_loan_amount: 'Up to ₹500 Lakhs (₹5 Crore) without collateral',
    benefits_summary: 'Government-backed guarantee of up to 85% on bank loans up to ₹5 Crore without requiring collateral property or third-party guarantee.',
    detailed_benefits: [
      'Bank loans up to ₹5 Crore without mortgaging house, land, or gold.',
      'Enhanced guarantee coverage up to 85% for Women, SC/ST, and ZED-certified micro-enterprises.',
      'Annual guarantee fee reduced to just 0.37% for loans up to ₹1 Crore for women and SC/ST enterprises.',
      'Available across all scheduled commercial banks, NBFCs, and Small Finance Banks.'
    ],
    documents: [
      { id: 'doc-cgtmse-udyam', name: 'Udyam Registration Certificate', isMandatory: true, purpose: 'Proof of MSME formal registration', issuingAuthority: 'Udyam Registration Portal (MSME)' },
      { id: 'doc-cgtmse-dpr', name: 'Project Report / Audited Financial Statements (for existing units)', isMandatory: true, purpose: 'Credit assessment by lending bank' },
      { id: 'doc-cgtmse-kyc', name: 'Promoter KYC (PAN, Aadhaar) & Business PAN', isMandatory: true, purpose: 'KYC and credit rating check' }
    ],
    application_roadmap: [
      { stepNumber: 1, title: 'Obtain Free Udyam Registration', description: 'Register business on udyamregistration.gov.in with Aadhaar and PAN.', channel: 'Online Portal' },
      { stepNumber: 2, title: 'Approach Any CGTMSE Member Bank', description: 'Submit loan request (Term Loan/Cash Credit) under CGTMSE guarantee window without collateral.', channel: 'Bank Branch', actionUrl: 'https://www.cgtmse.in' },
      { stepNumber: 3, title: 'Bank Direct Guarantee Inscription', description: 'The lending bank sanctions the loan and directly applies for CGTMSE guarantee on their portal.', channel: 'Bank Branch' },
      { stepNumber: 4, title: 'Credit Disbursement & Business Expansion', description: 'Funds released directly to bank account / vendor suppliers.', channel: 'Bank Branch' }
    ],
    official_source: 'Credit Guarantee Fund Trust for Micro and Small Enterprises (CGTMSE)',
    official_application_url: 'https://www.cgtmse.in',
    deadline_status: 'OPEN',
    deadline_text: 'Continuous institutional guarantee window.',
    last_verified: 'August 2026',
    growth_stage: 'FUND',
    tags: ['Collateral Free up to ₹5Cr', 'CGTMSE', '85% Guarantee for Women & SC/ST', 'MSME']
  },
  {
    id: 'udyam-assist-formalisation',
    official_name: 'Udyam Assist Platform (UAP) - Micro Enterprise Formalisation',
    short_code: 'UAP-FORMAL',
    ministry_department: 'Ministry of Micro, Small and Medium Enterprises (MSME)',
    description: 'Enables informal and unregistered micro-enterprises without GST registration to formalise instantly, obtain an official Udyam Assist Certificate, and access Priority Sector Lending (PSL) benefits.',
    target_beneficiaries: [
      'Informal & Unregistered Micro Enterprises',
      'Street Vendors, Home-based Women workers, Petty shop owners',
      'Artisans and small repair service providers without GSTIN'
    ],
    eligible_statuses: ['Aspiring entrepreneur', 'New entrepreneur', 'Existing entrepreneur', 'Expanding entrepreneur'],
    eligible_stages: ['Planning', 'Starting', 'Existing'],
    eligible_genders: ['Female', 'Male', 'Transgender'],
    eligible_categories: ['General', 'OBC', 'SC', 'ST', 'Minority'],
    disability_specific: false,
    min_age: 18,
    applicable_states: ['ALL'],
    applicable_sectors: ['Retail', 'Services', 'Handicrafts', 'Food processing', 'Textile', 'Manufacturing', 'Tourism', 'Technology', 'Healthcare', 'Education', 'Construction', 'Logistics', 'Other'],
    eligible_enterprise_types: ['Informal / unregistered', 'Micro'],
    support_types: ['BUSINESS_FORMALISATION', 'LOANS_CREDIT', 'DIGITALISATION', 'FUNDING'],
    benefits_summary: '100% Free digital formalisation certificate without GSTIN, unlocking Priority Sector bank loans and central scheme eligibility.',
    detailed_benefits: [
      'Free formal MSME status without needing GST registration.',
      'Classification as Priority Sector Lending (PSL) micro-borrower, compelling banks to offer lower rates and faster processing.',
      'Gateway to central subsidies, government vendor tenders up to ₹200 Crore without earnest money deposit.',
      'Exemption from stamp duty in several states.'
    ],
    documents: [
      { id: 'doc-uap-aadhaar', name: 'Aadhaar Card of the Entrepreneur', isMandatory: true, purpose: 'Biometric/OTP authentication', issuingAuthority: 'UIDAI' },
      { id: 'doc-uap-bank', name: 'Bank Account Number & IFSC Code', isMandatory: true, purpose: 'Business banking linkage' }
    ],
    application_roadmap: [
      { stepNumber: 1, title: 'Visit Udyam Assist / Bank Nodal Channel', description: 'Can be done directly online or facilitated by your local bank / microfinance institution.', channel: 'Online Portal', actionUrl: 'https://udyamassist.gov.in' },
      { stepNumber: 2, title: 'Enter Basic Business Details & Aadhaar OTP', description: 'Enter business trade name, address, and mobile number. No paperwork or financial audit needed.', channel: 'Online Portal' },
      { stepNumber: 3, title: 'Instant Udyam Assist Certificate Download', description: 'Download the government-recognized Udyam Assist Certificate with QR code.', channel: 'Online Portal' }
    ],
    official_source: 'Ministry of MSME, Government of India',
    official_application_url: 'https://udyamassist.gov.in',
    deadline_status: 'OPEN',
    deadline_text: 'Free, immediate 24x7 government portal.',
    last_verified: 'August 2026',
    growth_stage: 'START',
    tags: ['Formalisation', 'Free Certificate', 'No GST Required', 'Priority Sector Lending', 'Udyam']
  },
  {
    id: 'sclcss-sc-st-technology',
    official_name: 'Special Credit Linked Capital Subsidy Scheme (SCLCSS) for SC/ST MSMEs',
    short_code: 'SCLCSS',
    ministry_department: 'Ministry of MSME / National SC-ST Hub (NSSH)',
    description: 'Provides 25% upfront capital subsidy to SC/ST micro and small enterprises for technology upgradation and induction of modern plant and machinery.',
    target_beneficiaries: [
      'SC / ST Micro and Small Enterprises',
      'SC / ST Entrepreneurs upgrading machinery or establishing new technology units',
      'Manufacturing and Service sector SC/ST units'
    ],
    eligible_statuses: ['Existing entrepreneur', 'Expanding entrepreneur', 'New entrepreneur'],
    eligible_stages: ['Existing', 'Expanding', 'Starting'],
    eligible_genders: ['Female', 'Male', 'Transgender'],
    eligible_categories: ['SC', 'ST'],
    disability_specific: false,
    min_age: 18,
    applicable_states: ['ALL'],
    applicable_sectors: ['Manufacturing', 'Food processing', 'Textile', 'Handicrafts', 'Healthcare', 'Technology', 'Construction', 'Logistics', 'Services', 'Other'],
    eligible_enterprise_types: ['Micro', 'Small'],
    support_types: ['SUBSIDIES', 'EQUIPMENT_INFRASTRUCTURE', 'BUSINESS_EXPANSION', 'FUNDING'],
    max_loan_amount: 'Subsidy on institutional loan up to ₹1 Crore (Max subsidy ₹25 Lakhs)',
    subsidy_percentage: '25% upfront Capital Subsidy',
    benefits_summary: '25% upfront non-refundable capital subsidy (up to ₹25 Lakhs) on machinery purchase for SC/ST enterprises.',
    detailed_benefits: [
      '25% upfront capital subsidy calculated on institutional term loan up to ₹1 Crore.',
      'Covers modern manufacturing equipment, testing lab instruments, and automation tools.',
      'No upper ceiling on total project cost (subsidy capped at ₹25 Lakhs).',
      'Directly disbursed to bank term loan account to immediately reduce borrower debt burden.'
    ],
    documents: [
      { id: 'doc-sclcss-caste', name: 'Valid SC/ST Certificate of Promoters (holding >51% stake)', isMandatory: true, purpose: 'Category verification' },
      { id: 'doc-sclcss-udyam', name: 'Udyam Registration Certificate', isMandatory: true, purpose: 'MSME verification' },
      { id: 'doc-sclcss-machinery', name: 'Machinery Invoices & Bank Loan Sanction Letter', isMandatory: true, purpose: 'Verification of modern plant and machinery procurement' }
    ],
    application_roadmap: [
      { stepNumber: 1, title: 'Procure Machinery via Bank Term Loan', description: 'Avail bank term loan from any scheduled commercial bank for well-defined modern machinery.', channel: 'Bank Branch' },
      { stepNumber: 2, title: 'Bank Uploads Claim on MSME SCLCSS Portal', description: 'Lending bank branch directly uploads the subsidy claim on the National SC-ST Hub portal.', channel: 'Online Portal', actionUrl: 'https://www.scsthub.in' },
      { stepNumber: 3, title: 'MSME Approval & Subsidy Credit', description: 'MSME transfers 25% subsidy amount directly to the loan account as Term Deposit Receipt.', channel: 'Bank Branch' }
    ],
    official_source: 'National SC-ST Hub (NSSH) / Ministry of MSME',
    official_application_url: 'https://www.scsthub.in',
    deadline_status: 'OPEN',
    deadline_text: 'Operational under the National SC-ST Hub mandate.',
    last_verified: 'August 2026',
    growth_stage: 'BUILD',
    tags: ['25% Subsidy', 'Machinery & Tech', 'SC/ST Hub', 'NSSH', 'MSME']
  },
  {
    id: 'tread-women-entrepreneurship',
    official_name: 'TREAD (Trade Related Entrepreneurship Assistance and Development) for Women',
    short_code: 'TREAD',
    ministry_department: 'Ministry of MSME',
    description: 'Promotes women entrepreneurship through financial grants up to 30% of project cost channeled via registered NGOs and Self-Help Groups (SHGs) for non-farm activities.',
    target_beneficiaries: [
      'Women Micro-Entrepreneurs',
      'Rural & Semi-Urban Women SHGs and Cooperatives',
      'First-generation Women business owners in crafts, food, services'
    ],
    eligible_statuses: ['Aspiring entrepreneur', 'New entrepreneur', 'Existing entrepreneur', 'Expanding entrepreneur'],
    eligible_stages: ['Planning', 'Starting', 'Existing', 'Expanding'],
    eligible_genders: ['Female'],
    eligible_categories: ['General', 'OBC', 'SC', 'ST', 'Minority'],
    disability_specific: false,
    min_age: 18,
    applicable_states: ['ALL'],
    applicable_sectors: ['Handicrafts', 'Food processing', 'Textile', 'Services', 'Retail', 'Tourism', 'Healthcare', 'Education', 'Other'],
    eligible_enterprise_types: ['Micro', 'Informal / unregistered', 'Small'],
    support_types: ['SUBSIDIES', 'FUNDING', 'TRAINING_SKILLS', 'MARKET_ACCESS', 'LOANS_CREDIT'],
    subsidy_percentage: '30% Government Grant (70% Bank Loan via facilitating agency)',
    benefits_summary: '30% non-refundable government grant + 70% bank credit for women micro-entrepreneurs along with free counseling and training.',
    detailed_benefits: [
      'Government of India grant up to 30% of total project cost.',
      'Remaining 70% financed as affordable credit through banks.',
      'Extensive handholding in bookkeeping, packaging, product pricing, and buyer connect.',
      'Special preference given to women from marginalized rural and tribal pockets.'
    ],
    documents: [
      { id: 'doc-tread-kyc', name: 'Identity & Residence Proof of Woman Entrepreneur', isMandatory: true, purpose: 'KYC registration' },
      { id: 'doc-tread-group', name: 'SHG / NGO Membership or Activity Record', isMandatory: true, purpose: 'Sponsoring agency link' },
      { id: 'doc-tread-proposal', name: 'Micro-project proposal with activity outline', isMandatory: true, purpose: 'Assessing project feasibility' }
    ],
    application_roadmap: [
      { stepNumber: 1, title: 'Formulate Activity Plan with Partner NGO/SHG', description: 'Choose activity (e.g. food catering, handloom weaving, beauty/wellness, organic packaging).', channel: 'District Industry Centre (DIC)' },
      { stepNumber: 2, title: 'Submission to MSME Field Office', description: 'Facilitating organization forwards consolidated project proposals to Ministry of MSME.', channel: 'District Industry Centre (DIC)', actionUrl: 'https://msme.gov.in' },
      { stepNumber: 3, title: 'Grant Release & Skill Training', description: '30% grant credited upon bank loan sanction with zero security requirements.', channel: 'Bank Branch' }
    ],
    official_source: 'Ministry of Micro, Small and Medium Enterprises (MSME)',
    official_application_url: 'https://msme.gov.in',
    deadline_status: 'OPEN',
    deadline_text: 'Ongoing MSME women empowerment initiative.',
    last_verified: 'August 2026',
    growth_stage: 'BUILD',
    tags: ['Women Only', '30% Grant', 'TREAD', 'Self Help Groups', 'Handholding']
  },
  {
    id: 'nedfi-ne-entrepreneur',
    official_name: 'NEDFi North East Entrepreneurship Development Scheme',
    short_code: 'NEDFi-NEEDS',
    ministry_department: 'Ministry of Development of North Eastern Region (MDoNER) / NEDFi',
    description: 'Provides concessional financial assistance, equity, and working capital to first-generation and expanding entrepreneurs in the 8 North Eastern states (Assam, Meghalaya, Manipur, Mizoram, Nagaland, Tripura, Arunachal Pradesh, Sikkim).',
    target_beneficiaries: [
      'Entrepreneurs from North Eastern States (Assam, Meghalaya, etc.)',
      'Handloom, Bamboo, Tea, Agro-processing, Tourism, IT startups in NE India',
      'Women and Indigenous youth entrepreneurs of North East'
    ],
    eligible_statuses: ['Aspiring entrepreneur', 'New entrepreneur', 'Existing entrepreneur', 'Expanding entrepreneur'],
    eligible_stages: ['Planning', 'Starting', 'Existing', 'Expanding'],
    eligible_genders: ['Female', 'Male', 'Transgender'],
    eligible_categories: ['General', 'OBC', 'SC', 'ST', 'Minority'],
    disability_specific: false,
    min_age: 18,
    applicable_states: ['Assam', 'Meghalaya', 'Manipur', 'Mizoram', 'Nagaland', 'Tripura', 'Arunachal Pradesh', 'Sikkim'],
    applicable_sectors: ['Handicrafts', 'Food processing', 'Tourism', 'Textile', 'Manufacturing', 'Services', 'Technology', 'Healthcare', 'Education', 'Construction', 'Logistics', 'Retail', 'Other'],
    eligible_enterprise_types: ['Micro', 'Small', 'Medium', 'Startup'],
    support_types: ['FUNDING', 'LOANS_CREDIT', 'MARKET_ACCESS', 'BUSINESS_EXPANSION', 'EQUIPMENT_INFRASTRUCTURE'],
    max_loan_amount: 'Up to ₹200 Lakhs (₹2 Crore) with flexible term loans and soft equity',
    interest_subvention: 'Special concessional interest rates for North East Region ventures (starting at 6.5% - 8% p.a.)',
    benefits_summary: 'Tailored term loans and soft equity up to ₹2 Crore for businesses located in Assam and North Eastern Region.',
    detailed_benefits: [
      'Dedicated funding lines for bamboo, cane, eri/muga silk, spices, tourism, and micro-services in the North East.',
      'Flexible moratorium period up to 2 years tailored to geographic constraints.',
      'Free participation in regional and national exhibitions organized by NEDFi Haat (Guwahati).',
      'Assistance in obtaining North East Industrial Development Scheme (NEIDS) capital subsidies.'
    ],
    documents: [
      { id: 'doc-nedfi-domicile', name: 'State Domicile / PRC Certificate (NE States)', isMandatory: true, purpose: 'Verification of North East origin and project location' },
      { id: 'doc-nedfi-dpr', name: 'Comprehensive Business Plan & DPR', isMandatory: true, purpose: 'Technical and economic feasibility in NE terrain' },
      { id: 'doc-nedfi-kyc', name: 'Aadhaar, PAN and Business Registration / Udyam', isMandatory: true, purpose: 'KYC registration' }
    ],
    application_roadmap: [
      { stepNumber: 1, title: 'Draft Project Concept for North East Venture', description: 'Identify project aligning with local resources (e.g. Assamese handloom, agro-processing, tea/horticulture, eco-resorts).', channel: 'District Industry Centre (DIC)' },
      { stepNumber: 2, title: 'Apply on NEDFi Online Portal or Guwahati/Branch Office', description: 'Submit detailed project report online or visit NEDFi branch in Guwahati, Dibrugarh, Silchar, or NE capitals.', channel: 'Online Portal', actionUrl: 'https://www.nedfi.com' },
      { stepNumber: 3, title: 'Technical Evaluation & On-site Appraisal', description: 'NEDFi field officers assess unit viability and provide advisory feedback.', channel: 'District Industry Centre (DIC)' },
      { stepNumber: 4, title: 'Sanction & NEDFi Haat Marketplace Integration', description: 'Funds disbursed; access granted to physical showcase at NEDFi Haat Guwahati.', channel: 'Bank Branch' }
    ],
    official_source: 'North Eastern Development Finance Corporation Ltd. (NEDFi) & MDoNER',
    official_application_url: 'https://www.nedfi.com',
    deadline_status: 'OPEN',
    deadline_text: 'Open continuous window for North Eastern state entrepreneurs.',
    last_verified: 'August 2026',
    growth_stage: 'GROW',
    tags: ['Assam & NE India', 'NEDFi', 'MDoNER', 'Handloom & Bamboo', 'Concessional Credit']
  },
  {
    id: 'aspire-rural-innovation',
    official_name: 'ASPIRE Scheme (Promotion of Innovation, Rural Industry & Entrepreneurship)',
    short_code: 'ASPIRE',
    ministry_department: 'Ministry of Micro, Small and Medium Enterprises (MSME)',
    description: 'Sets up Livelihood Business Incubators (LBIs) and Technology Business Incubators (TBIs) to provide hands-on vocational incubation, agro-rural value addition, and startup grants.',
    target_beneficiaries: [
      'Rural Entrepreneurs & First-Generation Business Owners',
      'Agro-based and Non-farm Rural Micro Enterprises',
      'Innovators in rural technologies and local value addition'
    ],
    eligible_statuses: ['Aspiring entrepreneur', 'New entrepreneur', 'Existing entrepreneur'],
    eligible_stages: ['Planning', 'Starting', 'Existing'],
    eligible_genders: ['Female', 'Male', 'Transgender'],
    eligible_categories: ['General', 'OBC', 'SC', 'ST', 'Minority'],
    disability_specific: false,
    min_age: 18,
    applicable_states: ['ALL'],
    applicable_sectors: ['Food processing', 'Handicrafts', 'Manufacturing', 'Technology', 'Textile', 'Logistics', 'Other'],
    eligible_enterprise_types: ['Startup', 'Micro', 'Informal / unregistered'],
    support_types: ['TRAINING_SKILLS', 'INNOVATION', 'EQUIPMENT_INFRASTRUCTURE', 'FUNDING', 'BUSINESS_EXPANSION'],
    benefits_summary: '100% sponsored hands-on incubation at local Livelihood Business Incubators with seed capital assistance for rural enterprises.',
    detailed_benefits: [
      'Practical training on commercial machinery at government-funded Livelihood Business Incubators (LBIs).',
      'Incubation support up to 12 months with mentorship on quality packaging, food safety (FSSAI), and branding.',
      'Seed capital and angel connect for promising rural innovations.',
      'Zero cost for machinery trial runs and product prototyping.'
    ],
    documents: [
      { id: 'doc-aspire-id', name: 'Aadhaar Card and Passport Photo', isMandatory: true, purpose: 'Incubator enrolment' },
      { id: 'doc-aspire-idea', name: 'Brief 1-Page Idea Outline', isMandatory: true, purpose: 'Incubation cohort selection' }
    ],
    application_roadmap: [
      { stepNumber: 1, title: 'Locate Nearest ASPIRE LBI Center', description: 'Find registered Livelihood Business Incubator run by KVIC, NSIC, or State DIC.', channel: 'District Industry Centre (DIC)' },
      { stepNumber: 2, title: 'Enroll for Machine Operations & Business Incubation', description: 'Participate in hands-on practical batches for food packaging, honey processing, oil milling, garment manufacturing.', channel: 'District Industry Centre (DIC)', actionUrl: 'https://aspire.msme.gov.in' },
      { stepNumber: 3, title: 'Graduate with Bank-Ready DPR & Seed Connect', description: 'Receive graduation certificate and immediate linkage to PMEGP / MUDRA loan sanction.', channel: 'Bank Branch' }
    ],
    official_source: 'Ministry of Micro, Small and Medium Enterprises (MSME)',
    official_application_url: 'https://aspire.msme.gov.in',
    deadline_status: 'OPEN',
    deadline_text: 'Rolling admissions across designated district incubators.',
    last_verified: 'August 2026',
    growth_stage: 'START',
    tags: ['Rural Incubation', 'ASPIRE', 'Free Machine Training', 'Agro-processing', 'MSME']
  }
];

export const STATES_AND_DISTRICTS: { [state: string]: string[] } = {
  'Assam': ['Kamrup Metropolitan (Guwahati)', 'Kamrup', 'Dibrugarh', 'Jorhat', 'Nagaon', 'Cachar (Silchar)', 'Sonitpur (Tezpur)', 'Barpeta', 'Dhubri', 'Tinsukia', 'Golaghat', 'Darrang', 'Morigaon', 'Bongaigaon', 'Goalpara', 'Karbi Anglong', 'Kokrajhar', 'Baksa', 'Chirang', 'Udalguri', 'Sivasagar', 'Lakhimpur', 'Dhemaji', 'Karimganj', 'Hailakandi', 'Dima Hasao'],
  'Uttar Pradesh': ['Lucknow', 'Varanasi', 'Kanpur', 'Agra', 'Prayagraj', 'Gorakhpur', 'Meerut', 'Noida (Gautam Buddha Nagar)', 'Ghaziabad', 'Aligarh', 'Moradabad', 'Bareilly', 'Jhansi', 'Ayodhya', 'Mathura', 'Mirzapur', 'Azamgarh', 'Saharanpur'],
  'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga', 'Purnia', 'Begusarai', 'Nalanda', 'Rohtas', 'Samastipur', 'Madhubani', 'Saran', 'Siwan', 'Vaishali'],
  'Maharashtra': ['Mumbai City', 'Mumbai Suburban', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Aurangabad (Chhatrapati Sambhajinagar)', 'Solapur', 'Kolhapur', 'Amravati', 'Nanded', 'Jalgaon'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Kota', 'Bikaner', 'Ajmer', 'Udaipur', 'Bhilwara', 'Alwar', 'Bharatpur', 'Sikar', 'Pali', 'Barmer', 'Jaisalmer'],
  'Madhya Pradesh': ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar', 'Dewas', 'Satna', 'Ratlam', 'Rewa'],
  'West Bengal': ['Kolkata', 'North 24 Parganas', 'South 24 Parganas', 'Howrah', 'Hooghly', 'Purba Medinipur', 'Paschim Medinipur', 'Murshidabad', 'Darjeeling', 'Siliguri', 'Malda', 'Bardhaman'],
  'Odisha': ['Khurda (Bhubaneswar)', 'Cuttack', 'Ganjam', 'Sundargarh (Rourkela)', 'Puri', 'Balasore', 'Sambalpur', 'Mayurbhanj', 'Bhadrak', 'Koraput'],
  'Jharkhand': ['Ranchi', 'East Singhbhum (Jamshedpur)', 'Dhanbad', 'Bokaro', 'Hazaribagh', 'Deoghar', 'Dumka', 'Giridih', 'Palamu', 'Ramgarh'],
  'Karnataka': ['Bengaluru Urban', 'Bengaluru Rural', 'Mysuru', 'Hubballi-Dharwad', 'Belagavi', 'Mangaluru', 'Kalaburagi', 'Ballari', 'Tumakuru', 'Shivamogga'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tiruppur', 'Erode', 'Vellore', 'Thanjavur', 'Kanchipuram'],
  'Telangana': ['Hyderabad', 'Medchal-Malkajgiri', 'Rangareddy', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam', 'Nalgonda', 'Mahabubnagar'],
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada (NTR)', 'Guntur', 'Tirupati', 'Kurnool', 'Nellore', 'Kakinada', 'Anantapur', 'Kadapa'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Gandhinagar', 'Junagadh', 'Kutch', 'Mehsana'],
  'Delhi (NCT)': ['Central Delhi', 'New Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi', 'North East Delhi', 'North West Delhi', 'South East Delhi', 'South West Delhi'],
  'Meghalaya': ['East Khasi Hills (Shillong)', 'West Garo Hills (Tura)', 'Ribhoi', 'West Jaintia Hills'],
  'Manipur': ['Imphal West', 'Imphal East', 'Thoubal', 'Bishnupur', 'Churachandpur'],
  'Nagaland': ['Dimapur', 'Kohima', 'Mokokchung', 'Mon', 'Wokha'],
  'Tripura': ['West Tripura (Agartala)', 'Gomati', 'Dhalai', 'South Tripura'],
  'Arunachal Pradesh': ['Papum Pare (Itanagar)', 'Changlang', 'West Kameng', 'Pasighat'],
  'Mizoram': ['Aizawl', 'Lunglei', 'Champhai', 'Kolasib'],
  'Sikkim': ['Gangtok', 'Namchi', 'Gyalshing', 'Mangan'],
  'Chhattisgarh': ['Raipur', 'Durg (Bhilai)', 'Bilaspur', 'Korba', 'Rajnandgaon', 'Bastar (Jagdalpur)'],
  'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali (SAS Nagar)'],
  'Haryana': ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Hisar', 'Karnal', 'Rohtak'],
  'Kerala': ['Thiruvananthapuram', 'Ernakulam (Kochi)', 'Kozhikode', 'Thrissur', 'Kollam', 'Palakkad', 'Kannur', 'Malappuram'],
  'Uttarakhand': ['Dehradun', 'Haridwar', 'Nainital (Haldwani)', 'Udham Singh Nagar', 'Almora'],
  'Himachal Pradesh': ['Shimla', 'Kangra (Dharamshala)', 'Mandi', 'Solan', 'Kullu'],
  'Jammu & Kashmir': ['Srinagar', 'Jammu', 'Anantnag', 'Baramulla', 'Udhampur']
};

export const ALL_STATES = Object.keys(STATES_AND_DISTRICTS);
