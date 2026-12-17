// Contextual Sidebar Navigation Component (Pure Vanilla JavaScript)
// Modern, Ultra-Interactive, Easy-to-use with Section Categorization

window.renderSidebar = function() {
  const container = document.getElementById('sidebar-container');
  if (!container) return;

  const state = window.appState;
  const user = state.currentUser;

  if (!user) {
    container.innerHTML = '';
    container.style.display = 'none';
    return;
  }
  container.style.display = 'flex';

  const role = user.role || 'patient';
  const activeView = state.activeView || 'dashboard';

  let sections = [];

  // 👤 PATIENT / MENTAL HEALTH SEEKER NAVIGATION
  if (role === 'patient') {
    sections = [
      {
        title: 'MIND CARE & DISTRESS RADAR',
        items: [
          { id: 'dashboard', label: 'MindCare Dashboard', icon: 'layout-dashboard', color: 'cyan', badge: 'Live', badgeType: 'info' },
          { id: 'ai-therapy', label: 'Dr. Aastha AI Therapy', icon: 'sparkles', badge: 'Voice/Text', badgeType: 'purple', color: 'purple' },
          { id: 'mood-journal', label: 'Daily Mood Journal', icon: 'smile', color: 'yellow' },
          { id: 'clinical-assessments', label: 'PHQ-9 & GAD-7 Tests', icon: 'clipboard-check', badge: 'Clinical', badgeType: 'info', color: 'cyan' },
          { id: 'distress-monitoring', label: 'Distress Analytics (1D/1W)', icon: 'activity', color: 'purple' }
        ]
      },
      {
        title: 'AUTONOMOUS AI HEALING LAB',
        items: [
          { id: 'cbt-distortion-lab', label: 'CBT Thought Challenger', icon: 'zap', badge: 'AI Lab', badgeType: 'purple', color: 'purple' },
          { id: 'ai-mind-rx', label: 'AI MindRx™ Care Plan', icon: 'file-text', badge: 'Auto Rx', badgeType: 'info', color: 'green' },
          { id: 'panic-calmer', label: '60-Sec Panic De-Escalator', icon: 'heart-pulse', badge: 'Instant', badgeType: 'danger', color: 'red' }
        ]
      },
      {
        title: 'CRISIS SHIELD & GROUNDING',
        items: [
          { id: 'grounding-toolkit', label: '4-7-8 Breathing & Soundscapes', icon: 'wind', color: 'cyan' },
          { id: 'support-centers', label: 'Safe Havens & Clinics', icon: 'map-pin', color: 'green' },
          { id: 'crisis-sos-trigger', label: 'Crisis SOS (14416)', icon: 'shield-alert', badge: '24/7', badgeType: 'danger', color: 'red', action: 'window.openSosModal ? window.openSosModal() : null' },
          { id: 'profile', label: 'Confidential Profile', icon: 'user', color: 'blue' }
        ]
      }
    ];
  }

  // 👨‍⚕️ PSYCHIATRIST / THERAPIST NAVIGATION
  else if (role === 'doctor') {
    sections = [
      {
        title: 'CLINICAL PSYCHIATRY & TRIAGE',
        items: [
          { id: 'dashboard', label: 'Therapist Command HQ', icon: 'layout-dashboard', color: 'purple' },
          { id: 'doctor-appointments', label: 'Therapy Queue & Calls', icon: 'calendar', badge: 'Live Queue', badgeType: 'info', color: 'cyan' },
          { id: 'doctor-patients', label: 'Patient Clinical EHR', icon: 'users', color: 'blue' },
          { id: 'doctor-ai-mental-health', label: 'Distress Analytics (1D/1W/1M)', icon: 'activity', badge: 'AI Radar', badgeType: 'info', color: 'purple' }
        ]
      },
      {
        title: 'CARE PLANS & CREDENTIALS',
        items: [
          { id: 'doctor-prescription-gen', label: 'Write Psychiatric Rx', icon: 'file-plus', color: 'green' },
          { id: 'doctor-availability', label: 'Session Availability', icon: 'clock', color: 'yellow' },
          { id: 'doctor-profile', label: 'Doctor Credentials', icon: 'stethoscope', color: 'purple' }
        ]
      }
    ];
  }

  // 🛡️ CRISIS RESPONSE FIELD OFFICER NAVIGATION
  else if (role === 'driver') {
    sections = [
      {
        title: 'CRISIS INTERVENTION',
        items: [
          { id: 'dashboard', label: 'Crisis Officer HUD', icon: 'layout-dashboard', color: 'yellow' },
          { id: 'driver-current-trip', label: 'Live Rescue Beacon', icon: 'navigation', badge: 'Active', badgeType: 'danger', color: 'red' }
        ]
      },
      {
        title: 'CRISIS RESPONSE LOGS',
        items: [
          { id: 'driver-trip-history', label: 'Intervention Logs', icon: 'history', color: 'cyan' },
          { id: 'driver-profile', label: 'Responder Profile', icon: 'user', color: 'blue' }
        ]
      }
    ];
  }

  container.innerHTML = `
    <!-- Sidebar Header Banner -->
    <div class="sidebar-header-box">
      <div class="sidebar-portal-badge ${role}">
        <span class="portal-indicator"></span>
        <span>${role.toUpperCase()} PORTAL</span>
      </div>
    </div>

    <!-- Grouped Menu Sections -->
    <div class="sidebar-menu-scroll">
      ${sections.map(section => `
        <div class="sidebar-section">
          <div class="sidebar-section-title">${section.title}</div>
          <div class="sidebar-items-list">
            ${section.items.map(item => {
              const isActive = activeView === item.id;
              const clickAction = item.action || `window.appState.setActiveView('${item.id}')`;
              
              return `
                <button 
                  class="nav-item ${isActive ? 'active' : ''} color-${item.color || 'cyan'}" 
                  onclick="${clickAction}"
                  title="${item.label}"
                >
                  <span class="nav-item-icon-box ${item.color || 'cyan'}">
                    <i data-lucide="${item.icon}"></i>
                  </span>
                  <span class="nav-item-text">${item.label}</span>
                  ${item.badge ? `
                    <span class="badge ${item.badgeType === 'danger' ? 'badge-danger' : (item.badgeType === 'purple' ? 'badge-purple' : 'badge-info')} nav-badge">
                      ${item.badge}
                    </span>
                  ` : ''}
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Active User Interactive Footer Card -->
    <div class="sidebar-user-card" onclick="window.appState.setActiveView('profile')" title="View profile & medical settings">
      <div style="position: relative;">
        <img src="${user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}" alt="Avatar" class="sidebar-user-avatar" />
        <span class="user-online-beacon"></span>
      </div>
      <div class="sidebar-user-info">
        <div class="sidebar-user-name">${user.name || 'Alex Johnson'}</div>
        <div class="sidebar-user-sub">
          <span class="user-role-tag">${user.specialization || user.role || 'Patient'}</span>
        </div>
      </div>
      <div class="sidebar-user-arrow">
        <i data-lucide="chevron-right"></i>
      </div>
    </div>

    <!-- Direct Sign In / Logout Quick Switcher -->
    <div style="padding: 0.6rem 0.85rem; border-top: 1px solid var(--border-color); display: flex; flex-direction: column; gap: 0.4rem; background: rgba(0,0,0,0.2);">
      ${user && user.isGuest ? `
        <button 
          type="button" 
          class="btn btn-secondary btn-xs w-full" 
          onclick="window.switchAuthTab('login')" 
          style="font-size: 0.78rem; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 0.4rem; padding: 0.45rem;"
        >
          <i data-lucide="log-in" style="width: 14px; height: 14px;"></i>
          <span>Sign In to Account</span>
        </button>

        <button 
          type="button" 
          class="btn btn-primary btn-xs w-full" 
          onclick="window.switchAuthTab('register')" 
          style="font-size: 0.78rem; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 0.4rem; padding: 0.45rem;"
        >
          <i data-lucide="user-plus" style="width: 14px; height: 14px;"></i>
          <span>Register New Patient</span>
        </button>
      ` : `
        <button 
          type="button" 
          class="btn btn-secondary btn-xs w-full" 
          onclick="window.appState ? window.appState.logout() : null" 
          style="font-size: 0.78rem; font-weight: 700; color: #EF4444; border-color: rgba(239, 68, 68, 0.4); display: flex; align-items: center; justify-content: center; gap: 0.4rem; padding: 0.45rem;"
        >
          <i data-lucide="log-out" style="width: 14px; height: 14px;"></i>
          <span>Logout</span>
        </button>
      `}
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
};
