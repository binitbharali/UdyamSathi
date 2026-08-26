import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Building, 
  Coins, 
  ArrowRight, 
  ExternalLink, 
  Bookmark, 
  Sparkles, 
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { Scheme, SchemeMatch, Language } from '../types';
import { SCHEMES_DATABASE } from '../data/schemes';
import { TRANSLATIONS } from '../utils/translations';

interface ExploreDirectoryProps {
  onViewScheme: (scheme: Scheme) => void;
  savedSchemeIds: string[];
  onToggleSave: (schemeId: string) => void;
  onStartQuestionnaire: () => void;
  currentLang: Language;
  schemes?: Scheme[];
}

export const ExploreDirectory: React.FC<ExploreDirectoryProps> = ({
  onViewScheme,
  savedSchemeIds,
  onToggleSave,
  onStartQuestionnaire,
  currentLang,
  schemes = SCHEMES_DATABASE
}) => {
  const t = TRANSLATIONS[currentLang];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState<string>('ALL');
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [selectedSupport, setSelectedSupport] = useState<string>('ALL');

  const filteredSchemes = schemes.filter((scheme) => {
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = scheme.official_name.toLowerCase().includes(q);
      const matchCode = scheme.short_code.toLowerCase().includes(q);
      const matchDesc = scheme.description.toLowerCase().includes(q);
      const matchMinistry = scheme.ministry_department.toLowerCase().includes(q);
      if (!matchName && !matchCode && !matchDesc && !matchMinistry) return false;
    }

    // Sector filter
    if (selectedSector !== 'ALL') {
      const sectors = scheme.applicable_sectors as string[];
      if (!sectors.includes('ALL') && !sectors.includes(selectedSector)) {
        return false;
      }
    }

    // Beneficiary filter
    if (selectedGroup === 'WOMEN') {
      if (!scheme.eligible_genders.includes('Female')) return false;
    } else if (selectedGroup === 'SC_ST') {
      if (!scheme.eligible_categories.includes('SC') && !scheme.eligible_categories.includes('ST')) return false;
    } else if (selectedGroup === 'PWD') {
      if (!scheme.disability_specific && !scheme.target_beneficiaries.some(b => b.toLowerCase().includes('disabilit') || b.toLowerCase().includes('divyang'))) return false;
    } else if (selectedGroup === 'MINORITY') {
      if (!scheme.eligible_categories.includes('Minority')) return false;
    }

    // Support Type filter
    if (selectedSupport !== 'ALL') {
      if (!scheme.support_types.includes(selectedSupport as any)) return false;
    }

    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/30">
            Verified Scheme Directory
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Government Support & Schemes Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Explore active central and state programs designed for underserved business owners, women entrepreneurs, artisans, and rural enterprises.
          </p>
        </div>

        <button
          onClick={onStartQuestionnaire}
          className="px-6 py-3 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Find Matches For My Business</span>
        </button>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
        
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by scheme name, ministry, keyword, or trade..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-hidden text-xs"
          />
        </div>

        {/* Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          
          {/* Target Beneficiary */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700 mb-1">
              Beneficiary Focus
            </label>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50 focus:bg-white"
            >
              <option value="ALL">All Categories</option>
              <option value="WOMEN">Women Entrepreneurs</option>
              <option value="SC_ST">SC / ST Entrepreneurs</option>
              <option value="PWD">Divyangjan (Persons with Disabilities)</option>
              <option value="MINORITY">Minority Communities</option>
            </select>
          </div>

          {/* Sector */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700 mb-1">
              Industry Sector
            </label>
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50 focus:bg-white"
            >
              <option value="ALL">All Sectors</option>
              <option value="Manufacturing">Manufacturing</option>
              <option value="Handicrafts">Handicrafts & Artisans</option>
              <option value="Food processing">Food Processing</option>
              <option value="Textile">Textiles & Handloom</option>
              <option value="Services">Services & Repair</option>
              <option value="Retail">Retail & Trade</option>
            </select>
          </div>

          {/* Support Type */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700 mb-1">
              Support Type
            </label>
            <select
              value={selectedSupport}
              onChange={(e) => setSelectedSupport(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50 focus:bg-white"
            >
              <option value="ALL">All Support Types</option>
              <option value="LOANS_CREDIT">Bank Loans & Concessional Credit</option>
              <option value="SUBSIDIES">Government Subsidies</option>
              <option value="EQUIPMENT_INFRASTRUCTURE">Machinery & Toolkits</option>
              <option value="TRAINING_SKILLS">Skill Training & Stipends</option>
              <option value="MARKET_ACCESS">Market Access & Exhibitions</option>
            </select>
          </div>

        </div>

      </div>

      {/* Scheme Cards Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-bold text-slate-700">
            Showing {filteredSchemes.length} verified government schemes
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSchemes.map((scheme) => {
            const isSaved = savedSchemeIds.includes(scheme.id);
            return (
              <div
                key={scheme.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 bg-amber-50 text-amber-900 border border-amber-200 rounded-md">
                      STAGE: {scheme.growth_stage}
                    </span>
                    <button
                      onClick={() => onToggleSave(scheme.id)}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        isSaved ? 'bg-amber-50 text-amber-600 border-amber-300' : 'text-slate-400 border-slate-200'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 leading-snug">
                      {scheme.official_name}
                    </h3>
                    <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                      <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{scheme.ministry_department}</span>
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700">
                    <p className="font-semibold text-slate-900 mb-0.5">Key Benefit:</p>
                    <p className="line-clamp-2">{scheme.benefits_summary}</p>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {scheme.target_beneficiaries.slice(0, 3).map((tb, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-700 rounded font-medium">
                        {tb}
                      </span>
                    ))}
                  </div>

                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-700 font-medium">
                    Verified: {scheme.last_verified}
                  </span>

                  <button
                    onClick={() => onViewScheme(scheme)}
                    className="px-3.5 py-1.5 bg-slate-900 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-2xs transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <span>View Scheme</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
