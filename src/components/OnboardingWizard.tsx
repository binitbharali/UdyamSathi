import React, { useState } from 'react';
import { 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  Check, 
  HelpCircle, 
  User, 
  Building2, 
  Briefcase, 
  Lightbulb, 
  AlertCircle, 
  Coins, 
  Landmark, 
  TrendingUp, 
  GraduationCap, 
  Laptop, 
  Factory, 
  ShoppingBag, 
  Package, 
  Globe2, 
  Users, 
  FileText,
  Scissors,
  UtensilsCrossed,
  Shirt,
  Palmtree,
  Stethoscope,
  BookOpen,
  HardHat,
  Truck,
  Layers
} from 'lucide-react';
import { 
  UserProfile, 
  Gender, 
  SocialCategory, 
  EntrepreneurStatus, 
  BusinessStage, 
  BusinessSector, 
  EnterpriseType, 
  TurnoverRange, 
  SupportNeed, 
  BusinessChallenge,
  Language
} from '../types';
import { ALL_STATES, STATES_AND_DISTRICTS } from '../data/schemes';
import { TRANSLATIONS } from '../utils/translations';

interface OnboardingWizardProps {
  initialProfile?: UserProfile | null;
  onComplete: (profile: UserProfile) => void;
  onCancel: () => void;
  currentLang: Language;
}

const DEFAULT_PROFILE: UserProfile = {
  age: 28,
  gender: 'Female',
  state: 'Assam',
  district: 'Kamrup Metropolitan (Guwahati)',
  socialCategory: 'OBC',
  disabilityStatus: false,
  education: 'Higher Secondary (12th)',
  currentStatus: 'Existing entrepreneur',
  businessStage: 'Existing',
  businessSector: 'Handicrafts',
  businessState: 'Assam',
  businessDistrict: 'Kamrup Metropolitan (Guwahati)',
  enterpriseType: 'Micro',
  businessAgeYears: 2,
  annualTurnover: '< ₹5 Lakhs',
  supportNeeds: ['FUNDING', 'MARKET_ACCESS', 'DIGITALISATION'],
  challenges: ['Lack of capital', 'Finding customers']
};

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  initialProfile,
  onComplete,
  onCancel,
  currentLang
}) => {
  const t = TRANSLATIONS[currentLang];
  const [step, setStep] = useState<number>(1);
  const [profile, setProfile] = useState<UserProfile>(initialProfile || DEFAULT_PROFILE);

  const districtsForState = STATES_AND_DISTRICTS[profile.state] || STATES_AND_DISTRICTS['Assam'] || [];

  const handleSupportToggle = (need: SupportNeed) => {
    const current = profile.supportNeeds;
    if (current.includes(need)) {
      if (current.length > 1) {
        setProfile({ ...profile, supportNeeds: current.filter(n => n !== need) });
      }
    } else {
      setProfile({ ...profile, supportNeeds: [...current, need] });
    }
  };

  const handleChallengeToggle = (challenge: BusinessChallenge) => {
    const current = profile.challenges;
    if (current.includes(challenge)) {
      if (current.length > 1) {
        setProfile({ ...profile, challenges: current.filter(c => c !== challenge) });
      }
    } else {
      setProfile({ ...profile, challenges: [...current, challenge] });
    }
  };

  const sectorOptions: { id: BusinessSector; label: string; icon: React.ReactNode }[] = [
    { id: 'Manufacturing', label: 'Manufacturing', icon: <Factory className="w-5 h-5 text-amber-600" /> },
    { id: 'Handicrafts', label: 'Handicrafts & Artisans', icon: <Scissors className="w-5 h-5 text-amber-600" /> },
    { id: 'Food processing', label: 'Food Processing & Agro', icon: <UtensilsCrossed className="w-5 h-5 text-amber-600" /> },
    { id: 'Textile', label: 'Textile & Garments', icon: <Shirt className="w-5 h-5 text-amber-600" /> },
    { id: 'Retail', label: 'Retail & Local Trade', icon: <ShoppingBag className="w-5 h-5 text-amber-600" /> },
    { id: 'Services', label: 'Services & Repair', icon: <Briefcase className="w-5 h-5 text-amber-600" /> },
    { id: 'Technology', label: 'Digital & IT Services', icon: <Laptop className="w-5 h-5 text-amber-600" /> },
    { id: 'Tourism', label: 'Tourism & Hospitality', icon: <Palmtree className="w-5 h-5 text-amber-600" /> },
    { id: 'Healthcare', label: 'Healthcare & Wellness', icon: <Stethoscope className="w-5 h-5 text-amber-600" /> },
    { id: 'Education', label: 'Education & Training', icon: <BookOpen className="w-5 h-5 text-amber-600" /> },
    { id: 'Construction', label: 'Construction & Materials', icon: <HardHat className="w-5 h-5 text-amber-600" /> },
    { id: 'Logistics', label: 'Transport & Logistics', icon: <Truck className="w-5 h-5 text-amber-600" /> },
    { id: 'Other', label: 'Other Activities', icon: <Layers className="w-5 h-5 text-amber-600" /> }
  ];

  const supportNeedCards: { id: SupportNeed; title: string; desc: string; icon: React.ReactNode }[] = [
    { id: 'FUNDING', title: '💰 FUNDING', desc: 'Grants, equity, and seed capital assistance', icon: <Coins className="w-5 h-5 text-amber-600" /> },
    { id: 'LOANS_CREDIT', title: '🏦 LOANS & CREDIT', desc: 'Collateral-free low-interest bank loans (4%-5%)', icon: <Landmark className="w-5 h-5 text-emerald-600" /> },
    { id: 'SUBSIDIES', title: '📦 SUBSIDIES', desc: 'Capital subsidies & margin money (up to 35%)', icon: <Package className="w-5 h-5 text-blue-600" /> },
    { id: 'EQUIPMENT_INFRASTRUCTURE', title: '🏭 EQUIPMENT & INFRASTRUCTURE', desc: 'Toolkits, modern plant & machinery support', icon: <Factory className="w-5 h-5 text-purple-600" /> },
    { id: 'TRAINING_SKILLS', title: '🎓 TRAINING & SKILLS', desc: 'Free vocational training with daily stipend', icon: <GraduationCap className="w-5 h-5 text-indigo-600" /> },
    { id: 'MARKET_ACCESS', title: '🛍️ MARKET ACCESS', desc: 'Exhibition stalls, GeM onboarding & buyer connect', icon: <ShoppingBag className="w-5 h-5 text-rose-600" /> },
    { id: 'DIGITALISATION', title: '💻 DIGITALISATION', desc: 'UPI incentives, e-commerce & digital tools', icon: <Laptop className="w-5 h-5 text-cyan-600" /> },
    { id: 'BUSINESS_FORMALISATION', title: '📝 BUSINESS FORMALISATION', desc: 'Free Udyam certificate & Priority Sector status', icon: <FileText className="w-5 h-5 text-teal-600" /> },
    { id: 'BUSINESS_EXPANSION', title: '📈 BUSINESS EXPANSION', desc: 'Second loan tranches & larger unit scale-up', icon: <TrendingUp className="w-5 h-5 text-amber-600" /> },
    { id: 'INNOVATION', title: '💡 INNOVATION', desc: 'Incubation, product trial runs & prototyping', icon: <Lightbulb className="w-5 h-5 text-yellow-600" /> },
    { id: 'EXPORT_SUPPORT', title: '🌐 EXPORT SUPPORT', desc: 'International exhibitions & quality certification', icon: <Globe2 className="w-5 h-5 text-blue-600" /> },
    { id: 'EMPLOYMENT_SUPPORT', title: '👥 EMPLOYMENT SUPPORT', desc: 'Wage incentives & artisan apprentice programs', icon: <Users className="w-5 h-5 text-emerald-600" /> }
  ];

  const challengeList: BusinessChallenge[] = [
    'Lack of capital',
    'Difficulty getting credit',
    'Lack of equipment',
    'Lack of skills',
    'Finding customers',
    'Marketing',
    'Digital technology',
    'Business registration',
    'Expansion',
    'Market access',
    'Finding workers',
    'Other'
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-10">
      
      {/* Header & Step Tracker */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-amber-100 text-amber-900 font-extrabold text-xs tracking-wider rounded-md uppercase">
              {t.stepOf} {step} {t.of} 5
            </span>
            <span className="text-xs text-slate-600 font-medium">
              {step === 1 && 'About You'}
              {step === 2 && 'Your Business'}
              {step === 3 && 'What You Need'}
              {step === 4 && 'Key Challenges'}
              {step === 5 && 'Review Profile'}
            </span>
          </div>

          <button
            id="wizard-btn-cancel"
            onClick={onCancel}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-2 py-1 rounded"
          >
            Cancel
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
          <div 
            className="bg-amber-600 h-full rounded-full transition-all duration-300 ease-out"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Questionnaire Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
        
        {/* ============================================================
            STEP 1: ABOUT YOU
           ============================================================ */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {t.step1Heading}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {t.step1Subtitle}
              </p>
            </div>

            <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
              <HelpCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong>Why this is asked:</strong> Government schemes like Stand-Up India, NSFDC, NSTFDC, and TREAD have reserved capital subsidies and lower interest rates for specific categories (e.g. Women, SC, ST, Divyangjan).
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Age */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t.ageLabel} (Years)
                </label>
                <input
                  type="number"
                  min={18}
                  max={85}
                  value={profile.age || 28}
                  onChange={(e) => setProfile({ ...profile, age: parseInt(e.target.value) || 18 })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-hidden text-sm font-medium"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t.genderLabel}
                </label>
                <select
                  value={profile.gender || 'Female'}
                  onChange={(e) => setProfile({ ...profile, gender: e.target.value as Gender })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-hidden text-sm font-medium bg-white"
                >
                  <option value="Female">Female (Woman Entrepreneur)</option>
                  <option value="Male">Male</option>
                  <option value="Transgender">Transgender</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              {/* State */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t.stateLabel}
                </label>
                <select
                  value={profile.state}
                  onChange={(e) => {
                    const newState = e.target.value;
                    const districts = STATES_AND_DISTRICTS[newState] || [];
                    setProfile({
                      ...profile,
                      state: newState,
                      district: districts[0] || '',
                      businessState: newState,
                      businessDistrict: districts[0] || ''
                    });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-hidden text-sm font-medium bg-white"
                >
                  {ALL_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              {/* District */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t.districtLabel}
                </label>
                <select
                  value={profile.district}
                  onChange={(e) => setProfile({ 
                    ...profile, 
                    district: e.target.value,
                    businessDistrict: e.target.value 
                  })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-hidden text-sm font-medium bg-white"
                >
                  {districtsForState.map((dst) => (
                    <option key={dst} value={dst}>{dst}</option>
                  ))}
                </select>
              </div>

              {/* Social Category */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t.socialCategoryLabel}
                </label>
                <select
                  value={profile.socialCategory}
                  onChange={(e) => setProfile({ ...profile, socialCategory: e.target.value as SocialCategory })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-hidden text-sm font-medium bg-white"
                >
                  <option value="General">General</option>
                  <option value="OBC">Other Backward Class (OBC)</option>
                  <option value="SC">Scheduled Caste (SC)</option>
                  <option value="ST">Scheduled Tribe (ST)</option>
                  <option value="Minority">Notified Religious Minority</option>
                </select>
              </div>

              {/* Disability Status */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t.disabilityLabel}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setProfile({ ...profile, disabilityStatus: true })}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all text-center ${
                      profile.disabilityStatus 
                        ? 'bg-amber-600 text-white border-amber-600' 
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    Yes (40%+ / UDID)
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfile({ ...profile, disabilityStatus: false })}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all text-center ${
                      !profile.disabilityStatus 
                        ? 'bg-amber-600 text-white border-amber-600' 
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    No / None
                  </button>
                </div>
              </div>

              {/* Education */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Education Level
                </label>
                <select
                  value={profile.education || 'Higher Secondary (12th)'}
                  onChange={(e) => setProfile({ ...profile, education: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-hidden text-sm font-medium bg-white"
                >
                  <option value="No formal education">No formal education</option>
                  <option value="Below 8th pass">Below 8th pass</option>
                  <option value="8th pass">8th pass</option>
                  <option value="Secondary (10th)">Secondary (10th)</option>
                  <option value="Higher Secondary (12th)">Higher Secondary (12th)</option>
                  <option value="Vocational / ITI / Diploma">Vocational / ITI / Diploma</option>
                  <option value="Graduate">Graduate</option>
                  <option value="Post Graduate">Post Graduate</option>
                </select>
              </div>

              {/* Current Status */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t.statusLabel}
                </label>
                <select
                  value={profile.currentStatus}
                  onChange={(e) => setProfile({ ...profile, currentStatus: e.target.value as EntrepreneurStatus })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-hidden text-sm font-medium bg-white"
                >
                  <option value="Aspiring entrepreneur">Aspiring entrepreneur (Planning new business)</option>
                  <option value="New entrepreneur">New entrepreneur (Just started &lt;1 year)</option>
                  <option value="Existing entrepreneur">Existing entrepreneur (Running micro-business)</option>
                  <option value="Expanding entrepreneur">Expanding entrepreneur (Looking to scale up)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 2: YOUR BUSINESS
           ============================================================ */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {t.step2Heading}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {t.step2Subtitle}
              </p>
            </div>

            {/* Business Stage */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                {t.stageLabel}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(['Planning', 'Starting', 'Existing', 'Expanding'] as BusinessStage[]).map((stg) => (
                  <button
                    key={stg}
                    type="button"
                    onClick={() => setProfile({ ...profile, businessStage: stg })}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all text-center flex flex-col items-center gap-1 cursor-pointer ${
                      profile.businessStage === stg 
                        ? 'bg-amber-50 border-amber-600 text-amber-900 ring-2 ring-amber-600/20' 
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{stg}</span>
                    <span className="text-[10px] text-slate-600 font-normal">
                      {stg === 'Planning' && 'Idea phase'}
                      {stg === 'Starting' && '0-1 yr setup'}
                      {stg === 'Existing' && 'Active unit'}
                      {stg === 'Expanding' && 'Growth stage'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Business Sector Card Grid */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                {t.sectorLabel} (Select primary sector)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-72 overflow-y-auto p-1">
                {sectorOptions.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setProfile({ ...profile, businessSector: sec.id })}
                    className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer ${
                      profile.businessSector === sec.id
                        ? 'bg-amber-50 border-amber-600 text-amber-950 ring-2 ring-amber-600/20 font-bold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    <div className="shrink-0 p-1.5 bg-amber-100/60 rounded-lg">
                      {sec.icon}
                    </div>
                    <span className="text-xs">{sec.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {/* Enterprise Type */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t.enterpriseTypeLabel}
                </label>
                <select
                  value={profile.enterpriseType}
                  onChange={(e) => setProfile({ ...profile, enterpriseType: e.target.value as EnterpriseType })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-hidden text-sm font-medium bg-white"
                >
                  <option value="Micro">Micro Enterprise (Plant/Machinery &lt; ₹1 Cr)</option>
                  <option value="Informal / unregistered">Informal / Unregistered (Home-based / Street vendor)</option>
                  <option value="Small">Small Enterprise (&lt; ₹10 Cr)</option>
                  <option value="Startup">Registered Startup</option>
                  <option value="Medium">Medium Enterprise</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Annual Turnover */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t.turnoverLabel}
                </label>
                <select
                  value={profile.annualTurnover}
                  onChange={(e) => setProfile({ ...profile, annualTurnover: e.target.value as TurnoverRange })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-hidden text-sm font-medium bg-white"
                >
                  <option value="< ₹5 Lakhs">&lt; ₹5 Lakhs (Micro / Petty business)</option>
                  <option value="₹5L - ₹25 Lakhs">₹5 Lakhs – ₹25 Lakhs</option>
                  <option value="₹25L - ₹1 Crore">₹25 Lakhs – ₹1 Crore</option>
                  <option value="₹1 Cr - ₹5 Crore">₹1 Crore – ₹5 Crore</option>
                  <option value="> ₹5 Crore">&gt; ₹5 Crore</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 3: WHAT DO YOU NEED?
           ============================================================ */}
        {step === 3 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {t.step3Heading}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {t.step3Subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {supportNeedCards.map((card) => {
                const isSelected = profile.supportNeeds.includes(card.id);
                return (
                  <button
                    key={card.id}
                    type="button"
                    id={`wizard-need-${card.id}`}
                    onClick={() => handleSupportToggle(card.id)}
                    className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer relative ${
                      isSelected
                        ? 'bg-amber-50/80 border-amber-600 ring-2 ring-amber-600/20 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}
                    <div>
                      <div className="mb-2">
                        {card.icon}
                      </div>
                      <p className="text-xs font-bold text-slate-900">
                        {card.title}
                      </p>
                      <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">
                        {card.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 4: YOUR BIGGEST CHALLENGE
           ============================================================ */}
        {step === 4 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {t.step4Heading}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {t.step4Subtitle} (Select all that apply)
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {challengeList.map((ch) => {
                const isSelected = profile.challenges.includes(ch);
                return (
                  <button
                    key={ch}
                    type="button"
                    id={`wizard-challenge-${ch.replace(/\s+/g, '-').toLowerCase()}`}
                    onClick={() => handleChallengeToggle(ch)}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-amber-50 border-amber-600 text-amber-950 ring-2 ring-amber-600/20 font-bold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    <span className="text-xs">{ch}</span>
                    <div className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                      isSelected ? 'bg-amber-600 border-amber-600 text-white' : 'border-slate-300'
                    }`}>
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 5: REVIEW & FIND MATCHES
           ============================================================ */}
        {step === 5 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {t.reviewProfile}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Confirm your details before running the UdyamSathi matching engine.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Profile Card */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-amber-600" />
                    Entrepreneur Profile
                  </span>
                  <button
                    onClick={() => setStep(1)}
                    className="text-xs text-amber-700 font-bold hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <div className="text-xs text-slate-700 space-y-1">
                  <p><span className="font-semibold text-slate-600">Category:</span> {profile.socialCategory} {profile.gender && `• ${profile.gender}`}</p>
                  <p><span className="font-semibold text-slate-600">Location:</span> {profile.district}, {profile.state}</p>
                  <p><span className="font-semibold text-slate-600">Divyangjan (PwD):</span> {profile.disabilityStatus ? 'Yes (Benchmark >40%)' : 'No'}</p>
                  <p><span className="font-semibold text-slate-600">Status:</span> {profile.currentStatus}</p>
                </div>
              </div>

              {/* Business Card */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-amber-600" />
                    Business Profile
                  </span>
                  <button
                    onClick={() => setStep(2)}
                    className="text-xs text-amber-700 font-bold hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <div className="text-xs text-slate-700 space-y-1">
                  <p><span className="font-semibold text-slate-600">Sector:</span> {profile.businessSector}</p>
                  <p><span className="font-semibold text-slate-600">Stage:</span> {profile.businessStage}</p>
                  <p><span className="font-semibold text-slate-600">Enterprise:</span> {profile.enterpriseType}</p>
                  <p><span className="font-semibold text-slate-600">Annual Turnover:</span> {profile.annualTurnover}</p>
                </div>
              </div>

              {/* Support Needs */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Coins className="w-4 h-4 text-amber-600" />
                    Support Required
                  </span>
                  <button
                    onClick={() => setStep(3)}
                    className="text-xs text-amber-700 font-bold hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {profile.supportNeeds.map((nd) => (
                    <span key={nd} className="px-2 py-0.5 bg-amber-100 text-amber-900 font-medium text-[11px] rounded">
                      {nd.replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>

              {/* Challenges */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    Key Challenges
                  </span>
                  <button
                    onClick={() => setStep(4)}
                    className="text-xs text-amber-700 font-bold hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {profile.challenges.map((ch) => (
                    <span key={ch} className="px-2 py-0.5 bg-slate-200 text-slate-800 font-medium text-[11px] rounded">
                      {ch}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Action Footer Navigation */}
        <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between">
          {step > 1 ? (
            <button
              id="wizard-btn-prev"
              onClick={() => setStep(step - 1)}
              className="px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.back}</span>
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              id="wizard-btn-next"
              onClick={() => setStep(step + 1)}
              className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <span>{t.continue}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              id="wizard-btn-submit"
              onClick={() => onComplete(profile)}
              className="px-8 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t.findMatches}</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
