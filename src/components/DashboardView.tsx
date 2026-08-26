import React, { useState } from 'react';
import { 
  Sparkles, 
  Bookmark, 
  Clock, 
  FileCheck2, 
  TrendingUp, 
  Target, 
  Edit3, 
  HelpCircle, 
  CheckCircle2, 
  Coins, 
  Wrench, 
  Rocket, 
  ShoppingBag, 
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  ChevronRight,
  Filter,
  Check
} from 'lucide-react';
import { 
  UserProfile, 
  SchemeMatch, 
  ReadinessScore, 
  ReadinessDimension,
  Language, 
  DocumentChecklistState,
  GrowthStage
} from '../types';
import { SchemeCard } from './SchemeCard';
import { buildGrowthJourney } from '../utils/journeyEngine';
import { TRANSLATIONS } from '../utils/translations';

interface DashboardViewProps {
  userProfile: UserProfile;
  matches: SchemeMatch[];
  readiness: ReadinessScore;
  savedSchemeIds: string[];
  checklistState: DocumentChecklistState;
  currentLang: Language;
  onToggleSave: (schemeId: string) => void;
  onViewDetails: (match: SchemeMatch) => void;
  onEditProfile: () => void;
  onToggleDocument: (schemeId: string, docId: string) => void;
  onOpenAiAssistant: () => void;
  activeDemoName: string | null;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  userProfile,
  matches,
  readiness,
  savedSchemeIds,
  checklistState,
  currentLang,
  onToggleSave,
  onViewDetails,
  onEditProfile,
  onToggleDocument,
  onOpenAiAssistant,
  activeDemoName
}) => {
  const t = TRANSLATIONS[currentLang];
  const [activeTab, setActiveTab] = useState<'matches' | 'journey' | 'readiness' | 'checklist' | 'deadlines' | 'saved'>('matches');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL');

  const journeyStages = buildGrowthJourney(matches);

  // Saved matches list
  const savedMatches = matches.filter(m => savedSchemeIds.includes(m.scheme.id));

  // Filtered matches
  const filteredMatches = matches.filter(m => {
    if (selectedCategoryFilter === 'ALL') return true;
    if (selectedCategoryFilter === 'HIGH_MATCH') return m.matchConfidence === 'MATCH';
    if (selectedCategoryFilter === 'LOAN') return m.scheme.support_types.includes('LOANS_CREDIT') || m.scheme.support_types.includes('FUNDING');
    if (selectedCategoryFilter === 'SUBSIDY') return m.scheme.support_types.includes('SUBSIDIES');
    if (selectedCategoryFilter === 'WOMEN') return m.scheme.eligible_genders.includes('Female');
    return true;
  });

  // Calculate master checklist aggregate
  const allRequiredDocs: { docId: string; name: string; purpose: string; schemeId: string; schemeName: string; isReady: boolean }[] = [];
  matches.slice(0, 5).forEach(m => {
    m.scheme.documents.forEach(d => {
      const isReady = Boolean(checklistState[m.scheme.id]?.[d.id]);
      allRequiredDocs.push({
        docId: d.id,
        name: d.name,
        purpose: d.purpose,
        schemeId: m.scheme.id,
        schemeName: m.scheme.short_code,
        isReady
      });
    });
  });

  const totalMasterDocs = allRequiredDocs.length;
  const readyMasterDocs = allRequiredDocs.filter(d => d.isReady).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      
      {/* Top Welcome & Profile Summary Bar */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
              Personalized Profile
            </span>
            <span className="text-xs text-slate-700 font-semibold">
              {matches.length} Potential Scheme Matches
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {t.dashboardTitle}
          </h1>

          <p className="text-xs text-slate-700 font-medium">
            {userProfile.socialCategory} {userProfile.gender ? `• ${userProfile.gender}` : ''} • {userProfile.businessSector} ({userProfile.businessStage}) • {userProfile.district}, {userProfile.state}
          </p>
        </div>

        {/* Profile Stats & Edit CTA */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-center">
            <p className="text-[10px] font-bold uppercase text-slate-700">Business Readiness</p>
            <p className="text-lg font-black text-amber-700">{readiness.overall} / 100</p>
          </div>

          <button
            id="dash-btn-edit-profile"
            onClick={onEditProfile}
            className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Update Profile</span>
          </button>
        </div>
      </div>

      {/* Main Dashboard Navigation Tabs */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 border-b border-slate-200">
        <button
          id="dash-tab-matches"
          onClick={() => setActiveTab('matches')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'matches'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Target className="w-3.5 h-3.5" />
          <span>{t.tabMatches} ({matches.length})</span>
        </button>

        <button
          id="dash-tab-journey"
          onClick={() => setActiveTab('journey')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'journey'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>{t.tabJourney}</span>
        </button>

        <button
          id="dash-tab-readiness"
          onClick={() => setActiveTab('readiness')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'readiness'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t.tabReadiness} ({readiness.overall}%)</span>
        </button>

        <button
          id="dash-tab-checklist"
          onClick={() => setActiveTab('checklist')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'checklist'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <FileCheck2 className="w-3.5 h-3.5" />
          <span>{t.tabChecklist} ({readyMasterDocs}/{totalMasterDocs})</span>
        </button>

        <button
          id="dash-tab-deadlines"
          onClick={() => setActiveTab('deadlines')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'deadlines'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>{t.tabDeadlines}</span>
        </button>

        <button
          id="dash-tab-saved"
          onClick={() => setActiveTab('saved')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'saved'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>{t.tabSaved} ({savedMatches.length})</span>
        </button>
      </div>

      {/* =============================================================
          TAB 1: TOP MATCHES
         ============================================================= */}
      {activeTab === 'matches' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          
          {/* Filter Chips Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" />
                Filter:
              </span>
              {[
                { id: 'ALL', label: 'All Matches' },
                { id: 'HIGH_MATCH', label: '🟢 High Matches (≥75%)' },
                { id: 'LOAN', label: 'Loans & Capital' },
                { id: 'SUBSIDY', label: 'Subsidies' },
                { id: 'WOMEN', label: 'Women Focused' }
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedCategoryFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategoryFilter === f.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <p className="text-xs text-slate-700 font-medium">
              Showing {filteredMatches.length} schemes
            </p>
          </div>

          {/* Scheme Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredMatches.map((match) => (
              <SchemeCard
                key={match.scheme.id}
                match={match}
                isSaved={savedSchemeIds.includes(match.scheme.id)}
                onToggleSave={onToggleSave}
                onViewDetails={onViewDetails}
                currentLang={currentLang}
              />
            ))}
          </div>

        </div>
      )}

      {/* =============================================================
          TAB 2: GROWTH JOURNEY
         ============================================================= */}
      {activeTab === 'journey' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          
          <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200">
            <h2 className="text-base font-bold text-amber-950">
              Your Entrepreneurship Growth Pathway
            </h2>
            <p className="text-xs text-amber-900 mt-0.5">
              Government schemes structured chronologically across 5 business development milestones.
            </p>
          </div>

          <div className="space-y-6">
            {journeyStages.map((stg) => (
              <div 
                key={stg.id}
                className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
                      {stg.title}
                    </h3>
                    <p className="text-xs text-slate-600 font-medium">{stg.subtitle}</p>
                  </div>

                  <span className="text-[11px] font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md self-start sm:self-auto">
                    {stg.schemes.length} Matched Schemes in this Phase
                  </span>
                </div>

                {/* Key Milestones in this stage */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Recommended Stage Milestones
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-700">
                    {stg.milestones.map((m, idx) => (
                      <div key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{m}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Schemes in this stage */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                  {stg.schemes.map((m) => (
                    <div 
                      key={m.scheme.id}
                      onClick={() => onViewDetails(m)}
                      className="p-4 rounded-xl border border-slate-200 hover:border-amber-400/80 bg-white hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-100 text-amber-900 rounded">
                            {m.matchScore}% Match
                          </span>
                          <span className="text-[10px] text-slate-700 truncate font-semibold">
                            {m.scheme.short_code}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900 line-clamp-2">
                          {m.scheme.official_name}
                        </h4>
                        <p className="text-[11px] text-slate-700 mt-1 line-clamp-2 font-medium">
                          {m.scheme.benefits_summary}
                        </p>
                      </div>
                      <p className="text-[11px] font-bold text-amber-700 mt-3 flex items-center gap-1">
                        <span>View Scheme</span>
                        <ChevronRight className="w-3 h-3" />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* =============================================================
          TAB 3: BUSINESS READINESS ASSESSMENT
         ============================================================= */}
      {activeTab === 'readiness' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="px-3 py-1 bg-amber-100 text-amber-900 text-xs font-bold rounded-full">
                UdyamSathi Diagnostic
              </span>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                {t.readinessTitle}
              </h2>
              <p className="text-xs text-slate-700 leading-relaxed font-medium">
                {t.readinessDisclaimer} This assessment highlights key areas where formalising or adopting digital tools can help you unlock higher bank limits and central capital subsidies.
              </p>
            </div>

            {/* Score Ring / Gauge Badge */}
            <div className="p-5 rounded-2xl bg-gradient-to-tr from-amber-600 to-amber-500 text-white text-center shrink-0 shadow-md">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-100">Overall Readiness</p>
              <p className="text-4xl font-black font-display my-1">{readiness.overall}<span className="text-lg font-bold text-amber-200">/100</span></p>
              <p className="text-[11px] font-medium text-amber-100">Strong Foundation</p>
            </div>
          </div>

          {/* 5 Readiness Dimensions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(Object.entries(readiness.dimensions) as [string, ReadinessDimension][]).map(([key, dim]) => (
              <div key={key} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    {dim.label}
                  </h3>
                  <span className="text-xs font-extrabold text-amber-700">
                    {dim.score} / {dim.max}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-amber-600 h-full rounded-full"
                    style={{ width: `${(dim.score / dim.max) * 100}%` }}
                  />
                </div>

                <p className="text-xs text-slate-700 font-medium">
                  💡 {dim.tip}
                </p>
              </div>
            ))}
          </div>

          {/* Actionable Recommendations */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Recommended Next Actions to Boost Scheme Eligibility
            </h3>
            <div className="space-y-2">
              {readiness.recommendations.map((rec, idx) => (
                <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-2.5 text-xs text-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed font-medium">{rec}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* =============================================================
          TAB 4: MASTER DOCUMENT CHECKLIST
         ============================================================= */}
      {activeTab === 'checklist' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Master Document Checklist
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Aggregated document requirements across your top 5 matched schemes. Check off items you already possess.
              </p>
            </div>
            <div className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-center shrink-0">
              <p className="text-xs font-bold text-amber-900">{readyMasterDocs} of {totalMasterDocs} Prepared</p>
              <p className="text-[10px] text-amber-700">{Math.round((readyMasterDocs / Math.max(1, totalMasterDocs)) * 100)}% Complete</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {allRequiredDocs.map((item, idx) => (
              <div
                key={`${item.schemeId}-${item.docId}-${idx}`}
                onClick={() => onToggleDocument(item.schemeId, item.docId)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                  item.isReady 
                    ? 'bg-emerald-50/50 border-emerald-300' 
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className={`w-4 h-4 mt-0.5 rounded border flex items-center justify-center ${
                  item.isReady ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300'
                }`}>
                  {item.isReady && <Check className="w-3 h-3 stroke-[3]" />}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-bold ${item.isReady ? 'text-emerald-950 line-through' : 'text-slate-900'}`}>
                      {item.name}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded">
                      {item.schemeName}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {item.purpose}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* =============================================================
          TAB 5: DEADLINES & ALERTS
         ============================================================= */}
      {activeTab === 'deadlines' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Scheme Status & Application Windows
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Verified enrollment cycles and deadline notifications for matched schemes.
              </p>
            </div>

            <div className="space-y-3">
              {matches.map((m) => (
                <div key={m.scheme.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{m.scheme.official_name}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded">
                        Active
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      <strong>Application Window:</strong> {m.scheme.deadline_text || 'Open Year-Round on Official Portal'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600">Verified: {m.scheme.last_verified}</span>
                    <button
                      onClick={() => onViewDetails(m)}
                      className="px-3 py-1.5 text-xs font-bold bg-slate-900 hover:bg-amber-600 text-white rounded-lg transition-colors cursor-pointer"
                    >
                      View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* =============================================================
          TAB 6: SAVED SCHEMES
         ============================================================= */}
      {activeTab === 'saved' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              Your Saved Schemes ({savedMatches.length})
            </h2>
          </div>

          {savedMatches.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
              <Bookmark className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No saved schemes yet</p>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                Click the bookmark icon on any scheme card to save it for quick review later.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedMatches.map((match) => (
                <SchemeCard
                  key={match.scheme.id}
                  match={match}
                  isSaved={true}
                  onToggleSave={onToggleSave}
                  onViewDetails={onViewDetails}
                  currentLang={currentLang}
                />
              ))}
            </div>
          )}

        </div>
      )}

    </div>
  );
};
