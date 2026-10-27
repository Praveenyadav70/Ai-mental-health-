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

  // 👤 PATIENT NAVIGATION
  if (role === 'patient') {
    sections = [
      {
        title: 'CLINICAL CARE & VISITS',
        items: [
          { id: 'dashboard', label: 'Patient Dashboard', icon: 'layout-dashboard', color: 'cyan' },
          { id: 'search-doctors', label: 'Search Specialists', icon: 'search', color: 'blue' },
          { id: 'book-appointment', label: 'Book Consultation', icon: 'calendar-plus', color: 'purple' },
          { id: 'appointment-history', label: 'My Appointments', icon: 'calendar', color: 'blue' },
          { id: 'prescriptions', label: 'Digital Prescriptions', icon: 'file-text', color: 'green' }
        ]
      },
      {
        title: 'EMERGENCY & MENTAL HEALTH',
        items: [
          { id: 'ambulance-request', label: 'SOS Ambulance Tracker', icon: 'siren', badge: 'Live GPS', badgeType: 'danger', color: 'red' },
          { id: 'medi-nova-hub', label: 'Medi Nova AI Shield', icon: 'brain', badge: 'Dr. Aastha', badgeType: 'purple', color: 'purple', action: 'window.mediNova ? window.mediNova.openModal() : null' }
        ]
      },
      {
        title: 'EHR & DIAGNOSTICS',
        items: [
          { id: 'lab-reports', label: 'Diagnostic Lab Reports', icon: 'activity', color: 'cyan' },
          { id: 'health-records', label: 'Health Records & EHR', icon: 'shield-check', color: 'green' },
          { id: 'profile', label: 'Medical Profile & Contacts', icon: 'user', color: 'blue' }
        ]
      }
    ];
  }

  // 👨‍⚕️ DOCTOR NAVIGATION
  else if (role === 'doctor') {
    sections = [
      {
        title: 'PRACTICE & APPOINTMENTS',
        items: [
          { id: 'dashboard', label: 'Doctor Command Center', icon: 'layout-dashboard', color: 'purple' },
          { id: 'doctor-appointments', label: 'Consultation Queue', icon: 'calendar', badge: 'Live Queue', badgeType: 'info', color: 'cyan' },
          { id: 'doctor-patients', label: 'Assigned Patient Records', icon: 'users', color: 'blue' },
          { id: 'doctor-availability', label: 'Availability Schedule', icon: 'clock', color: 'yellow' }
        ]
      },
      {
        title: 'CLINICAL TOOLS & RX',
        items: [
          { id: 'doctor-prescription-gen', label: 'Write Digital Rx', icon: 'file-plus', color: 'green' },
          { id: 'doctor-lab-reports', label: 'Pathology & Lab Reports', icon: 'microscope', color: 'cyan' },
          { id: 'doctor-ai-mental-health', label: 'AI Patient Records (1D/1W/1M)', icon: 'brain', badge: '1D/1W/1M', badgeType: 'info', color: 'purple' },
          { id: 'medi-nova-hub', label: 'MoSJE Distress Monitor', icon: 'brain', badge: 'AI Grok', badgeType: 'purple', color: 'purple', action: 'window.mediNova ? window.mediNova.openModal() : null' }
        ]
      },
      {
        title: 'EMERGENCY & PRIVILEGES',
        items: [
          { id: 'doctor-emergencies', label: 'Trauma ER Inflow', icon: 'alert-circle', badge: 'ER Alert', badgeType: 'danger', color: 'red' },
          { id: 'doctor-profile', label: 'Specialist Credentials', icon: 'stethoscope', color: 'purple' }
        ]
      }
    ];
  }

  // 🚑 DRIVER / PARAMEDIC NAVIGATION
  else if (role === 'driver') {
    sections = [
      {
        title: 'RESCUE & ROUTING',
        items: [
          { id: 'dashboard', label: 'Paramedic HUD', icon: 'layout-dashboard', color: 'yellow' },
          { id: 'driver-current-trip', label: 'Live Emergency Route', icon: 'navigation', badge: 'Active', badgeType: 'danger', color: 'red' }
        ]
      },
      {
        title: 'FLEET & TRIAGE',
        items: [
          { id: 'ambulance-details', label: 'Ambulance ACLS Setup', icon: 'truck', color: 'yellow' },
          { id: 'driver-trip-history', label: 'Rescue Mission Logs', icon: 'history', color: 'cyan' },
          { id: 'driver-verification', label: 'License & Certifications', icon: 'award', color: 'green' },
          { id: 'driver-profile', label: 'Paramedic Profile', icon: 'user', color: 'blue' }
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
