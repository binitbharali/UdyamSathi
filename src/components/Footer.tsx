import React from 'react';
import { Building2, ShieldCheck, Heart, ExternalLink } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../utils/translations';

interface FooterProps {
  currentLang: Language;
  onOpenExplore: () => void;
  onStartQuestionnaire: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  currentLang,
  onOpenExplore,
  onStartQuestionnaire
}) => {
  const t = TRANSLATIONS[currentLang];

  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Col */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-slate-950 font-bold">
                <Building2 className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-lg text-white font-display">
                UDYAM<span className="text-amber-400">SAATHI</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              Empowering marginalized and underserved entrepreneurs across India with precision scheme discovery, deterministic match scoring, readiness assessments, and step-by-step application guidance.
            </p>
            <div className="flex items-center gap-2 text-xs text-amber-300 font-semibold pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Smart India Hackathon 2026 Civic-Tech Solution</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2.5 text-xs">
            <p className="text-white font-bold uppercase tracking-wider text-[11px]">Platform</p>
            <ul className="space-y-2">
              <li>
                <button 
                  onClick={onStartQuestionnaire}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  Check Scheme Matches
                </button>
              </li>
              <li>
                <button 
                  onClick={onOpenExplore}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  Explore Support Directory
                </button>
              </li>
              <li>
                <a href="#about" className="hover:text-amber-400 transition-colors">
                  Growth Journey Framework
                </a>
              </li>
              <li>
                <a href="#readiness" className="hover:text-amber-400 transition-colors">
                  Business Readiness Diagnostic
                </a>
              </li>
            </ul>
          </div>

          {/* Official Govt Portals */}
          <div className="space-y-2.5 text-xs">
            <p className="text-white font-bold uppercase tracking-wider text-[11px]">Official Portals</p>
            <ul className="space-y-2">
              <li>
                <a 
                  href="https://udyamregistration.gov.in" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-amber-400 transition-colors flex items-center gap-1"
                >
                  <span>Udyam Registration Portal</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a 
                  href="https://pmvishwakarma.gov.in" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-amber-400 transition-colors flex items-center gap-1"
                >
                  <span>PM Vishwakarma Portal</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a 
                  href="https://standupmitra.in" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-amber-400 transition-colors flex items-center gap-1"
                >
                  <span>Stand-Up Mitra (SUIS)</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a 
                  href="https://jansamarth.in" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-amber-400 transition-colors flex items-center gap-1"
                >
                  <span>JanSamarth Portal</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Disclaimer Banner Box */}
        <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 text-[11px] text-slate-400 space-y-1">
          <p className="font-bold text-slate-200 uppercase tracking-wider text-[10px]">
            Civic-Tech Transparency & Advisory Notice
          </p>
          <p className="leading-relaxed">
            {t.officialDisclaimer} UdyamSathi does not charge any fee or collect sensitive applicant credentials. All final loan approvals, subsidy disbursements, and certifications are governed strictly by the respective Ministries, Banks, and authorized nodal agencies.
          </p>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} UdyamSathi — Dedicated to Marginalized & Underserved Indian Entrepreneurs.</p>
          <p className="flex items-center gap-1">
            Built with purpose for India's grassroots creators.
          </p>
        </div>

      </div>
    </footer>
  );
};
