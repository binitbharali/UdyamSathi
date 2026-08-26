import React, { useState } from 'react';
import { 
  Building2, 
  Languages, 
  Sparkles, 
  Bookmark, 
  Compass, 
  MessageSquareText, 
  Menu, 
  X,
  ChevronDown,
  Lock
} from 'lucide-react';
import { Language, UserProfile } from '../types';
import { TRANSLATIONS } from '../utils/translations';
import { DemoProfileItem } from '../data/demoProfiles';

interface NavbarProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  onStartQuestionnaire: () => void;
  onOpenExplore: () => void;
  onOpenAiAssistant: () => void;
  onSelectDemoProfile?: (demo: DemoProfileItem) => void;
  savedCount: number;
  onOpenSaved: () => void;
  activeView: 'home' | 'questionnaire' | 'dashboard' | 'explore' | 'admin_login' | 'admin_dashboard';
  onGoHome: () => void;
  onOpenAdmin: () => void;
  activeProfile: UserProfile | null;
  activeDemoName?: string | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentLang,
  onLanguageChange,
  onStartQuestionnaire,
  onOpenExplore,
  onOpenAiAssistant,
  savedCount,
  onOpenSaved,
  activeView,
  onGoHome,
  onOpenAdmin
}) => {
  const t = TRANSLATIONS[currentLang];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          
          {/* Brand Logo */}
          <div 
            id="nav-brand-logo"
            onClick={onGoHome}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
              <Building2 className="w-5 h-5 text-white stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight text-slate-900 font-display">
                  UDYAM<span className="text-amber-600">SAATHI</span>
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase bg-amber-50 text-amber-800 border border-amber-200/80 rounded-full">
                  Civic-Tech
                </span>
              </div>
              <p className="text-[11px] text-slate-700 hidden md:block font-medium tracking-tight">
                {t.tagline}
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5 lg:gap-3">
            
            <button
              id="nav-btn-explore"
              onClick={onOpenExplore}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                activeView === 'explore' 
                  ? 'bg-slate-100 text-amber-700' 
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Compass className="w-4 h-4 text-slate-600" />
              <span>{t.ctaExploreSupport}</span>
            </button>

            <button
              id="nav-btn-ai-assistant"
              onClick={onOpenAiAssistant}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <MessageSquareText className="w-4 h-4 text-amber-600" />
              <span>Ask UdyamSathi</span>
            </button>

            {/* Saved Schemes */}
            <button
              id="nav-btn-saved"
              onClick={onOpenSaved}
              className="relative px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Bookmark className="w-4 h-4 text-slate-600" />
              <span>Saved</span>
              {savedCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 text-[10px] font-bold bg-amber-600 text-white rounded-full">
                  {savedCount}
                </span>
              )}
            </button>

            {/* Language Switcher */}
            <div className="relative">
              <button
                id="nav-btn-lang"
                onClick={() => {
                  setLangDropdownOpen(!langDropdownOpen);
                }}
                className="px-2.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 border border-slate-200 rounded-lg hover:border-slate-300 flex items-center gap-1.5"
              >
                <Languages className="w-3.5 h-3.5 text-slate-600" />
                <span className="uppercase">{currentLang}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50">
                  <button
                    id="lang-opt-en"
                    onClick={() => {
                      onLanguageChange('en');
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs font-medium flex items-center justify-between ${
                      currentLang === 'en' ? 'bg-amber-50 text-amber-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>English</span>
                    <span className="text-[10px] text-slate-600">EN</span>
                  </button>
                  <button
                    id="lang-opt-hi"
                    onClick={() => {
                      onLanguageChange('hi');
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs font-medium flex items-center justify-between ${
                      currentLang === 'hi' ? 'bg-amber-50 text-amber-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>हिंदी (Hindi)</span>
                    <span className="text-[10px] text-slate-600">HI</span>
                  </button>
                  <button
                    id="lang-opt-as"
                    onClick={() => {
                      onLanguageChange('as');
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs font-medium flex items-center justify-between ${
                      currentLang === 'as' ? 'bg-amber-50 text-amber-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>অসমীয়া (Assamese)</span>
                    <span className="text-[10px] text-slate-600">AS</span>
                  </button>
                </div>
              )}
            </div>

            {/* Check Matches Primary CTA */}
            <button
              id="nav-btn-check-matches"
              onClick={onStartQuestionnaire}
              className="px-4 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 active:bg-amber-800 rounded-lg shadow-sm hover:shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.ctaCheckMatches}</span>
            </button>

            {/* Admin Portal Button */}
            <button
              id="nav-btn-admin"
              onClick={onOpenAdmin}
              className={`px-2.5 py-2 text-xs font-semibold rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
                activeView === 'admin_login' || activeView === 'admin_dashboard'
                  ? 'bg-slate-900 text-amber-400 border-slate-900 shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border-slate-200'
              }`}
              title="Administrator Portal"
            >
              <Lock className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-900" />
              <span>Admin</span>
            </button>
          </nav>

          {/* Mobile Menu Toggle Button */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              id="nav-mobile-check-matches"
              onClick={onStartQuestionnaire}
              className="px-3 py-1.5 text-[11px] font-bold text-white bg-amber-600 rounded-lg"
            >
              {t.ctaCheckMatches}
            </button>
            <button
              id="nav-btn-mobile-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-600 uppercase">Select Language</span>
            <div className="flex gap-1.5">
              {(['en', 'hi', 'as'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => onLanguageChange(lang)}
                  className={`px-2.5 py-1 text-xs rounded-md font-semibold ${
                    currentLang === lang ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {lang === 'en' ? 'EN' : lang === 'hi' ? 'हिंदी' : 'অসমীয়া'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <button
              onClick={() => {
                onOpenExplore();
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm font-semibold text-slate-700 rounded-lg hover:bg-slate-50 flex items-center gap-2"
            >
              <Compass className="w-4 h-4 text-slate-600" />
              <span>{t.ctaExploreSupport}</span>
            </button>

            <button
              onClick={() => {
                onOpenAiAssistant();
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm font-semibold text-slate-700 rounded-lg hover:bg-slate-50 flex items-center gap-2"
            >
              <MessageSquareText className="w-4 h-4 text-amber-600" />
              <span>Ask UdyamSathi (AI)</span>
            </button>

            <button
              onClick={() => {
                onOpenSaved();
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm font-semibold text-slate-700 rounded-lg hover:bg-slate-50 flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-slate-600" />
                <span>Saved Schemes</span>
              </div>
              {savedCount > 0 && (
                <span className="px-2 py-0.5 text-xs bg-amber-600 text-white rounded-full font-bold">
                  {savedCount}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                onOpenAdmin();
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm font-semibold text-slate-700 rounded-lg hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100 mt-1 pt-2"
            >
              <Lock className="w-4 h-4 text-slate-600" />
              <span>Admin Portal (Authorized Only)</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
