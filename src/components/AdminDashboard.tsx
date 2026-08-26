import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Plus, 
  Upload, 
  History, 
  BarChart3, 
  Search, 
  Filter, 
  Edit3, 
  Eye, 
  Copy, 
  Archive, 
  RotateCcw, 
  LogOut, 
  ExternalLink, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Layers, 
  FileText, 
  ArrowLeft,
  X,
  Save,
  Check,
  Building,
  HelpCircle,
  Download,
  Trash2,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { 
  Scheme, 
  SchemeStatus, 
  VerificationStatus, 
  AdminStats, 
  AuditLogEntry, 
  SchemeDocument, 
  ApplicationStep,
  GrowthStage,
  DeadlineStatus,
  Gender,
  SocialCategory,
  BusinessStage,
  BusinessSector,
  EnterpriseType,
  SupportNeed
} from '../types';

interface AdminDashboardProps {
  onLogout: () => void;
  onViewPublic: () => void;
  onPreviewScheme: (scheme: Scheme) => void;
  onSchemeUpdated: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onLogout,
  onViewPublic,
  onPreviewScheme,
  onSchemeUpdated
}) => {
  const [activeTab, setActiveTab] = useState<'schemes' | 'editor' | 'import' | 'audit' | 'stats'>('schemes');
  
  // Data States
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Scheme Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | SchemeStatus>('ALL');
  const [verificationFilter, setVerificationFilter] = useState<'ALL' | VerificationStatus>('ALL');
  const [sortBy, setSortBy] = useState<'updated' | 'verified' | 'name'>('updated');

  // Scheme Editor States
  const [editingScheme, setEditingScheme] = useState<Scheme | null>(null);
  const [isNewScheme, setIsNewScheme] = useState(false);
  const [editorSubTab, setEditorSubTab] = useState<'basic' | 'demographics' | 'business' | 'benefits' | 'documents' | 'verification'>('basic');
  const [showPublishReviewModal, setShowPublishReviewModal] = useState(false);
  const [changeSummaryInput, setChangeSummaryInput] = useState('');

  // Bulk Import States
  const [importText, setImportText] = useState('');
  const [parsedImportRows, setParsedImportRows] = useState<any[]>([]);
  const [importValidationResult, setImportValidationResult] = useState<{
    valid: any[];
    invalid: { row: any; errors: string[] }[];
  } | null>(null);

  // Fetch all admin data
  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [schemesRes, statsRes, logsRes] = await Promise.all([
        fetch('/api/admin/schemes'),
        fetch('/api/admin/stats'),
        fetch('/api/admin/audit-logs')
      ]);

      if (schemesRes.ok) {
        const data = await schemesRes.json();
        setSchemes(data.schemes || []);
      }
      if (statsRes.ok) {
        const s = await statsRes.json();
        setStats(s);
      }
      if (logsRes.ok) {
        const l = await logsRes.json();
        setAuditLogs(l.logs || []);
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // Archive / Restore Handlers
  const handleArchiveScheme = async (schemeId: string) => {
    if (!confirm('Are you sure you want to archive this scheme? It will no longer appear in public recommendations.')) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/schemes/${schemeId}/archive`, { method: 'POST' });
      if (res.ok) {
        showToast('success', `Scheme "${schemeId}" archived successfully.`);
        loadAdminData();
        onSchemeUpdated();
      }
    } catch (e) {
      showToast('error', 'Failed to archive scheme');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestoreScheme = async (schemeId: string) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/schemes/${schemeId}/restore`, { method: 'POST' });
      if (res.ok) {
        showToast('success', `Scheme "${schemeId}" restored to ACTIVE status.`);
        loadAdminData();
        onSchemeUpdated();
      }
    } catch (e) {
      showToast('error', 'Failed to restore scheme');
    } finally {
      setActionLoading(false);
    }
  };

  // Open Editor for New Scheme
  const handleStartNewScheme = () => {
    const emptyScheme: Scheme = {
      id: `scheme-${Date.now().toString(36)}`,
      official_name: '',
      short_code: '',
      ministry_department: 'Ministry of MSME, Govt. of India',
      description: '',
      target_beneficiaries: ['Entrepreneurs'],
      status: 'DRAFT',
      verification_status: 'NEEDS_VERIFICATION',
      verified_by: 'Admin Desk',
      growth_stage: 'START',
      tags: ['MSME', 'Government Scheme'],
      eligible_statuses: ['Aspiring entrepreneur', 'New entrepreneur', 'Existing entrepreneur'],
      eligible_stages: ['Planning', 'Starting', 'Existing', 'Expanding'],
      eligible_genders: ['Female', 'Male', 'Transgender'],
      eligible_categories: ['General', 'OBC', 'SC', 'ST', 'Minority'],
      disability_specific: false,
      min_age: 18,
      applicable_states: ['ALL'],
      applicable_sectors: ['ALL'],
      eligible_enterprise_types: ['Micro', 'Small'],
      support_types: ['LOANS_CREDIT', 'SUBSIDIES'],
      benefits_summary: '',
      detailed_benefits: ['Concessional bank credit', 'Capital subsidy'],
      documents: [
        { id: 'd-1', name: 'Aadhaar Card', isMandatory: true, purpose: 'Identity Verification', issuingAuthority: 'UIDAI' },
        { id: 'd-2', name: 'Bank Account Passbook', isMandatory: true, purpose: 'Disbursement Account Proof', issuingAuthority: 'Bank' }
      ],
      application_roadmap: [
        { stepNumber: 1, title: 'Check Eligibility & Prepare Documents', description: 'Confirm category and compile identity proof', channel: 'Online Portal' },
        { stepNumber: 2, title: 'Submit Application on Official Portal', description: 'Fill the online application form and upload documents', channel: 'Online Portal', actionUrl: 'https://www.india.gov.in' }
      ],
      official_source: 'Official Gazette / Portal',
      official_application_url: 'https://www.india.gov.in',
      deadline_status: 'OPEN',
      deadline_text: 'Ongoing Enrollment',
      last_verified: new Date().toISOString().split('T')[0]
    };

    setEditingScheme(emptyScheme);
    setIsNewScheme(true);
    setEditorSubTab('basic');
    setActiveTab('editor');
  };

  // Open Editor for Existing Scheme
  const handleEditScheme = (scheme: Scheme) => {
    setEditingScheme(JSON.parse(JSON.stringify(scheme)));
    setIsNewScheme(false);
    setEditorSubTab('basic');
    setActiveTab('editor');
  };

  // Duplicate Scheme
  const handleDuplicateScheme = (scheme: Scheme) => {
    const copy: Scheme = {
      ...JSON.parse(JSON.stringify(scheme)),
      id: `${scheme.id}-copy-${Date.now().toString(36)}`,
      official_name: `${scheme.official_name} (Copy)`,
      short_code: `${scheme.short_code}-COPY`,
      status: 'DRAFT',
      verification_status: 'NEEDS_VERIFICATION',
      version: 1,
      version_history: [
        {
          version: 1,
          updatedDate: new Date().toISOString().split('T')[0],
          updatedBy: 'Administrator',
          changesSummary: `Duplicated from ${scheme.id}`
        }
      ]
    };
    setEditingScheme(copy);
    setIsNewScheme(true);
    setEditorSubTab('basic');
    setActiveTab('editor');
  };

  // Save Scheme (Draft or Publish)
  const handleSaveScheme = async (targetStatus: SchemeStatus, summary?: string) => {
    if (!editingScheme) return;

    if (!editingScheme.id.trim() || !editingScheme.official_name.trim()) {
      showToast('error', 'Scheme ID and Official Name are required.');
      return;
    }

    setActionLoading(true);
    try {
      const payload = {
        ...editingScheme,
        status: targetStatus,
        _changeSummary: summary || (targetStatus === 'ACTIVE' ? 'Published active version' : 'Saved draft update')
      };

      const url = isNewScheme ? '/api/admin/schemes' : `/api/admin/schemes/${editingScheme.id}`;
      const method = isNewScheme ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok && data.success) {
        showToast('success', `Scheme "${editingScheme.official_name}" saved successfully as ${targetStatus}!`);
        setShowPublishReviewModal(false);
        setActiveTab('schemes');
        loadAdminData();
        onSchemeUpdated();
      } else {
        showToast('error', data.error || 'Failed to save scheme.');
      }
    } catch (e) {
      showToast('error', 'Network error while saving scheme.');
    } finally {
      setActionLoading(false);
    }
  };

  // Filtered & Sorted schemes
  const filteredSchemes = schemes.filter(s => {
    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = s.official_name.toLowerCase().includes(q);
      const matchId = s.id.toLowerCase().includes(q);
      const matchMin = s.ministry_department.toLowerCase().includes(q);
      if (!matchName && !matchId && !matchMin) return false;
    }
    // Status
    if (statusFilter !== 'ALL' && (s.status || 'ACTIVE') !== statusFilter) return false;
    // Verification
    if (verificationFilter !== 'ALL' && (s.verification_status || 'VERIFIED') !== verificationFilter) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === 'updated') {
      return (b.updated_at || b.last_verified || '').localeCompare(a.updated_at || a.last_verified || '');
    } else if (sortBy === 'verified') {
      return (b.last_verified || '').localeCompare(a.last_verified || '');
    } else {
      return a.official_name.localeCompare(b.official_name);
    }
  });

  // Bulk Import File Handler
  const handleImportFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setImportText(content);
      validateImportContent(content, file.name);
    };
    reader.readAsText(file);
  };

  const validateImportContent = (rawText: string, fileName?: string) => {
    try {
      let parsed: any[] = [];

      if (rawText.trim().startsWith('[') || rawText.trim().startsWith('{')) {
        // JSON format
        const jsonData = JSON.parse(rawText);
        parsed = Array.isArray(jsonData) ? jsonData : [jsonData];
      } else {
        // Basic CSV Parser
        const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
        if (lines.length < 2) {
          showToast('error', 'CSV file must have a header row and at least 1 data row.');
          return;
        }

        const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
        parsed = lines.slice(1).map(line => {
          const vals = line.split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
          const rowObj: any = {};
          headers.forEach((h, i) => {
            rowObj[h] = vals[i] || '';
          });
          return rowObj;
        });
      }

      setParsedImportRows(parsed);

      // Validate each row against required schema
      const valid: any[] = [];
      const invalid: { row: any; errors: string[] }[] = [];

      parsed.forEach((row, idx) => {
        const errors: string[] = [];

        if (!row.id || typeof row.id !== 'string') errors.push('Missing or invalid Scheme ID');
        if (!row.official_name || typeof row.official_name !== 'string') errors.push('Missing Official Scheme Name');
        if (!row.official_application_url || !row.official_application_url.startsWith('http')) {
          errors.push('Missing or invalid Official URL (must start with http/https)');
        }
        if (!row.benefits_summary) errors.push('Missing Benefits Summary');

        if (errors.length === 0) {
          valid.push(row);
        } else {
          invalid.push({ row, errors });
        }
      });

      setImportValidationResult({ valid, invalid });
    } catch (err: any) {
      showToast('error', `Parse Error: Invalid file syntax (${err.message}).`);
    }
  };

  const handleExecuteImport = async () => {
    if (!importValidationResult || importValidationResult.valid.length === 0) {
      showToast('error', 'No valid schemes to import.');
      return;
    }

    setActionLoading(true);
    try {
      const res = await fetch('/api/admin/schemes/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schemes: importValidationResult.valid })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', `Imported ${data.importedCount} schemes successfully!`);
        setImportText('');
        setImportValidationResult(null);
        setParsedImportRows([]);
        setActiveTab('schemes');
        loadAdminData();
        onSchemeUpdated();
      } else {
        showToast('error', data.error || 'Failed to complete import.');
      }
    } catch (e) {
      showToast('error', 'Network error executing bulk import.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans">
      
      {/* Admin Top Header Banner */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo & Admin Badge */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-extrabold shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm tracking-tight text-white font-display">
                  UDYAM<span className="text-amber-400">SAATHI</span>
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Control Center
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                Scheme Repository & Verification Desk
              </p>
            </div>
          </div>

          {/* Top Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onViewPublic}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-700"
            >
              <Eye className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Live Portal</span>
            </button>

            <button
              onClick={onLogout}
              className="px-3 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-300 hover:text-red-100 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-red-800/40"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Admin Body */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
        
        {/* Toast Feedback Notification */}
        {feedbackMsg && (
          <div className={`p-4 rounded-xl text-xs font-bold shadow-md flex items-center justify-between animate-in slide-in-from-top duration-200 ${
            feedbackMsg.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
          }`}>
            <div className="flex items-center gap-2">
              {feedbackMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              <span>{feedbackMsg.text}</span>
            </div>
            <button onClick={() => setFeedbackMsg(null)} className="opacity-80 hover:opacity-100 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Top Summary Metrics Cards */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Schemes</p>
              <p className="text-xl font-extrabold text-slate-900 mt-1">{stats.totalSchemes}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs border-l-4 border-l-emerald-500">
              <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Active Public</p>
              <p className="text-xl font-extrabold text-emerald-800 mt-1">{stats.activeSchemes}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs border-l-4 border-l-amber-500">
              <p className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Drafts</p>
              <p className="text-xl font-extrabold text-amber-800 mt-1">{stats.draftSchemes}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs border-l-4 border-l-red-400">
              <p className="text-[10px] font-bold text-red-700 uppercase tracking-wider">Needs Verification</p>
              <p className="text-xl font-extrabold text-red-800 mt-1">{stats.needsVerification}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Archived</p>
              <p className="text-xl font-extrabold text-slate-600 mt-1">{stats.archivedSchemes}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Last Sync</p>
              <p className="text-xs font-bold text-slate-800 mt-2 truncate" title={stats.lastUpdated}>
                {stats.lastUpdated.split('T')[0]}
              </p>
            </div>

          </div>
        )}

        {/* Tab Navigation Pill Bar */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          
          <button
            onClick={() => setActiveTab('schemes')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'schemes'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Scheme Management</span>
            <span className="px-1.5 py-0.2 bg-slate-800 text-white text-[10px] rounded-full ml-1">
              {schemes.length}
            </span>
          </button>

          <button
            onClick={handleStartNewScheme}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'editor' && isNewScheme
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-amber-50 hover:text-amber-700 border border-slate-200'
            }`}
          >
            <Plus className="w-3.5 h-3.5 text-amber-600" />
            <span>+ Add Scheme</span>
          </button>

          <button
            onClick={() => setActiveTab('import')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'import'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import Schemes</span>
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'audit'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Audit Activity Log</span>
            <span className="px-1.5 py-0.2 bg-slate-200 text-slate-700 text-[10px] rounded-full ml-1">
              {auditLogs.length}
            </span>
          </button>

        </div>

        {/* ======================================================== */}
        {/* TAB 1: SCHEME MANAGEMENT LIST & TABLE                    */}
        {/* ======================================================== */}
        {activeTab === 'schemes' && (
          <div className="space-y-4">
            
            {/* Filter & Search Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex flex-col sm:flex-row items-center gap-3">
                
                {/* Search Bar */}
                <div className="relative flex-1 w-full">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by scheme name, ID, or ministry..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-hidden"
                  />
                </div>

                {/* Status Filter */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:bg-white"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="ACTIVE">Active (Published)</option>
                    <option value="DRAFT">Draft</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>

                  {/* Verification Status */}
                  <select
                    value={verificationFilter}
                    onChange={(e) => setVerificationFilter(e.target.value as any)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:bg-white"
                  >
                    <option value="ALL">All Verifications</option>
                    <option value="VERIFIED">Verified</option>
                    <option value="NEEDS_VERIFICATION">Needs Verification</option>
                    <option value="OUTDATED">Outdated</option>
                  </select>

                  {/* Sorting */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:bg-white"
                  >
                    <option value="updated">Recently Updated</option>
                    <option value="verified">Last Verified</option>
                    <option value="name">Scheme Name (A-Z)</option>
                  </select>
                </div>

              </div>
            </div>

            {/* Schemes List / Cards */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
              
              <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">
                  Showing {filteredSchemes.length} of {schemes.length} schemes
                </span>
                <span className="text-[11px] text-slate-500">
                  Published schemes are actively served to public matching & AI assistant.
                </span>
              </div>

              {filteredSchemes.length === 0 ? (
                <div className="p-12 text-center space-y-2">
                  <p className="text-sm font-bold text-slate-700">No schemes matched your search/filter.</p>
                  <p className="text-xs text-slate-400">Try clearing filters or adding a new scheme.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredSchemes.map((scheme) => {
                    const status = scheme.status || 'ACTIVE';
                    const ver = scheme.verification_status || 'VERIFIED';
                    return (
                      <div
                        key={scheme.id}
                        className="p-4 sm:p-5 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        {/* Scheme Details */}
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            
                            {/* Status Badge */}
                            {status === 'ACTIVE' && (
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-md border border-emerald-200 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                                ACTIVE (PUBLIC)
                              </span>
                            )}
                            {status === 'DRAFT' && (
                              <span className="px-2 py-0.5 bg-amber-100 text-amber-900 text-[10px] font-bold rounded-md border border-amber-200 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
                                DRAFT
                              </span>
                            )}
                            {status === 'ARCHIVED' && (
                              <span className="px-2 py-0.5 bg-slate-200 text-slate-700 text-[10px] font-bold rounded-md border border-slate-300">
                                ARCHIVED
                              </span>
                            )}

                            {/* Verification Badge */}
                            {ver === 'VERIFIED' && (
                              <span className="px-2 py-0.5 bg-sky-50 text-sky-800 text-[10px] font-semibold rounded-md border border-sky-200 flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3 text-sky-600" />
                                Verified
                              </span>
                            )}
                            {ver === 'NEEDS_VERIFICATION' && (
                              <span className="px-2 py-0.5 bg-amber-50 text-amber-800 text-[10px] font-semibold rounded-md border border-amber-200 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3 text-amber-600" />
                                Needs Verification
                              </span>
                            )}
                            {ver === 'OUTDATED' && (
                              <span className="px-2 py-0.5 bg-red-50 text-red-800 text-[10px] font-semibold rounded-md border border-red-200">
                                Outdated
                              </span>
                            )}

                            <span className="text-[10px] text-slate-600 font-mono">
                              ID: {scheme.id} | v{scheme.version || 1}
                            </span>
                          </div>

                          <h3 className="text-sm font-bold text-slate-900">
                            {scheme.official_name} <span className="text-slate-600 font-normal">({scheme.short_code})</span>
                          </h3>

                          <p className="text-xs text-slate-600 flex items-center gap-1.5">
                            <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{scheme.ministry_department}</span>
                          </p>

                          <div className="flex flex-wrap gap-1 pt-1">
                            {scheme.target_beneficiaries.slice(0, 3).map((b, i) => (
                              <span key={i} className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                                {b}
                              </span>
                            ))}
                            <span className="text-[10px] text-slate-600 self-center">
                              • Verified: {scheme.last_verified}
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          
                          <button
                            onClick={() => onPreviewScheme(scheme)}
                            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                            title="Preview Scheme Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Preview</span>
                          </button>

                          <button
                            onClick={() => handleEditScheme(scheme)}
                            className="p-2 rounded-lg bg-slate-900 hover:bg-amber-600 text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                            title="Edit Scheme Rules"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          <button
                            onClick={() => handleDuplicateScheme(scheme)}
                            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                            title="Duplicate as New Draft"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>

                          {status === 'ARCHIVED' ? (
                            <button
                              onClick={() => handleRestoreScheme(scheme.id)}
                              disabled={actionLoading}
                              className="p-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                              title="Restore to Active"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Restore</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => handleArchiveScheme(scheme.id)}
                              disabled={actionLoading}
                              className="p-2 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                              title="Archive Scheme"
                            >
                              <Archive className="w-3.5 h-3.5" />
                            </button>
                          )}

                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: STRUCTURED SCHEME EDITOR                          */}
        {/* ======================================================== */}
        {activeTab === 'editor' && editingScheme && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            
            {/* Editor Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveTab('schemes')}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <h2 className="text-lg font-bold text-slate-900">
                    {isNewScheme ? '+ Create New Government Scheme' : `Editing: ${editingScheme.official_name}`}
                  </h2>
                </div>
                <p className="text-xs text-slate-500 ml-6">
                  Configure structured eligibility rules consumed by the deterministic matching engine and AI assistant.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveScheme('DRAFT')}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => setShowPublishReviewModal(true)}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Review & Publish</span>
                </button>
              </div>
            </div>

            {/* Sub-Tab Navigation inside Editor */}
            <div className="flex gap-2 border-b border-slate-100 pb-2 overflow-x-auto">
              {[
                { id: 'basic', label: '1. Basic Info' },
                { id: 'demographics', label: '2. Demographics & Categories' },
                { id: 'business', label: '3. Business Eligibility' },
                { id: 'benefits', label: '4. Support & Benefits' },
                { id: 'documents', label: '5. Documents & Roadmap' },
                { id: 'verification', label: '6. Verification & Source' }
              ].map(sub => (
                <button
                  key={sub.id}
                  onClick={() => setEditorSubTab(sub.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    editorSubTab === sub.id
                      ? 'bg-amber-50 text-amber-900 border border-amber-200'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {/* Sub-Tab Content Sections */}
            <div className="space-y-6">
              
              {/* 1. BASIC INFO */}
              {editorSubTab === 'basic' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Scheme ID (Unique)</label>
                    <input
                      type="text"
                      disabled={!isNewScheme}
                      value={editingScheme.id}
                      onChange={(e) => setEditingScheme({ ...editingScheme, id: e.target.value })}
                      placeholder="e.g. stand-up-india"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono disabled:bg-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Short Code / Acronym</label>
                    <input
                      type="text"
                      value={editingScheme.short_code}
                      onChange={(e) => setEditingScheme({ ...editingScheme, short_code: e.target.value })}
                      placeholder="e.g. SUIS, PM-VISHWAKARMA"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Official Scheme Name</label>
                    <input
                      type="text"
                      value={editingScheme.official_name}
                      onChange={(e) => setEditingScheme({ ...editingScheme, official_name: e.target.value })}
                      placeholder="Full official government name"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Ministry / Department</label>
                    <input
                      type="text"
                      value={editingScheme.ministry_department}
                      onChange={(e) => setEditingScheme({ ...editingScheme, ministry_department: e.target.value })}
                      placeholder="e.g. Ministry of MSME, Govt. of India"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Description</label>
                    <textarea
                      rows={3}
                      value={editingScheme.description}
                      onChange={(e) => setEditingScheme({ ...editingScheme, description: e.target.value })}
                      placeholder="Clear explanation of the scheme objectives..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Growth Journey Stage</label>
                    <select
                      value={editingScheme.growth_stage}
                      onChange={(e) => setEditingScheme({ ...editingScheme, growth_stage: e.target.value as GrowthStage })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    >
                      <option value="START">START (Ideation & Basic Formalisation)</option>
                      <option value="FUND">FUND (Seed Capital & Concessional Loans)</option>
                      <option value="BUILD">BUILD (Machinery & Infrastructure)</option>
                      <option value="GROW">GROW (Digital Access & Skills)</option>
                      <option value="SCALE">SCALE (Credit Guarantees & Expansion)</option>
                    </select>
                  </div>
                </div>
              )}

              {/* 2. DEMOGRAPHICS & CATEGORIES */}
              {editorSubTab === 'demographics' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">Eligible Social Categories</label>
                    <div className="flex flex-wrap gap-2">
                      {(['General', 'OBC', 'SC', 'ST', 'Minority'] as SocialCategory[]).map(cat => {
                        const isSelected = editingScheme.eligible_categories.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              const updated = isSelected 
                                ? editingScheme.eligible_categories.filter(c => c !== cat)
                                : [...editingScheme.eligible_categories, cat];
                              setEditingScheme({ ...editingScheme, eligible_categories: updated });
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                              isSelected ? 'bg-amber-600 text-white border-amber-600' : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">Eligible Genders</label>
                    <div className="flex flex-wrap gap-2">
                      {(['Female', 'Male', 'Transgender'] as Gender[]).map(gen => {
                        const isSelected = editingScheme.eligible_genders.includes(gen);
                        return (
                          <button
                            key={gen}
                            type="button"
                            onClick={() => {
                              const updated = isSelected 
                                ? editingScheme.eligible_genders.filter(g => g !== gen)
                                : [...editingScheme.eligible_genders, gen];
                              setEditingScheme({ ...editingScheme, eligible_genders: updated });
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                              isSelected ? 'bg-amber-600 text-white border-amber-600' : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            {gen}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingScheme.disability_specific}
                        onChange={(e) => setEditingScheme({ ...editingScheme, disability_specific: e.target.checked })}
                        className="w-4 h-4 text-amber-600 rounded"
                      />
                      <span className="text-xs font-bold text-slate-800">
                        Disability Specific Scheme (Divyangjan Focused)
                      </span>
                    </label>
                    <p className="text-[11px] text-slate-500 ml-6">
                      If checked, non-disabled entrepreneurs will receive a severe match penalty in the deterministic engine.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Minimum Age</label>
                      <input
                        type="number"
                        value={editingScheme.min_age || 18}
                        onChange={(e) => setEditingScheme({ ...editingScheme, min_age: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Maximum Age (Optional)</label>
                      <input
                        type="number"
                        value={editingScheme.max_age || ''}
                        onChange={(e) => setEditingScheme({ ...editingScheme, max_age: e.target.value ? Number(e.target.value) : undefined })}
                        placeholder="No upper limit"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 3. BUSINESS ELIGIBILITY */}
              {editorSubTab === 'business' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">Applicable Sectors</label>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingScheme({ ...editingScheme, applicable_sectors: ['ALL'] })}
                        className={`px-2.5 py-1 rounded-md text-xs font-bold border cursor-pointer ${
                          editingScheme.applicable_sectors.includes('ALL') ? 'bg-amber-600 text-white' : 'bg-slate-50 text-slate-700'
                        }`}
                      >
                        ALL Sectors
                      </button>
                      {(['Manufacturing', 'Retail', 'Services', 'Handicrafts', 'Food processing', 'Textile', 'Tourism', 'Technology', 'Healthcare', 'Construction'] as BusinessSector[]).map(sec => {
                        const isAll = editingScheme.applicable_sectors.includes('ALL');
                        const isSelected = (editingScheme.applicable_sectors as string[]).includes(sec);
                        return (
                          <button
                            key={sec}
                            type="button"
                            onClick={() => {
                              let current = isAll ? [] : [...(editingScheme.applicable_sectors as string[])];
                              if (current.includes(sec)) {
                                current = current.filter(s => s !== sec);
                              } else {
                                current.push(sec);
                              }
                              setEditingScheme({ 
                                ...editingScheme, 
                                applicable_sectors: current.length === 0 ? ['ALL'] : (current as any) 
                              });
                            }}
                            className={`px-2.5 py-1 rounded-md text-xs border cursor-pointer ${
                              !isAll && isSelected ? 'bg-amber-600 text-white' : 'bg-slate-50 text-slate-700'
                            }`}
                          >
                            {sec}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">Eligible Business Stages</label>
                    <div className="flex flex-wrap gap-2">
                      {(['Planning', 'Starting', 'Existing', 'Expanding'] as BusinessStage[]).map(stg => {
                        const isSelected = editingScheme.eligible_stages.includes(stg);
                        return (
                          <button
                            key={stg}
                            type="button"
                            onClick={() => {
                              const updated = isSelected 
                                ? editingScheme.eligible_stages.filter(s => s !== stg)
                                : [...editingScheme.eligible_stages, stg];
                              setEditingScheme({ ...editingScheme, eligible_stages: updated });
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                              isSelected ? 'bg-amber-600 text-white' : 'bg-slate-50 text-slate-700'
                            }`}
                          >
                            {stg}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">State Applicability (Comma separated, or 'ALL')</label>
                    <input
                      type="text"
                      value={editingScheme.applicable_states.join(', ')}
                      onChange={(e) => setEditingScheme({
                        ...editingScheme,
                        applicable_states: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                      })}
                      placeholder="ALL or Assam, Uttar Pradesh, Rajasthan"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                </div>
              )}

              {/* 4. SUPPORT TYPES & BENEFITS */}
              {editorSubTab === 'benefits' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Max Loan Amount</label>
                      <input
                        type="text"
                        value={editingScheme.max_loan_amount || ''}
                        onChange={(e) => setEditingScheme({ ...editingScheme, max_loan_amount: e.target.value })}
                        placeholder="e.g. Up to ₹1 Crore"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Subsidy Percentage</label>
                      <input
                        type="text"
                        value={editingScheme.subsidy_percentage || ''}
                        onChange={(e) => setEditingScheme({ ...editingScheme, subsidy_percentage: e.target.value })}
                        placeholder="e.g. 15% to 35%"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Interest Subvention / Rate</label>
                      <input
                        type="text"
                        value={editingScheme.interest_subvention || ''}
                        onChange={(e) => setEditingScheme({ ...editingScheme, interest_subvention: e.target.value })}
                        placeholder="e.g. 5% concessional or 3% subvention"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Key Benefits Summary (Short)</label>
                    <textarea
                      rows={2}
                      value={editingScheme.benefits_summary}
                      onChange={(e) => setEditingScheme({ ...editingScheme, benefits_summary: e.target.value })}
                      placeholder="One paragraph summary of key financial and non-financial support..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                </div>
              )}

              {/* 5. DOCUMENTS & ROADMAP */}
              {editorSubTab === 'documents' && (
                <div className="space-y-6">
                  {/* Documents Section */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Required Documents ({editingScheme.documents.length})
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const newDoc: SchemeDocument = {
                            id: `doc-${Date.now()}`,
                            name: 'New Required Document',
                            isMandatory: true,
                            purpose: 'Eligibility proof',
                            issuingAuthority: 'Government Authority'
                          };
                          setEditingScheme({
                            ...editingScheme,
                            documents: [...editingScheme.documents, newDoc]
                          });
                        }}
                        className="px-2.5 py-1 bg-slate-900 text-white rounded-lg text-xs font-bold cursor-pointer"
                      >
                        + Add Document
                      </button>
                    </div>

                    <div className="space-y-2">
                      {editingScheme.documents.map((doc, idx) => (
                        <div key={doc.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                          <span className="text-xs font-bold text-slate-400">#{idx + 1}</span>
                          <input
                            type="text"
                            value={doc.name}
                            onChange={(e) => {
                              const docs = [...editingScheme.documents];
                              docs[idx].name = e.target.value;
                              setEditingScheme({ ...editingScheme, documents: docs });
                            }}
                            placeholder="Document name"
                            className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                          />
                          <input
                            type="text"
                            value={doc.purpose}
                            onChange={(e) => {
                              const docs = [...editingScheme.documents];
                              docs[idx].purpose = e.target.value;
                              setEditingScheme({ ...editingScheme, documents: docs });
                            }}
                            placeholder="Purpose"
                            className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                          />
                          <label className="flex items-center gap-1 text-xs cursor-pointer">
                            <input
                              type="checkbox"
                              checked={doc.isMandatory}
                              onChange={(e) => {
                                const docs = [...editingScheme.documents];
                                docs[idx].isMandatory = e.target.checked;
                                setEditingScheme({ ...editingScheme, documents: docs });
                              }}
                              className="w-3.5 h-3.5 text-amber-600"
                            />
                            <span>Mandatory</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const docs = editingScheme.documents.filter((_, i) => i !== idx);
                              setEditingScheme({ ...editingScheme, documents: docs });
                            }}
                            className="p-1 text-red-500 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Application Roadmap Section */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        5-Step Application Roadmap ({editingScheme.application_roadmap.length} Steps)
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const newStep: ApplicationStep = {
                            stepNumber: editingScheme.application_roadmap.length + 1,
                            title: 'New Application Step',
                            description: 'Follow the instructions provided',
                            channel: 'Online Portal'
                          };
                          setEditingScheme({
                            ...editingScheme,
                            application_roadmap: [...editingScheme.application_roadmap, newStep]
                          });
                        }}
                        className="px-2.5 py-1 bg-slate-900 text-white rounded-lg text-xs font-bold cursor-pointer"
                      >
                        + Add Step
                      </button>
                    </div>

                    <div className="space-y-2">
                      {editingScheme.application_roadmap.map((step, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                              Step {step.stepNumber}
                            </span>
                            <input
                              type="text"
                              value={step.title}
                              onChange={(e) => {
                                const steps = [...editingScheme.application_roadmap];
                                steps[idx].title = e.target.value;
                                setEditingScheme({ ...editingScheme, application_roadmap: steps });
                              }}
                              placeholder="Step title"
                              className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white font-bold"
                            />
                            <select
                              value={step.channel}
                              onChange={(e) => {
                                const steps = [...editingScheme.application_roadmap];
                                steps[idx].channel = e.target.value as any;
                                setEditingScheme({ ...editingScheme, application_roadmap: steps });
                              }}
                              className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                            >
                              <option value="Online Portal">Online Portal</option>
                              <option value="Bank Branch">Bank Branch</option>
                              <option value="District Industry Centre (DIC)">District Industry Centre (DIC)</option>
                              <option value="Common Service Centre (CSC)">Common Service Centre (CSC)</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => {
                                const steps = editingScheme.application_roadmap.filter((_, i) => i !== idx);
                                setEditingScheme({ ...editingScheme, application_roadmap: steps });
                              }}
                              className="p-1 text-red-500 hover:text-red-700 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <input
                            type="text"
                            value={step.description}
                            onChange={(e) => {
                              const steps = [...editingScheme.application_roadmap];
                              steps[idx].description = e.target.value;
                              setEditingScheme({ ...editingScheme, application_roadmap: steps });
                            }}
                            placeholder="Detailed description of what to do in this step"
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 6. VERIFICATION & SOURCE */}
              {editorSubTab === 'verification' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Official Application URL</label>
                    <input
                      type="url"
                      value={editingScheme.official_application_url}
                      onChange={(e) => setEditingScheme({ ...editingScheme, official_application_url: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Verification Status</label>
                    <select
                      value={editingScheme.verification_status || 'VERIFIED'}
                      onChange={(e) => setEditingScheme({ ...editingScheme, verification_status: e.target.value as VerificationStatus })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                    >
                      <option value="VERIFIED">🟢 VERIFIED (Ready for Public)</option>
                      <option value="NEEDS_VERIFICATION">🟡 NEEDS VERIFICATION</option>
                      <option value="OUTDATED">🔴 OUTDATED</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Last Verified Date</label>
                    <input
                      type="date"
                      value={editingScheme.last_verified}
                      onChange={(e) => setEditingScheme({ ...editingScheme, last_verified: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Verified By (Authority/Name)</label>
                    <input
                      type="text"
                      value={editingScheme.verified_by || 'Ministry Desk'}
                      onChange={(e) => setEditingScheme({ ...editingScheme, verified_by: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Deadline Status</label>
                    <select
                      value={editingScheme.deadline_status}
                      onChange={(e) => setEditingScheme({ ...editingScheme, deadline_status: e.target.value as DeadlineStatus })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    >
                      <option value="OPEN">OPEN (Ongoing)</option>
                      <option value="CLOSING_SOON">CLOSING SOON</option>
                      <option value="APPROACHING">APPROACHING</option>
                      <option value="NOT_SPECIFIED">NOT SPECIFIED</option>
                    </select>
                  </div>
                </div>
              )}

            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setActiveTab('schemes')}
                className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveScheme('DRAFT')}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => setShowPublishReviewModal(true)}
                  disabled={actionLoading}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-md"
                >
                  Review & Publish
                </button>
              </div>
            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: IMPORT SCHEMES (BULK VALIDATOR)                   */}
        {/* ======================================================== */}
        {activeTab === 'import' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900">
                Bulk Scheme Import & Validation Pipeline
              </h2>
              <p className="text-xs text-slate-500">
                Upload structured JSON or CSV files. Every record is rigorously validated against official eligibility schemas before committing.
              </p>
            </div>

            {/* Step 1: Upload / Drop File */}
            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-3 bg-slate-50/50">
              <Upload className="w-8 h-8 text-slate-400 mx-auto" />
              <div>
                <p className="text-sm font-bold text-slate-800">
                  Drag and drop your .JSON or .CSV scheme dataset here
                </p>
                <p className="text-xs text-slate-500">
                  Supports structured central and state scheme arrays.
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <label className="px-4 py-2 bg-slate-900 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-colors">
                  <span>Browse File</span>
                  <input
                    type="file"
                    accept=".json,.csv"
                    onChange={handleImportFileUpload}
                    className="hidden"
                  />
                </label>

                {/* Sample JSON download trigger */}
                <button
                  type="button"
                  onClick={() => {
                    const sample = [
                      {
                        id: 'sample-women-grant',
                        official_name: 'State Women Artisan Technology Grant',
                        short_code: 'SWATG',
                        ministry_department: 'Dept of Cottage Industries',
                        description: 'Direct tooling and digital grant for women artisans.',
                        target_beneficiaries: ['Women Artisans', 'SHGs'],
                        status: 'ACTIVE',
                        verification_status: 'VERIFIED',
                        benefits_summary: '₹25,000 one-time grant for tooling & digital integration.',
                        official_source: 'Official Portal',
                        official_application_url: 'https://www.india.gov.in',
                        deadline_status: 'OPEN',
                        last_verified: new Date().toISOString().split('T')[0]
                      }
                    ];
                    setImportText(JSON.stringify(sample, null, 2));
                    validateImportContent(JSON.stringify(sample, null, 2));
                  }}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Load Sample JSON</span>
                </button>
              </div>
            </div>

            {/* Direct JSON / CSV text box */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Or Paste JSON / CSV Payload Directly:</label>
              <textarea
                rows={6}
                value={importText}
                onChange={(e) => {
                  setImportText(e.target.value);
                  if (e.target.value.trim()) validateImportContent(e.target.value);
                }}
                placeholder="[ { &quot;id&quot;: &quot;scheme-id&quot;, &quot;official_name&quot;: &quot;...&quot;, &quot;official_application_url&quot;: &quot;https://...&quot; } ]"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono bg-slate-50 focus:bg-white"
              />
            </div>

            {/* Validation Results & Preview */}
            {importValidationResult && (
              <div className="space-y-4 border-t border-slate-200 pt-4">
                
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    Validation Report: {parsedImportRows.length} Schemes Detected
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg">
                      ✅ {importValidationResult.valid.length} Valid
                    </span>
                    {importValidationResult.invalid.length > 0 && (
                      <span className="px-2.5 py-1 bg-red-100 text-red-800 text-xs font-bold rounded-lg">
                        ❌ {importValidationResult.invalid.length} Require Correction
                      </span>
                    )}
                  </div>
                </div>

                {/* Invalid rows detail */}
                {importValidationResult.invalid.length > 0 && (
                  <div className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-2">
                    <p className="text-xs font-bold text-red-800 uppercase tracking-wider">
                      Invalid Records (Will be skipped during import):
                    </p>
                    <div className="space-y-1.5 text-xs text-red-700">
                      {importValidationResult.invalid.map((item, idx) => (
                        <div key={idx} className="bg-white/80 p-2 rounded-lg border border-red-200">
                          <span className="font-bold">Record ID: {item.row.id || 'N/A'}</span> — {item.errors.join(', ')}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Confirm Import Button */}
                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleExecuteImport}
                    disabled={actionLoading || importValidationResult.valid.length === 0}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
                  >
                    {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    <span>Confirm & Import {importValidationResult.valid.length} Valid Schemes</span>
                  </button>
                </div>

              </div>
            )}

          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: AUDIT ACTIVITY LOG                                */}
        {/* ======================================================== */}
        {activeTab === 'audit' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Administrator Activity Audit Trail</h2>
                <p className="text-xs text-slate-500">Immutable chronological log of all scheme modifications and lifecycle events.</p>
              </div>
              <span className="text-xs font-bold text-slate-500">
                Total Logs: {auditLogs.length}
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">
                        {log.action}
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        {log.adminUser}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {log.details}
                    </p>
                    {log.changedFields && log.changedFields.length > 0 && (
                      <p className="text-[11px] text-amber-700">
                        Changed fields: {log.changedFields.join(', ')}
                      </p>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-600 shrink-0 font-mono">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

          </div>
        )}

      </main>

      {/* Review & Publish Changes Modal */}
      {showPublishReviewModal && editingScheme && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-200 animate-in zoom-in-95">
            
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                Confirm & Publish Scheme to Public Matching Engine
              </h3>
              <p className="text-xs text-slate-500">
                Publishing will make this scheme immediately accessible in public matches, document checklists, and the AI counselor.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-1.5">
              <p className="font-bold text-amber-900">Scheme to Publish:</p>
              <p className="font-semibold text-slate-800">{editingScheme.official_name} ({editingScheme.short_code})</p>
              <p className="text-slate-600">ID: {editingScheme.id}</p>
              <p className="text-slate-600">Target: {editingScheme.target_beneficiaries.join(', ')}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Version Change Summary / Audit Reason:
              </label>
              <input
                type="text"
                value={changeSummaryInput}
                onChange={(e) => setChangeSummaryInput(e.target.value)}
                placeholder="e.g. Updated subsidy percentage for rural women"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowPublishReviewModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-600 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveScheme('ACTIVE', changeSummaryInput)}
                disabled={actionLoading}
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold shadow-md cursor-pointer"
              >
                Publish Scheme
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
