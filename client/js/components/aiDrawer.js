/**
 * ============================================================================
 * UDYAMSATHI AI ASSISTANT DRAWER CONTROLLER
 * ============================================================================
 * 
 * Vanilla JavaScript implementation converted from React's AiAssistantDrawer.tsx.
 * 
 * Features:
 * - Direct communication with the secure backend Express API (/api/ai-chat)
 * - Safe server-side Gemini 3.7 integration with ZERO frontend API key exposure
 * - Dynamic scheme & entrepreneur profile context injection
 * - Interactive conversation history with markdown formatting & timestamps
 * - Clear / Reset conversation functionality
 * - Quick inquiry chips for common micro-entrepreneur queries
 * - Grounded government scheme verification feedback
 * ============================================================================
 */

import { AppState } from '../state.js';
import { sendAiChatMessage } from '../api.js';

let bsOffcanvasInstance = null;
let chatMessages = [];
let isLoading = false;

const DEFAULT_WELCOME_MESSAGE = `Namaste! I am **Ask UdyamSathi**, your civic-tech AI counselor for government schemes supporting marginalized and micro-entrepreneurs.

Ask me about:
- **Eligibility criteria** (Women, SC/ST, Divyangjan, Minorities, Rural artisans)
- **Financial support & subsidies** (PMEGP, MUDRA, Stand-Up India, PM Vishwakarma)
- **Document requirements & step-by-step application procedures**
- **Free registrations** like Udyam Assist & GeM onboarding`;

const QUICK_PROMPTS = [
  'How do I apply for Stand-Up India as a woman entrepreneur?',
  'What benefits does PM Vishwakarma give to artisans?',
  'What is the maximum subsidy under PMEGP?',
  'What documents are needed for a MUDRA loan?',
  'How do I get free Udyam Assist registration?'
];

/**
 * Initializes the AI Assistant Drawer.
 */
export function initAiDrawer() {
  const drawerEl = document.getElementById('aiAssistantDrawer');
  if (drawerEl && window.bootstrap) {
    bsOffcanvasInstance = bootstrap.Offcanvas.getInstance(drawerEl) || new bootstrap.Offcanvas(drawerEl);
  }

  // Initialize welcome message
  resetChatMessages();

  // Attach Form Submit
  const form = document.getElementById('aiChatForm');
  const input = document.getElementById('aiChatInput');
  if (form && input) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text || isLoading) return;

      input.value = '';
      await handleSendMessage(text);
    });
  }

  // Attach Clear/Reset Chat button
  const clearBtn = document.getElementById('aiChatClearBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      resetChatMessages();
    });
  }

  // Attach Floating AI trigger button
  const floatBtn = document.getElementById('floating-ai-trigger');
  if (floatBtn) {
    floatBtn.addEventListener('click', () => {
      openAiDrawer();
    });
  }

  // Attach Quick Prompts
  renderQuickPrompts();
}

/**
 * Opens the AI Assistant Drawer, optionally preloading an initial question.
 * @param {string} [initialQuestion]
 */
export function openAiDrawer(initialQuestion = null) {
  const drawerEl = document.getElementById('aiAssistantDrawer');
  if (!drawerEl) return;

  if (!bsOffcanvasInstance && window.bootstrap) {
    bsOffcanvasInstance = new bootstrap.Offcanvas(drawerEl);
  }

  if (bsOffcanvasInstance) {
    bsOffcanvasInstance.show();
  }

  // Update user context indicator badge
  updateUserContextPill();

  // If an initial question is passed (e.g. from Scheme Detail Modal)
  if (initialQuestion) {
    setTimeout(() => {
      handleSendMessage(initialQuestion);
    }, 200);
  }
}

/**
 * Resets the conversation to the initial welcome greeting.
 */
function resetChatMessages() {
  chatMessages = [
    {
      id: 'welcome',
      sender: 'assistant',
      text: DEFAULT_WELCOME_MESSAGE,
      timestamp: formatTime(new Date())
    }
  ];
  renderMessages();
}

/**
 * Renders quick inquiry suggestions.
 */
function renderQuickPrompts() {
  const container = document.getElementById('aiQuickPromptsContainer');
  if (!container) return;

  container.innerHTML = QUICK_PROMPTS.map(q => `
    <button
      type="button"
      class="btn btn-sm btn-light border text-dark text-xs px-2.5 py-1 rounded-2 text-nowrap btn-quick-prompt"
      data-prompt="${escapeHtml(q)}"
    >
      ${escapeHtml(q)}
    </button>
  `).join('');

  container.querySelectorAll('.btn-quick-prompt').forEach(btn => {
    btn.addEventListener('click', () => {
      const prompt = btn.getAttribute('data-prompt');
      if (prompt && !isLoading) {
        handleSendMessage(prompt);
      }
    });
  });
}

/**
 * Updates the user context badge if an entrepreneur profile exists.
 */
function updateUserContextPill() {
  const contextEl = document.getElementById('aiUserContextPill');
  if (!contextEl) return;

  const profile = AppState.userProfile;
  if (profile && profile.socialCategory) {
    const details = [
      profile.socialCategory,
      profile.gender,
      profile.businessSector,
      profile.state
    ].filter(Boolean).join(' • ');

    contextEl.innerHTML = `
      <div class="px-2 py-1 bg-amber-500-subtle border border-amber-400-subtle rounded-2 text-xs text-warning-emphasis d-flex align-items-center gap-1.5">
        <i class="bi bi-person-check-fill"></i>
        <span><strong>Profile Context:</strong> ${escapeHtml(details)}</span>
      </div>
    `;
    contextEl.classList.remove('d-none');
  } else {
    contextEl.classList.add('d-none');
  }
}

/**
 * Handles sending a user query to the backend API.
 */
async function handleSendMessage(messageText) {
  if (!messageText || isLoading) return;

  // Add User Message
  const userMsg = {
    id: `u-${Date.now()}`,
    sender: 'user',
    text: messageText,
    timestamp: formatTime(new Date())
  };

  chatMessages.push(userMsg);
  renderMessages();

  // Set loading state
  isLoading = true;
  toggleInputState(true);
  showLoadingIndicator();

  try {
    // Send to Node/Express backend API (Zero API key in browser)
    const reply = await sendAiChatMessage(messageText, AppState.userProfile);

    const assistantMsg = {
      id: `a-${Date.now()}`,
      sender: 'assistant',
      text: reply || 'I could not generate an answer right now. Please explore the scheme tabs directly.',
      timestamp: formatTime(new Date())
    };

    chatMessages.push(assistantMsg);
  } catch (err) {
    console.error('AI Assistant Request Error:', err);
    
    let errMsg = 'Unable to reach the assistant service. Please refer to the verified scheme documents on the dashboard.';
    if (err && err.message) {
      if (err.message.includes('rate limit')) {
        errMsg = err.message;
      }
    }

    chatMessages.push({
      id: `err-${Date.now()}`,
      sender: 'assistant',
      text: `⚠️ **Notice:** ${errMsg}`,
      timestamp: formatTime(new Date())
    });
  } finally {
    isLoading = false;
    toggleInputState(false);
    hideLoadingIndicator();
    renderMessages();
  }
}

/**
 * Renders the message history in the offcanvas scroll container.
 */
function renderMessages() {
  const container = document.getElementById('aiChatMessages');
  if (!container) return;

  container.innerHTML = chatMessages.map(msg => {
    const isUser = msg.sender === 'user';
    const formatted = parseMarkdown(msg.text);

    return `
      <div class="d-flex gap-2.5 mb-3 ${isUser ? 'justify-content-end' : 'justify-content-start'}">
        ${!isUser ? `
          <div class="w-8 h-8 rounded-2 bg-amber-100 text-amber-800 d-flex align-items-center justify-content-center shrink-0 mt-0.5" style="width: 28px; height: 28px;">
            <i class="bi bi-robot fs-6 text-amber-900"></i>
          </div>
        ` : ''}

        <div class="${isUser ? 'bg-primary text-white rounded-3' : 'bg-light text-dark border rounded-3'} p-3 shadow-2xs" style="max-width: 85%;">
          <div class="small leading-relaxed ai-chat-content ${isUser ? 'text-white' : 'text-dark'}">
            ${formatted}
          </div>
          <div class="text-end mt-1" style="font-size: 0.65rem; color: ${isUser ? 'rgba(255,255,255,0.7)' : '#64748b'};">
            ${msg.timestamp}
          </div>
        </div>

        ${isUser ? `
          <div class="w-8 h-8 rounded-2 bg-dark text-white d-flex align-items-center justify-content-center shrink-0 mt-0.5" style="width: 28px; height: 28px;">
            <i class="bi bi-person-fill fs-6"></i>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');

  // Auto-scroll to bottom
  container.scrollTop = container.scrollHeight;
}

/**
 * Shows the animated loading state.
 */
function showLoadingIndicator() {
  const container = document.getElementById('aiChatMessages');
  if (!container) return;

  const loadingDiv = document.createElement('div');
  loadingDiv.id = 'ai-loading-indicator';
  loadingDiv.className = 'd-flex gap-2.5 mb-3 justify-content-start align-items-center';
  loadingDiv.innerHTML = `
    <div class="rounded-2 bg-amber-100 text-amber-800 d-flex align-items-center justify-content-center shrink-0" style="width: 28px; height: 28px;">
      <i class="bi bi-robot fs-6 text-amber-900"></i>
    </div>
    <div class="p-2.5 px-3 rounded-3 bg-light border text-secondary small d-flex align-items-center gap-2">
      <div class="spinner-border spinner-border-sm text-warning" role="status"></div>
      <span class="fst-italic text-xs">Checking verified government scheme databases...</span>
    </div>
  `;
  container.appendChild(loadingDiv);
  container.scrollTop = container.scrollHeight;
}

/**
 * Hides the loading indicator.
 */
function hideLoadingIndicator() {
  const indicator = document.getElementById('ai-loading-indicator');
  if (indicator) indicator.remove();
}

/**
 * Enables or disables the chat input controls.
 */
function toggleInputState(disabled) {
  const input = document.getElementById('aiChatInput');
  const btn = document.getElementById('aiChatSubmitBtn');
  if (input) input.disabled = disabled;
  if (btn) btn.disabled = disabled;
}

/**
 * Helper to format timestamp.
 */
function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Escape HTML to prevent XSS.
 */
function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Markdown converter for bold, lists, italics, links, and linebreaks.
 */
function parseMarkdown(str) {
  if (!str) return '';
  let text = escapeHtml(str);

  // Bold
  text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Italic
  text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');

  // Bullet items (- or •)
  text = text.replace(/^\s*[-•]\s+(.*)$/gm, '<li class="ms-3 mb-1">$1</li>');
  text = text.replace(/(<li.*<\/li>)/s, '<ul class="ps-2 my-1">$1</ul>');

  // Links: [Text](url)
  text = text.replace(/\[(.*?)\]\((https?:\/\/[^\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-primary fw-bold text-decoration-underline">$1 <i class="bi bi-box-arrow-up-right text-xs"></i></a>');

  // Line breaks
  text = text.replace(/\n\n/g, '<br><br>');
  text = text.replace(/\n/g, '<br>');

  return text;
}
