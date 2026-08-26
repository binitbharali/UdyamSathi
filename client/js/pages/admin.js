import { AppState } from '../state.js';
import { 
  adminLogin, 
  adminLogout, 
  fetchAdminStats, 
  fetchAdminSchemes, 
  saveAdminScheme, 
  archiveAdminScheme, 
  restoreAdminScheme, 
  importAdminSchemes, 
  fetchAuditLogs,
  fetchPublicSchemes
} from '../api.js';

let editModalInstance = null;
let importModalInstance = null;
let isCreatingNew = false;

export function initAdminPage(onNavigate) {
  // Login Form
  const loginForm = document.getElementById('adminLoginForm');
  const togglePassBtn = document.getElementById('btn-toggle-admin-pass');
  const passInput = document.getElementById('adminPasswordInput');

  if (togglePassBtn && passInput) {
    togglePassBtn.addEventListener('click', () => {
      const type = passInput.type === 'password' ? 'text' : 'password';
      passInput.type = type;
      togglePassBtn.innerHTML = type === 'password' ? '<i class="bi bi-eye"></i>' : '<i class="bi bi-eye-slash"></i>';
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const password = passInput.value;
      const alertBox = document.getElementById('adminLoginAlert');
      const submitBtn = document.getElementById('btn-admin-submit-login');

      if (!password) return;

      if (alertBox) alertBox.classList.add('d-none');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span>Verifying...`;
      }

      try {
        await adminLogin(password);
        AppState.adminAuthenticated = true;
        AppState.adminUser = 'Administrator';
        passInput.value = '';
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `Login to Admin Portal`;
        }
        onNavigate('admin_dashboard');
      } catch (err) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `Login to Admin Portal`;
        }
        if (alertBox) {
          alertBox.textContent = err.message || 'Invalid administrator password';
          alertBox.classList.remove('d-none');
        }
      }
    });
  }

  // Admin Logout
  const logoutBtn = document.getElementById('btn-admin-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await adminLogout();
      AppState.adminAuthenticated = false;
      AppState.adminUser = null;
      onNavigate('home');
    });
  }

  // Admin Nav Tabs
  document.querySelectorAll('.admin-nav-tab').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const tab = btn.getAttribute('data-admin-tab');
      switchAdminTab(tab);
    });
  });

  // Add Scheme Button
  const btnAddScheme = document.getElementById('btn-admin-add-scheme');
  if (btnAddScheme) {
    btnAddScheme.addEventListener('click', () => {
      openSchemeEditor(null);
    });
  }

  // Bulk Import Button
  const btnBulkImport = document.getElementById('btn-admin-bulk-import');
  if (btnBulkImport) {
    btnBulkImport.addEventListener('click', () => {
      openBulkImporter();
    });
  }

  // Scheme Edit Form Submission
  const schemeEditForm = document.getElementById('adminSchemeEditForm');
  if (schemeEditForm) {
    schemeEditForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      await handleSaveSchemeForm();
    });
  }

  // Bulk Import Form Submission
  const bulkImportForm = document.getElementById('adminBulkImportForm');
  if (bulkImportForm) {
    bulkImportForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      await handleBulkImportForm();
    });
  }
}

export async function loadAdminDashboard() {
  try {
    const [stats, schemes, logs] = await Promise.all([
      fetchAdminStats(),
      fetchAdminSchemes(),
      fetchAuditLogs()
    ]);

    AppState.adminStats = stats;
    AppState.adminSchemes = schemes;
    AppState.auditLogs = logs;

    renderAdminKPIs(stats);
    renderAdminSchemesTable(schemes);
    renderAuditLogsTable(logs);
  } catch (err) {
    console.error('Failed to load admin data:', err);
  }
}

function renderAdminKPIs(stats) {
  if (!stats) return;
  document.getElementById('kpi-total-schemes').textContent = stats.totalSchemes || 0;
  document.getElementById('kpi-active-schemes').textContent = stats.activeSchemes || 0;
  document.getElementById('kpi-archived-schemes').textContent = stats.archivedSchemes || 0;
  document.getElementById('kpi-recent-audits').textContent = (AppState.auditLogs || []).length;
}

function switchAdminTab(tabId) {
  document.querySelectorAll('.admin-nav-tab').forEach(b => {
    if (b.getAttribute('data-admin-tab') === tabId) b.classList.add('active');
    else b.classList.remove('active');
  });

  const panes = ['schemes', 'analytics', 'audit'];
  panes.forEach(p => {
    const el = document.getElementById(`admin-pane-${p}`);
    if (el) {
      if (p === tabId) el.classList.remove('d-none');
      else el.classList.add('d-none');
    }
  });
}

function renderAdminSchemesTable(schemes) {
  const tbody = document.getElementById('adminSchemesTableBody');
  if (!tbody) return;

  if (!schemes || schemes.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">No government schemes registered in repository.</td></tr>`;
    return;
  }

  tbody.innerHTML = schemes.map(s => {
    const status = s.status || 'ACTIVE';
    const isArchived = status === 'ARCHIVED';

    return `
      <tr>
        <td class="fw-bold text-dark text-nowrap">${s.id}</td>
        <td>
          <div class="fw-semibold text-dark">${s.official_name}</div>
          <div class="text-xs text-muted">${s.ministry_department || ''}</div>
        </td>
        <td><span class="badge bg-light text-secondary border">${s.short_code || '-'}</span></td>
        <td class="text-nowrap small">${s.max_loan_amount || s.subsidy_percentage || 'Direct Assistance'}</td>
        <td class="text-nowrap text-xs text-muted">${s.last_verified || 'Recent'}</td>
        <td>
          <span class="badge ${isArchived ? 'bg-secondary' : 'bg-success'} text-white">
            ${status}
          </span>
        </td>
        <td class="text-end text-nowrap">
          <button class="btn btn-sm btn-outline-primary me-1 btn-admin-edit" data-scheme-id="${s.id}" title="Edit Scheme">
            <i class="bi bi-pencil"></i>
          </button>
          ${isArchived ? `
            <button class="btn btn-sm btn-outline-success btn-admin-restore" data-scheme-id="${s.id}" title="Restore to Active">
              <i class="bi bi-arrow-counterclockwise"></i>
            </button>
          ` : `
            <button class="btn btn-sm btn-outline-danger btn-admin-archive" data-scheme-id="${s.id}" title="Archive Scheme">
              <i class="bi bi-archive"></i>
            </button>
          `}
        </td>
      </tr>
    `;
  }).join('');

  // Bind Actions
  tbody.querySelectorAll('.btn-admin-edit').forEach(btn => {
    btn.addEventListener('click', () => {
      const schemeId = btn.getAttribute('data-scheme-id');
      const scheme = AppState.adminSchemes.find(s => s.id === schemeId);
      if (scheme) openSchemeEditor(scheme);
    });
  });

  tbody.querySelectorAll('.btn-admin-archive').forEach(btn => {
    btn.addEventListener('click', async () => {
      const schemeId = btn.getAttribute('data-scheme-id');
      if (confirm(`Are you sure you want to archive scheme "${schemeId}"? It will be removed from public matches.`)) {
        await archiveAdminScheme(schemeId);
        await refreshAdminData();
      }
    });
  });

  tbody.querySelectorAll('.btn-admin-restore').forEach(btn => {
    btn.addEventListener('click', async () => {
      const schemeId = btn.getAttribute('data-scheme-id');
      await restoreAdminScheme(schemeId);
      await refreshAdminData();
    });
  });
}

function renderAuditLogsTable(logs) {
  const tbody = document.getElementById('adminAuditLogsTableBody');
  if (!tbody) return;

  if (!logs || logs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">No audit trail records found.</td></tr>`;
    return;
  }

  tbody.innerHTML = logs.map(l => `
    <tr>
      <td class="text-nowrap text-xs text-muted">${new Date(l.timestamp).toLocaleString()}</td>
      <td class="text-nowrap"><span class="badge bg-light text-dark border">${l.action}</span></td>
      <td class="fw-semibold text-dark text-nowrap">${l.schemeId || '-'}</td>
      <td class="small text-secondary">${l.details}</td>
      <td class="text-nowrap small">${l.adminUser || 'Administrator'}</td>
    </tr>
  `).join('');
}

function openSchemeEditor(scheme) {
  isCreatingNew = !scheme;
  AppState.editingScheme = scheme;

  const modalEl = document.getElementById('adminSchemeEditModal');
  if (!modalEl) return;

  document.getElementById('editModalTitle').textContent = isCreatingNew ? 'Create New Government Scheme' : `Edit Scheme: ${scheme.short_code || scheme.id}`;
  
  const idInput = document.getElementById('edit-scheme-id');
  idInput.value = scheme?.id || '';
  idInput.disabled = !isCreatingNew;

  document.getElementById('edit-official-name').value = scheme?.official_name || '';
  document.getElementById('edit-short-code').value = scheme?.short_code || '';
  document.getElementById('edit-ministry').value = scheme?.ministry_department || '';
  document.getElementById('edit-status').value = scheme?.status || 'ACTIVE';
  document.getElementById('edit-growth-stage').value = scheme?.growth_stage || 'FUND';
  document.getElementById('edit-summary').value = scheme?.benefits_summary || '';
  document.getElementById('edit-description').value = scheme?.description || '';
  document.getElementById('edit-max-loan').value = scheme?.max_loan_amount || '';
  document.getElementById('edit-subsidy').value = scheme?.subsidy_percentage || '';
  document.getElementById('edit-interest').value = scheme?.interest_subvention || '';
  document.getElementById('edit-app-url').value = scheme?.official_application_url || '';
  document.getElementById('edit-last-verified').value = scheme?.last_verified || new Date().toISOString().split('T')[0];

  // Comma separated fields
  document.getElementById('edit-categories').value = (scheme?.eligible_categories || ['General', 'SC', 'ST', 'OBC', 'Minority']).join(', ');
  document.getElementById('edit-genders').value = (scheme?.eligible_genders || ['Female', 'Male', 'Transgender']).join(', ');
  document.getElementById('edit-sectors').value = (scheme?.applicable_sectors || ['ALL']).join(', ');
  document.getElementById('edit-states').value = (scheme?.applicable_states || ['ALL']).join(', ');
  document.getElementById('edit-support-types').value = (scheme?.support_types || ['LOANS_CREDIT', 'SUBSIDIES']).join(', ');

  if (!editModalInstance && window.bootstrap) {
    editModalInstance = new bootstrap.Modal(modalEl);
  }
  if (editModalInstance) editModalInstance.show();
}

async function handleSaveSchemeForm() {
  const schemeData = {
    id: document.getElementById('edit-scheme-id').value.trim(),
    official_name: document.getElementById('edit-official-name').value.trim(),
    short_code: document.getElementById('edit-short-code').value.trim(),
    ministry_department: document.getElementById('edit-ministry').value.trim(),
    status: document.getElementById('edit-status').value,
    growth_stage: document.getElementById('edit-growth-stage').value,
    benefits_summary: document.getElementById('edit-summary').value.trim(),
    description: document.getElementById('edit-description').value.trim(),
    max_loan_amount: document.getElementById('edit-max-loan').value.trim(),
    subsidy_percentage: document.getElementById('edit-subsidy').value.trim(),
    interest_subvention: document.getElementById('edit-interest').value.trim(),
    official_application_url: document.getElementById('edit-app-url').value.trim(),
    last_verified: document.getElementById('edit-last-verified').value.trim() || new Date().toISOString().split('T')[0],
    eligible_categories: document.getElementById('edit-categories').value.split(',').map(s => s.trim()).filter(Boolean),
    eligible_genders: document.getElementById('edit-genders').value.split(',').map(s => s.trim()).filter(Boolean),
    applicable_sectors: document.getElementById('edit-sectors').value.split(',').map(s => s.trim()).filter(Boolean),
    applicable_states: document.getElementById('edit-states').value.split(',').map(s => s.trim()).filter(Boolean),
    support_types: document.getElementById('edit-support-types').value.split(',').map(s => s.trim()).filter(Boolean),
    documents: AppState.editingScheme?.documents || [
      { id: 'aadhaar', name: 'Aadhaar Card', isMandatory: true, purpose: 'Identity and biometric verification' },
      { id: 'bank_passbook', name: 'Bank Passbook / Cancelled Cheque', isMandatory: true, purpose: 'Disbursal of funds' }
    ],
    application_roadmap: AppState.editingScheme?.application_roadmap || [
      { stepNumber: 1, title: 'Online Registration', description: 'Fill registration on official portal.' },
      { stepNumber: 2, title: 'Document Verification', description: 'Verify eligibility with nodal officer.' }
    ]
  };

  try {
    await saveAdminScheme(schemeData, isCreatingNew);
    if (editModalInstance) editModalInstance.hide();
    await refreshAdminData();
    alert(`Scheme "${schemeData.official_name}" successfully ${isCreatingNew ? 'created' : 'updated'}.`);
  } catch (err) {
    alert(`Error saving scheme: ${err.message}`);
  }
}

function openBulkImporter() {
  const modalEl = document.getElementById('adminBulkImportModal');
  if (!modalEl) return;

  document.getElementById('import-json-payload').value = '';
  document.getElementById('import-status-box').classList.add('d-none');

  if (!importModalInstance && window.bootstrap) {
    importModalInstance = new bootstrap.Modal(modalEl);
  }
  if (importModalInstance) importModalInstance.show();
}

async function handleBulkImportForm() {
  const payloadStr = document.getElementById('import-json-payload').value.trim();
  const statusBox = document.getElementById('import-status-box');

  try {
    const parsed = JSON.parse(payloadStr);
    const schemesList = Array.isArray(parsed) ? parsed : (parsed.schemes || []);

    if (!schemesList || schemesList.length === 0) {
      throw new Error('JSON must be an array of scheme objects or an object containing a "schemes" array.');
    }

    const result = await importAdminSchemes(schemesList);
    statusBox.className = 'alert alert-success mt-3';
    statusBox.innerHTML = `Successfully imported ${result.importedCount} schemes. Total submitted: ${result.totalSubmitted}`;
    statusBox.classList.remove('d-none');

    await refreshAdminData();
  } catch (err) {
    statusBox.className = 'alert alert-danger mt-3';
    statusBox.textContent = `Import Error: ${err.message}`;
    statusBox.classList.remove('d-none');
  }
}

async function refreshAdminData() {
  await loadAdminDashboard();
  // Also refresh public schemes cache in state
  const publicSchemes = await fetchPublicSchemes();
  AppState.allSchemes = publicSchemes;
}
