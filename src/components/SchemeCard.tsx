import React from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  Bookmark, 
  ExternalLink, 
  ArrowRight, 
  Building, 
  Coins, 
  Layers, 
  Clock, 
  ShieldCheck
} from 'lucide-react';
import { SchemeMatch, Language } from '../types';
import { TRANSLATIONS } from '../utils/translations';

interface SchemeCardProps {
  match: SchemeMatch;
  isSaved: boolean;
  onToggleSave: (schemeId: string) => void;
  onViewDetails: (match: SchemeMatch) => void;
  currentLang: Language;
}

export const SchemeCard: React.FC<SchemeCardProps> = ({
  match,
  isSaved,
  onToggleSave,
  onViewDetails,
  currentLang
}) => {
  const t = TRANSLATIONS[currentLang];
  const { scheme, matchScore, matchConfidence, matchReasons, scoreBreakdown } = match;

  const isHighMatch = matchConfidence === 'MATCH';

  return (
    <div 
      id={`scheme-card-${scheme.id}`}
      className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all p-5 sm:p-6 flex flex-col justify-between relative group"
    >
      <div>
        
        {/* Top Badges & Score Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          
          {/* Score Badge */}
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold shadow-2xs ${
              isHighMatch 
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-300' 
                : 'bg-amber-50 text-amber-900 border border-amber-300'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isHighMatch ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span>{matchScore}% MATCH</span>
            </span>

            {/* Growth Stage Tag */}
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">
              STAGE: {scheme.growth_stage}
            </span>
          </div>

          {/* Bookmark Button */}
          <button
            id={`btn-save-${scheme.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(scheme.id);
            }}
            title={isSaved ? 'Remove from Saved' : 'Save Scheme'}
            className={`p-2 rounded-xl border transition-all cursor-pointer ${
              isSaved 
                ? 'bg-amber-50 text-amber-600 border-amber-300' 
                : 'bg-white text-slate-400 border-slate-200 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-amber-600' : ''}`} />
          </button>
        </div>

        {/* Scheme Name & Ministry */}
        <div className="space-y-1">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug group-hover:text-amber-700 transition-colors">
            {scheme.official_name}
          </h3>
          <p className="text-xs text-slate-700 flex items-center gap-1">
            <Building className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span className="truncate font-medium">{scheme.ministry_department}</span>
          </p>
        </div>

        {/* Benefits Summary */}
        <div className="mt-3.5 p-3 rounded-xl bg-amber-50/50 border border-amber-100 text-xs text-slate-800 space-y-1">
          <p className="font-bold text-amber-900 flex items-center gap-1">
            <Coins className="w-3.5 h-3.5 text-amber-700" />
            Potential Support:
          </p>
          <p className="text-slate-700 font-medium leading-relaxed">
            {scheme.benefits_summary}
          </p>
        </div>

        {/* Why You Match Section */}
        <div className="mt-4 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
            {t.whyYouMatch}
          </p>
          <div className="space-y-1.5">
            {matchReasons.map((reason, idx) => (
              <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{reason}</span>
              </div>
            ))}
          </div>

          {!isHighMatch && (
            <div className="mt-2 p-2 bg-slate-50 border border-slate-200 rounded-lg flex items-start gap-1.5 text-[11px] text-slate-600">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
              <span>{t.potentialMatchNote}</span>
            </div>
          )}
        </div>

        {/* Transparent Score Breakdown Mini Bar */}
        <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-4 gap-1 text-[10px] text-center text-slate-700 font-medium">
          <div className="bg-slate-50 p-1 rounded">
            <p className="font-bold text-slate-800">{scoreBreakdown.profileScore}/40</p>
            <p className="text-[9px]">Profile</p>
          </div>
          <div className="bg-slate-50 p-1 rounded">
            <p className="font-bold text-slate-800">{scoreBreakdown.businessScore}/30</p>
            <p className="text-[9px]">Business</p>
          </div>
          <div className="bg-slate-50 p-1 rounded">
            <p className="font-bold text-slate-800">{scoreBreakdown.locationScore}/15</p>
            <p className="text-[9px]">Location</p>
          </div>
          <div className="bg-slate-50 p-1 rounded">
            <p className="font-bold text-slate-800">{scoreBreakdown.supportScore}/15</p>
            <p className="text-[9px]">Need</p>
          </div>
        </div>

      </div>

      {/* Card Action Footer */}
      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-[11px] text-slate-700">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span className="truncate">Verified: {scheme.last_verified}</span>
        </div>

        <button
          id={`btn-view-${scheme.id}`}
          onClick={() => onViewDetails(match)}
          className="px-4 py-2 bg-slate-900 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-2xs hover:shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <span>{t.viewScheme}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

    </div>
  );
};
