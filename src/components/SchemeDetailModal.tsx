import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  FileText, 
  Building, 
  Coins, 
  MapPin, 
  Sparkles, 
  Bookmark, 
  ShieldCheck, 
  Clock, 
  HelpCircle,
  Layers,
  ChevronRight,
  Printer
} from 'lucide-react';
import { SchemeMatch, Language, DocumentChecklistState } from '../types';
import { TRANSLATIONS } from '../utils/translations';

interface SchemeDetailModalProps {
  match: SchemeMatch;
  isSaved: boolean;
  onToggleSave: (schemeId: string) => void;
  onClose: () => void;
  currentLang: Language;
  checklistState: DocumentChecklistState;
  onToggleDocument: (schemeId: string, docId: string) => void;
  onAskAboutScheme: (schemeName: string) => void;
}

export const SchemeDetailModal: React.FC<SchemeDetailModalProps> = ({
  match,
  isSaved,
  onToggleSave,
  onClose,
  currentLang,
  checklistState,
  onToggleDocument,
  onAskAboutScheme
}) => {
  const t = TRANSLATIONS[currentLang];
  const { scheme, matchScore, matchConfidence, comparisonMatrix, scoreBreakdown } = match;

  const [activeTab, setActiveTab] = useState<'overview' | 'why-match' | 'benefits' | 'documents' | 'roadmap'>('overview');
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);

  // Document checklist calculations
  const schemeDocs = scheme.documents;
  const currentSchemeChecks = checklistState[scheme.id] || {};
  const readyCount = schemeDocs.filter(d => currentSchemeChecks[d.id]).length;
  const totalCount = schemeDocs.length;

  const handleFetchAiExplanation = async () => {
    setLoadingAi(true);
    try {
      const res = await fetch('/api/ai-explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schemeId: scheme.id, userProfile: {} })
      });
      const data = await res.json();
      if (data.explanation) {
        setAiExplanation(data.explanation);
      }
    } catch (err) {
      console.error(err);
      setAiExplanation(`**Key Highlights for ${scheme.short_code}:**\n\n1. **Core Benefit**: ${scheme.benefits_summary}\n2. **Preparedness**: Keep your Aadhaar, bank passbook, and category certificates ready.\n3. **Application**: Apply directly via the official portal: ${scheme.official_application_url}.`);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150">
      
      <div 
        id={`modal-scheme-detail-${scheme.id}`}
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        
        {/* Modal Top Header */}
        <div className="p-5 sm:p-6 bg-slate-900 text-white flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-2">
            
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold flex items-center gap-1.5 ${
                matchConfidence === 'MATCH' 
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' 
                  : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
              }`}>
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                {matchScore}% RELEVANCE MATCH
              </span>

              <span className="text-[11px] font-bold px-2 py-0.5 bg-slate-800 text-slate-300 border border-slate-700 rounded-md">
                GROWTH STAGE: {scheme.growth_stage}
              </span>

              <span className="text-[11px] font-bold px-2 py-0.5 bg-slate-800 text-slate-300 border border-slate-700 rounded-md flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-400" />
                {scheme.deadline_text || 'Open Enrollment'}
              </span>
            </div>

            <h2 className="text-lg sm:text-2xl font-bold text-white tracking-tight leading-tight">
              {scheme.official_name}
            </h2>

            <p className="text-xs text-slate-300 flex items-center gap-1.5 font-medium">
              <Building className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{scheme.ministry_department}</span>
            </p>
          </div>

          {/* Header Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleSave(scheme.id)}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isSaved 
                  ? 'bg-amber-500 text-slate-950 border-amber-400' 
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
              }`}
              title={isSaved ? 'Remove from Saved' : 'Save Scheme'}
            >
              <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Section Navigation Tabs */}
        <div className="border-b border-slate-200 bg-slate-50 px-4 sm:px-6 flex items-center gap-1 sm:gap-2 overflow-x-auto shrink-0 py-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'overview' 
                ? 'bg-white text-amber-900 shadow-xs border border-slate-200' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Overview & Benefits
          </button>

          <button
            onClick={() => setActiveTab('why-match')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'why-match' 
                ? 'bg-white text-amber-900 shadow-xs border border-slate-200' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Why We Recommended This</span>
            <span className="w-2 h-2 rounded-full bg-amber-500" />
          </button>

          <button
            onClick={() => setActiveTab('documents')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'documents' 
                ? 'bg-white text-amber-900 shadow-xs border border-slate-200' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Document Checklist</span>
            <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 text-[10px] rounded-full font-extrabold">
              {readyCount}/{totalCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('roadmap')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'roadmap' 
                ? 'bg-white text-amber-900 shadow-xs border border-slate-200' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Application Roadmap
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
          
          {/* =========================================================
              TAB: OVERVIEW
             ========================================================= */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              
              {/* Short Description */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  About the Scheme
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed font-normal">
                  {scheme.description}
                </p>
              </div>

              {/* Financial Support Breakdown Box */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {scheme.max_loan_amount && (
                  <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
                    <p className="text-[11px] font-bold text-amber-900 uppercase">Max Funding / Loan Limit</p>
                    <p className="text-base font-extrabold text-amber-950 mt-0.5">{scheme.max_loan_amount}</p>
                  </div>
                )}

                {scheme.subsidy_percentage && (
                  <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                    <p className="text-[11px] font-bold text-emerald-900 uppercase">Government Subsidy</p>
                    <p className="text-base font-extrabold text-emerald-950 mt-0.5">{scheme.subsidy_percentage}</p>
                  </div>
                )}

                {scheme.interest_subvention && (
                  <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200">
                    <p className="text-[11px] font-bold text-indigo-900 uppercase">Interest Concession</p>
                    <p className="text-base font-extrabold text-indigo-950 mt-0.5">{scheme.interest_subvention}</p>
                  </div>
                )}
              </div>

              {/* Detailed Benefits List */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Key Benefits & Support Provided
                </h3>
                <div className="space-y-2">
                  {scheme.detailed_benefits.map((benefit, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-xs text-slate-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="leading-relaxed font-medium">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Target Beneficiaries */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Target Beneficiaries & Scope
                </h3>
                <div className="flex flex-wrap gap-2">
                  {scheme.target_beneficiaries.map((b, idx) => (
                    <span key={idx} className="px-3 py-1 bg-slate-100 text-slate-800 font-medium text-xs rounded-lg border border-slate-200">
                      {b}
                    </span>
                  ))}
                </div>
              </div>

              {/* AI Simplifier Button / Output */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                    <Sparkles className="w-4 h-4 text-amber-700" />
                    <span>Jargon-Free AI Explanation</span>
                  </div>
                  {!aiExplanation && (
                    <button
                      onClick={handleFetchAiExplanation}
                      disabled={loadingAi}
                      className="px-3 py-1 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors cursor-pointer"
                    >
                      {loadingAi ? 'Generating...' : 'Explain In Simple Terms'}
                    </button>
                  )}
                </div>

                {aiExplanation && (
                  <div className="pt-2 text-xs text-slate-800 space-y-2 whitespace-pre-line leading-relaxed">
                    {aiExplanation}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* =========================================================
              TAB: WHY WE RECOMMENDED THIS (Comparison Matrix)
             ========================================================= */}
          {activeTab === 'why-match' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Why We Recommended This Scheme
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Comparison between your provided entrepreneur profile and the scheme's statutory eligibility criteria.
                </p>
              </div>

              {/* Comparison Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-700 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-3">Eligibility Parameter</th>
                      <th className="p-3">Your Profile</th>
                      <th className="p-3">Scheme Requirement</th>
                      <th className="p-3 text-right">Match Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {comparisonMatrix.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3 font-semibold text-slate-900">
                          {item.field}
                        </td>
                        <td className="p-3 text-slate-700 font-medium">
                          {item.userValue}
                        </td>
                        <td className="p-3 text-slate-600">
                          {item.schemeRequirement}
                        </td>
                        <td className="p-3 text-right">
                          {item.matched ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              MATCHED
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-bold text-[10px]">
                              <AlertCircle className="w-3 h-3 text-amber-600" />
                              VERIFY
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Transparent Score Weights */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <p className="text-xs font-bold text-slate-900 mb-2">
                  Relevance Score Contribution
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                    <p className="text-[10px] text-slate-600 uppercase font-bold">Profile Fit (40%)</p>
                    <p className="text-sm font-extrabold text-slate-900 mt-0.5">{scoreBreakdown.profileScore} / 40</p>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                    <p className="text-[10px] text-slate-600 uppercase font-bold">Business Fit (30%)</p>
                    <p className="text-sm font-extrabold text-slate-900 mt-0.5">{scoreBreakdown.businessScore} / 30</p>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                    <p className="text-[10px] text-slate-600 uppercase font-bold">Location Fit (15%)</p>
                    <p className="text-sm font-extrabold text-slate-900 mt-0.5">{scoreBreakdown.locationScore} / 15</p>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                    <p className="text-[10px] text-slate-600 uppercase font-bold">Support Need (15%)</p>
                    <p className="text-sm font-extrabold text-slate-900 mt-0.5">{scoreBreakdown.supportScore} / 15</p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600 mt-2 italic">
                  {t.matchDisclaimer}
                </p>
              </div>

            </div>
          )}

          {/* =========================================================
              TAB: DOCUMENT CHECKLIST ("Get Application Ready")
             ========================================================= */}
          {activeTab === 'documents' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-amber-50/80 p-4 rounded-xl border border-amber-200">
                <div>
                  <h3 className="text-base font-bold text-amber-950">
                    Get Application Ready
                  </h3>
                  <p className="text-xs text-amber-900 mt-0.5">
                    Mark documents you have ready. No document uploads are required for your privacy.
                  </p>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <span className="text-lg font-black text-amber-950">{readyCount} / {totalCount}</span>
                  <span className="text-xs font-bold text-amber-800 ml-1.5">READY</span>
                </div>
              </div>

              {/* Checkbox List */}
              <div className="space-y-3">
                {schemeDocs.map((doc) => {
                  const isChecked = Boolean(currentSchemeChecks[doc.id]);
                  return (
                    <div 
                      key={doc.id}
                      onClick={() => onToggleDocument(scheme.id, doc.id)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                        isChecked 
                          ? 'bg-emerald-50/50 border-emerald-300 ring-1 ring-emerald-400/20' 
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onToggleDocument(scheme.id, doc.id)}
                        className="w-4 h-4 mt-0.5 rounded text-amber-600 focus:ring-amber-500 border-slate-300 cursor-pointer"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold ${isChecked ? 'text-emerald-950 line-through' : 'text-slate-900'}`}>
                            {doc.name}
                          </span>
                          {doc.isMandatory && (
                            <span className="px-1.5 py-0.2 bg-rose-50 text-rose-700 text-[10px] font-bold rounded border border-rose-200">
                              Mandatory
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5">
                          <strong>Purpose:</strong> {doc.purpose}
                        </p>
                        {doc.issuingAuthority && (
                          <p className="text-[10px] text-slate-600 mt-0.5">
                            <strong>Issuing Authority:</strong> {doc.issuingAuthority}
                          </p>
                        )}
                        {doc.tips && (
                          <p className="text-[10px] text-amber-800 bg-amber-50 p-1.5 rounded mt-1 font-medium">
                            💡 Tip: {doc.tips}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =========================================================
              TAB: APPLICATION ROADMAP
             ========================================================= */}
          {activeTab === 'roadmap' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Official Application Roadmap
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Follow these sequential verified steps to apply directly through the authorized government channel.
                </p>
              </div>

              {/* Step Timeline */}
              <div className="relative pl-6 sm:pl-8 space-y-6 before:content-[''] before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-amber-200">
                {scheme.application_roadmap.map((step) => (
                  <div key={step.stepNumber} className="relative">
                    
                    {/* Circle Pin */}
                    <div className="absolute -left-6 sm:-left-8 top-0.5 w-6 h-6 rounded-full bg-amber-600 text-white font-extrabold text-xs flex items-center justify-center shadow-xs">
                      {step.stepNumber}
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                          {step.title}
                        </h4>
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-md border border-slate-200">
                          Channel: {step.channel}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {step.description}
                      </p>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Modal Action Footer */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="truncate">
              <strong>Source:</strong> {scheme.official_source} (Verified: {scheme.last_verified})
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => onAskAboutScheme(scheme.official_name)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Ask AI About This</span>
            </button>

            <a
              id={`modal-apply-btn-${scheme.id}`}
              href={scheme.official_application_url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white text-xs font-extrabold shadow-sm hover:shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span>{t.applyOnOfficial}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

        </div>

      </div>
    </div>
  );
};
