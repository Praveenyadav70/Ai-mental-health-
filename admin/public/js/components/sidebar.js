// Contextual Sidebar Navigation Component (Admin Command HQ)
// High-Tech Cyber Command Style with Clean Logical Sections

window.renderSidebar = function() {
  const container = document.getElementById('sidebar-container');
  if (!container) return;

  const state = window.appState;
  const user = state.currentUser;

  if (!user) {
    container.innerHTML = '';
    return;
  }

  const activeView = state.activeView || 'dashboard';

  const sections = [
    {
      title: 'MASTER COMMAND & SOS',
      items: [
        { id: 'dashboard', label: 'Command Center', icon: 'layout-dashboard', color: 'purple' },
        { id: 'admin-mental-health', label: 'MoSJE Distress Monitor', icon: 'brain', badge: 'AI Grok', badgeType: 'purple', color: 'purple' },
        { id: 'admin-emergencies', label: 'Fleet & SOS Dispatch', icon: 'siren', badge: 'Live SOS', badgeType: 'danger', color: 'red' }
      ]
    },
    {
      title: 'CLINICAL & FLEET ASSETS',
      items: [
        { id: 'admin-hospitals', label: 'ICU & Bed Tracker', icon: 'building-2', badge: 'Realtime', badgeType: 'info', color: 'cyan' },
        { id: 'admin-doctors', label: 'Doctor Management', icon: 'stethoscope', color: 'purple' },
        { id: 'admin-drivers', label: 'Paramedic Fleet', icon: 'truck', color: 'yellow' },
        { id: 'admin-patients', label: 'Patient EHR Directory', icon: 'users', color: 'blue' }
      ]
    },
    {
      title: 'AUDIT & GOVERNANCE',
      items: [
        { id: 'admin-appointments', label: 'All Appointments', icon: 'calendar', color: 'cyan' },
        { id: 'admin-prescriptions', label: 'Digital Rx Audit', icon: 'file-text', color: 'green' },
        { id: 'admin-settings', label: 'System Settings', icon: 'settings', color: 'blue' }
      ]
    }
  ];

  container.innerHTML = `
    <!-- Sidebar Header Banner -->
    <div class="sidebar-header-box">
      <div class="sidebar-portal-badge admin">
        <span class="portal-indicator"></span>
        <span>MASTER ADMIN HQ</span>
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
              return `
                <button 
                  class="nav-item ${isActive ? 'active' : ''} color-${item.color || 'purple'}" 
                  onclick="window.appState.setActiveView('${item.id}')"
                  title="${item.label}"
                >
                  <span class="nav-item-icon-box ${item.color || 'purple'}">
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

    <!-- Master Admin Interactive Footer Card -->
    <div class="sidebar-user-card" onclick="window.appState.setActiveView('admin-settings')" title="System Director Profile & Settings">
      <div style="position: relative;">
        <img src="${user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}" alt="Avatar" class="sidebar-user-avatar" />
        <span class="user-online-beacon" style="background: #A855F7;"></span>
      </div>
      <div class="sidebar-user-info">
        <div class="sidebar-user-name">${user.name || 'Praveen (Admin)'}</div>
        <div class="sidebar-user-sub">
          <span class="user-role-tag" style="color: #C084FC;">SYSTEM DIRECTOR</span>
        </div>
      </div>
      <div class="sidebar-user-arrow">
        <i data-lucide="shield-check" style="color: #A855F7;"></i>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
};
