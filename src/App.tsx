import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  Sparkles, 
  MessageSquareText, 
  UserCheck, 
  X, 
  ArrowRight,
  Bookmark
} from 'lucide-react';
import { 
  UserProfile, 
  SchemeMatch, 
  ReadinessScore, 
  Language, 
  DocumentChecklistState,
  Scheme
} from './types';
import { calculateSchemeMatches } from './utils/matchingEngine';
import { calculateBusinessReadiness } from './utils/readinessEngine';
import { DEMO_PROFILES, DemoProfileItem } from './data/demoProfiles';
import { SCHEMES_DATABASE } from './data/schemes';

// Components
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { OnboardingWizard } from './components/OnboardingWizard';
import { DashboardView } from './components/DashboardView';
import { ExploreDirectory } from './components/ExploreDirectory';
import { SchemeDetailModal } from './components/SchemeDetailModal';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';
import { Footer } from './components/Footer';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';

export function App() {
  const [currentLang, setCurrentLang] = useState<Language>('en');
  const [activeView, setActiveView] = useState<'home' | 'questionnaire' | 'dashboard' | 'explore' | 'admin_login' | 'admin_dashboard'>('home');
  
  // Dynamic Active Schemes from Server Repository (fallback to static data)
  const [activeSchemes, setActiveSchemes] = useState<Scheme[]>(SCHEMES_DATABASE);
  
  // Admin Session State
  const [adminAuthenticated, setAdminAuthenticated] = useState<boolean>(false);
  const [adminChecking, setAdminChecking] = useState<boolean>(false);

  // Active entrepreneur profile state
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [activeDemoName, setActiveDemoName] = useState<string | null>(null);
  
  // Computed Engine States
  const [matches, setMatches] = useState<SchemeMatch[]>([]);
  const [readiness, setReadiness] = useState<ReadinessScore | null>(null);

  // Fetch live active schemes from server repository
  const fetchActiveSchemes = async () => {
    try {
      const res = await fetch('/api/schemes');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.schemes) && data.schemes.length > 0) {
          setActiveSchemes(data.schemes);
          // If a profile is already active, recompute matches dynamically with the new schemes!
          if (userProfile) {
            const calculatedMatches = calculateSchemeMatches(userProfile, data.schemes);
            setMatches(calculatedMatches);
          }
        }
      }
    } catch (e) {
      console.warn('Could not load live schemes from server, using local dataset fallback.');
    }
  };

  // Check admin authentication session
  const checkAdminSession = async (): Promise<boolean> => {
    setAdminChecking(true);
    try {
      const res = await fetch('/api/admin/session');
      if (res.ok) {
        const data = await res.json();
        const isAuthed = Boolean(data.authenticated);
        setAdminAuthenticated(isAuthed);
        return isAuthed;
      }
      setAdminAuthenticated(false);
      return false;
    } catch (e) {
      setAdminAuthenticated(false);
      return false;
    } finally {
      setAdminChecking(false);
    }
  };

  // On mount: fetch active schemes and check if URL hash / pathname points to admin
  useEffect(() => {
    fetchActiveSchemes();

    // Check if initial navigation was for admin
    if (window.location.pathname === '/admin' || window.location.pathname === '/admin/login' || window.location.hash === '#admin') {
      checkAdminSession().then((isAuthed) => {
        if (isAuthed) {
          setActiveView('admin_dashboard');
        } else {
          setActiveView('admin_login');
        }
      });
    }
  }, []);

  // Admin button click handler
  const handleOpenAdmin = async () => {
    const isAuthed = await checkAdminSession();
    if (isAuthed) {
      setActiveView('admin_dashboard');
    } else {
      setActiveView('admin_login');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch (e) {
      // ignore
    }
    setAdminAuthenticated(false);
    setActiveView('home');
    fetchActiveSchemes();
  };
  
  // Saved & Checklist States (Stored in localStorage if available)
  const [savedSchemeIds, setSavedSchemeIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('udyam_saved_schemes');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [checklistState, setChecklistState] = useState<DocumentChecklistState>(() => {
    try {
      const stored = localStorage.getItem('udyam_doc_checklist');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // Modal & Drawer states
  const [selectedSchemeMatch, setSelectedSchemeMatch] = useState<SchemeMatch | null>(null);
  const [aiDrawerOpen, setAiDrawerOpen] = useState<boolean>(false);
  const [aiInitialQuestion, setAiInitialQuestion] = useState<string | null>(null);

  // Sync saved items to local storage
  useEffect(() => {
    try {
      localStorage.setItem('udyam_saved_schemes', JSON.stringify(savedSchemeIds));
    } catch (e) {
      console.error(e);
    }
  }, [savedSchemeIds]);

  useEffect(() => {
    try {
      localStorage.setItem('udyam_doc_checklist', JSON.stringify(checklistState));
    } catch (e) {
      console.error(e);
    }
  }, [checklistState]);

  // Recalculate matches when profile changes
  const applyProfile = (profile: UserProfile, demoName?: string) => {
    setUserProfile(profile);
    setActiveDemoName(demoName || null);

    const calculatedMatches = calculateSchemeMatches(profile, activeSchemes);
    const calculatedReadiness = calculateBusinessReadiness(profile);

    setMatches(calculatedMatches);
    setReadiness(calculatedReadiness);
    setActiveView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });
    } catch (err) {
      // ignore
    }
  };

  const handleSelectDemoProfile = (demo: DemoProfileItem) => {
    applyProfile(demo.profile, demo.name);
  };

  const handleToggleSave = (schemeId: string) => {
    setSavedSchemeIds(prev => 
      prev.includes(schemeId) ? prev.filter(id => id !== schemeId) : [...prev, schemeId]
    );
  };

  const handleToggleDocument = (schemeId: string, docId: string) => {
    setChecklistState(prev => {
      const schemeState = prev[schemeId] || {};
      return {
        ...prev,
        [schemeId]: {
          ...schemeState,
          [docId]: !schemeState[docId]
        }
      };
    });
  };

  const handleViewSchemeFromExplore = (scheme: Scheme) => {
    // Wrap in dummy or computed match
    if (userProfile) {
      const match = matches.find(m => m.scheme.id === scheme.id) || {
        scheme,
        matchScore: 80,
        matchConfidence: 'MATCH',
        scoreBreakdown: { profileScore: 32, businessScore: 24, locationScore: 12, supportScore: 12 },
        matchReasons: ['General applicability for registered enterprise'],
        verificationCheckpoints: [],
        comparisonMatrix: []
      };
      setSelectedSchemeMatch(match);
    } else {
      setSelectedSchemeMatch({
        scheme,
        matchScore: 85,
        matchConfidence: 'MATCH',
        scoreBreakdown: { profileScore: 34, businessScore: 26, locationScore: 13, supportScore: 12 },
        matchReasons: ['Official central/state support scheme'],
        verificationCheckpoints: [],
        comparisonMatrix: []
      });
    }
  };

  const handleAskAboutScheme = (schemeName: string) => {
    setAiInitialQuestion(`Can you explain the key eligibility criteria and application process for ${schemeName}?`);
    setAiDrawerOpen(true);
  };

  const isAdminView = activeView === 'admin_login' || activeView === 'admin_dashboard';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-amber-100 selection:text-amber-900">
      
      {/* Top Navigation Bar */}
      <Navbar
        currentLang={currentLang}
        onLanguageChange={setCurrentLang}
        onStartQuestionnaire={() => setActiveView('questionnaire')}
        onOpenExplore={() => setActiveView('explore')}
        onOpenAiAssistant={() => {
          setAiInitialQuestion(null);
          setAiDrawerOpen(true);
        }}
        savedCount={savedSchemeIds.length}
        onOpenSaved={() => {
          if (!userProfile) {
            setActiveView('explore');
          } else {
            setActiveView('dashboard');
          }
        }}
        activeView={activeView}
        onGoHome={() => setActiveView('home')}
        onOpenAdmin={handleOpenAdmin}
        activeProfile={userProfile}
      />

      {/* Main View Router */}
      <main className="flex-1">
        {activeView === 'home' && (
          <HeroSection
            currentLang={currentLang}
            onStartQuestionnaire={() => setActiveView('questionnaire')}
            onOpenExplore={() => setActiveView('explore')}
          />
        )}

        {activeView === 'questionnaire' && (
          <OnboardingWizard
            initialProfile={userProfile}
            onComplete={(p) => applyProfile(p)}
            onCancel={() => setActiveView(userProfile ? 'dashboard' : 'home')}
            currentLang={currentLang}
          />
        )}

        {activeView === 'dashboard' && userProfile && readiness && (
          <DashboardView
            userProfile={userProfile}
            matches={matches}
            readiness={readiness}
            savedSchemeIds={savedSchemeIds}
            checklistState={checklistState}
            currentLang={currentLang}
            onToggleSave={handleToggleSave}
            onViewDetails={(m) => setSelectedSchemeMatch(m)}
            onEditProfile={() => setActiveView('questionnaire')}
            onToggleDocument={handleToggleDocument}
            onOpenAiAssistant={() => {
              setAiInitialQuestion(null);
              setAiDrawerOpen(true);
            }}
            activeDemoName={activeDemoName}
          />
        )}

        {activeView === 'explore' && (
          <ExploreDirectory
            onViewScheme={handleViewSchemeFromExplore}
            savedSchemeIds={savedSchemeIds}
            onToggleSave={handleToggleSave}
            onStartQuestionnaire={() => setActiveView('questionnaire')}
            currentLang={currentLang}
            schemes={activeSchemes}
          />
        )}

        {activeView === 'admin_login' && (
          <AdminLogin
            onLoginSuccess={() => {
              setAdminAuthenticated(true);
              setActiveView('admin_dashboard');
            }}
            onCancel={() => setActiveView('home')}
          />
        )}

        {activeView === 'admin_dashboard' && (
          <AdminDashboard
            onLogout={handleAdminLogout}
            onBackToPublic={() => {
              setActiveView('home');
              fetchActiveSchemes();
            }}
            onSchemesUpdated={fetchActiveSchemes}
          />
        )}
      </main>

      {/* Persistent Floating "Ask UdyamSathi" Button (Public views only) */}
      {!isAdminView && (
        <button
          id="floating-btn-ask-ai"
          onClick={() => {
            setAiInitialQuestion(null);
            setAiDrawerOpen(true);
          }}
          className="fixed bottom-6 right-6 z-40 px-4 py-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white rounded-full shadow-xl hover:shadow-2xl flex items-center gap-2 text-xs font-extrabold transition-all transform hover:scale-105 group cursor-pointer border border-amber-400/40"
        >
          <Sparkles className="w-4 h-4 text-amber-100 group-hover:rotate-12 transition-transform" />
          <span className="hidden sm:inline">Ask UdyamSathi (AI)</span>
          <span className="sm:hidden">Ask AI</span>
        </button>
      )}

      {/* Scheme Detail Modal */}
      {selectedSchemeMatch && (
        <SchemeDetailModal
          match={selectedSchemeMatch}
          isSaved={savedSchemeIds.includes(selectedSchemeMatch.scheme.id)}
          onToggleSave={handleToggleSave}
          onClose={() => setSelectedSchemeMatch(null)}
          currentLang={currentLang}
          checklistState={checklistState}
          onToggleDocument={handleToggleDocument}
          onAskAboutScheme={handleAskAboutScheme}
        />
      )}

      {/* AI Assistant Drawer */}
      <AiAssistantDrawer
        isOpen={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
        userProfile={userProfile}
        currentLang={currentLang}
        initialQuestion={aiInitialQuestion}
      />

      {/* Global Civic-Tech Footer (Public views only) */}
      {!isAdminView && (
        <Footer
          currentLang={currentLang}
          onOpenExplore={() => setActiveView('explore')}
          onStartQuestionnaire={() => setActiveView('questionnaire')}
        />
      )}

    </div>
  );
}

export default App;
