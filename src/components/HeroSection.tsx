import React from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  TrendingUp, 
  Users, 
  BadgePercent, 
  Coins, 
  Building,
  HeartHandshake
} from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../utils/translations';
import { DemoProfileItem } from '../data/demoProfiles';

interface HeroSectionProps {
  currentLang: Language;
  onStartQuestionnaire: () => void;
  onOpenExplore: () => void;
  onSelectDemoProfile?: (demo: DemoProfileItem) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  currentLang,
  onStartQuestionnaire,
  onOpenExplore
}) => {
  const t = TRANSLATIONS[currentLang];

  return (
    <section className="relative overflow-hidden pt-8 pb-16 md:pt-14 md:pb-24 bg-gradient-to-b from-amber-50/40 via-white to-slate-50 border-b border-slate-200">
      
      {/* Background Decorative Accents */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-200/20 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/3 left-10 w-72 h-72 bg-emerald-200/20 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Tagline Pill */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/80 border border-amber-300/80 text-amber-900 text-xs font-semibold shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-700" />
            <span>{t.tagline}</span>
          </div>
        </div>

        {/* Hero Title & Subheading */}
        <div className="text-center max-w-4xl mx-auto space-y-4">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
            {t.heroHeadline}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
            {t.heroSubhead}
          </p>

          {/* Action CTAs */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              id="hero-btn-check-matches"
              onClick={onStartQuestionnaire}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-bold text-sm tracking-wide shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 group cursor-pointer"
            >
              <span>{t.ctaCheckMatches}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              id="hero-btn-explore"
              onClick={onOpenExplore}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm border border-slate-300 shadow-2xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{t.ctaExploreSupport}</span>
            </button>
          </div>

          {/* Target Group Badges */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-slate-700">
            <span className="text-slate-600 font-semibold">Priority Focus:</span>
            <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-md shadow-2xs flex items-center gap-1">
              👩 Women Entrepreneurs
            </span>
            <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-md shadow-2xs flex items-center gap-1">
              🌱 SC / ST Business Owners
            </span>
            <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-md shadow-2xs flex items-center gap-1">
              ♿ Divyangjan (PwD)
            </span>
            <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-md shadow-2xs flex items-center gap-1">
              🪡 Traditional Artisans & Vishwakarmas
            </span>
            <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-md shadow-2xs flex items-center gap-1">
              🏡 Rural & Micro Enterprises
            </span>
          </div>
        </div>

        {/* Three Step Flow Cards (01, 02, 03) */}
        <div className="mt-14 sm:mt-20">
          <div className="text-center mb-8">
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Simple 3-Step Discovery Flow
            </h2>
            <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              {t.howItWorksTitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
            
            {/* Step 1 Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-shadow relative">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 font-extrabold text-sm flex items-center justify-center mb-4 border border-amber-200">
                01
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                {t.step1Title.replace('01 — ', '')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.step1Desc}
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-amber-800 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
                <span>No complex documents needed</span>
              </div>
            </div>

            {/* Step 2 Card */}
            <div className="bg-white rounded-2xl p-6 border border-amber-200 shadow-sm hover:shadow-md transition-shadow relative ring-2 ring-amber-500/10">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 font-extrabold text-sm flex items-center justify-center mb-4 border border-emerald-200">
                02
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                {t.step2Title.replace('02 — ', '')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.step2Desc}
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-emerald-800 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Transparent scoring & match reasons</span>
              </div>
            </div>

            {/* Step 3 Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-shadow relative">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-800 font-extrabold text-sm flex items-center justify-center mb-4 border border-indigo-200">
                03
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                {t.step3Title.replace('03 — ', '')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.step3Desc}
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-indigo-800 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                <span>Direct official portal links & checklists</span>
              </div>
            </div>
          </div>
        </div>

        {/* Civic-Tech Trust & Transparency Metrics */}
        <div className="mt-12 pt-8 border-t border-slate-200/80 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="p-3">
            <p className="text-2xl font-extrabold text-slate-900 font-display">100%</p>
            <p className="text-xs text-slate-600 font-medium">Free & Non-commercial</p>
          </div>
          <div className="p-3">
            <p className="text-2xl font-extrabold text-amber-700 font-display">₹10K - ₹5Cr</p>
            <p className="text-xs text-slate-600 font-medium">Verified Loan & Grant Schemes</p>
          </div>
          <div className="p-3">
            <p className="text-2xl font-extrabold text-slate-900 font-display">Rule-Based</p>
            <p className="text-xs text-slate-600 font-medium">Deterministic Scoring Engine</p>
          </div>
          <div className="p-3">
            <p className="text-2xl font-extrabold text-emerald-700 font-display">Privacy-First</p>
            <p className="text-xs text-slate-600 font-medium">No Document Upload Required</p>
          </div>
        </div>

      </div>
    </section>
  );
};
