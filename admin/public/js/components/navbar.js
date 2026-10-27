// Top Navigation Bar Component (Pure Vanilla JavaScript)

window.renderNavbar = function() {
  const container = document.getElementById('navbar-container') || document.querySelector('header');
  if (!container) return;

  const state = window.appState;
  const user = state ? state.currentUser : null;

  if (!user) {
    container.innerHTML = `
      <nav class="navbar" id="main-navbar">
        <div class="nav-brand">
          <div class="brand-icon"><i data-lucide="shield"></i></div>
          <div class="brand-title">MEDI<span>RESQ</span> <span style="font-size: 0.8rem; color: #a855f7; font-weight: 700;">Admin HQ</span></div>
        </div>
        <div class="nav-actions">
          <button class="btn btn-primary btn-sm" style="background: linear-gradient(135deg, #a855f7 0%, #7c3aed 100%); border: none;" onclick="if (window.appState) { window.appState.authMode = 'login'; window.appState.notify(); }">
            <i data-lucide="lock"></i> Admin Login
          </button>
        </div>
      </nav>
    `;
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  const role = user.role || 'patient';

  container.innerHTML = `
    <nav class="navbar" id="main-navbar">
      <div style="display: flex; align-items: center; gap: 1rem;">
        <button class="btn btn-icon btn-sm" onclick="window.appState ? window.appState.toggleSidebar() : null" id="mobile-sidebar-toggle">
          <i data-lucide="menu"></i>
        </button>

        <div class="nav-brand" onclick="window.appState ? window.appState.setActiveView('dashboard') : null" style="cursor: pointer;">
          <div class="brand-icon" style="border-color: #a855f7;"><i data-lucide="shield" style="color: #a855f7;"></i></div>
          <div>
            <div class="brand-title">MEDI<span>RESQ</span> <span style="font-size: 0.85rem; color: #a855f7; font-weight: 700;">Admin HQ</span></div>
            <div style="font-size: 0.65rem; color: var(--text-muted); font-weight: 600; letter-spacing: 0.5px;">MASTER COMMAND & CONTROL</div>
          </div>
        </div>
      </div>

      <!-- Center: Admin Status Badge -->
      <div class="nav-center" style="display: flex; align-items: center; gap: 0.5rem;">
        <div class="badge" style="background: rgba(168, 85, 247, 0.15); border: 1px solid rgba(168, 85, 247, 0.35); color: #d8b4fe; display: flex; align-items: center; gap: 0.4rem; padding: 0.35rem 0.85rem; font-size: 0.75rem; font-weight: 700;">
          <span class="pulse-dot" style="background: #a855f7;"></span>
          <span>MASTER ROOT COMMAND ACTIVE</span>
        </div>
      </div>

      <!-- Right Actions: Theme Toggle + Admin Badge + Sync + Logout -->
      <div class="nav-actions">
        <!-- Theme Switcher (Light / Dark) -->
        <button 
          class="btn btn-icon btn-sm" 
          id="admin-theme-toggle-btn" 
          onclick="window.toggleTheme()" 
          title="Toggle Light / Dark Mode"
          style="border-radius: var(--radius-full);"
        >
          <i data-lucide="${document.body.classList.contains('light-theme') ? 'moon' : 'sun'}"></i>
        </button>

        <div class="role-badge admin" style="background: rgba(168, 85, 247, 0.2); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.4);">
          <span style="width: 6px; height: 6px; border-radius: 50%; background: currentColor;"></span>
          MASTER ADMIN
        </div>

        <div style="display: flex; align-items: center; gap: 0.5rem; margin-left: 0.25rem;">
          <span style="font-size: 0.85rem; font-weight: 600; color: var(--text-light);">${user.name || 'Praveen (Admin)'}</span>
        </div>

        <button class="btn btn-icon btn-sm" title="Push Cloud Sync to Firebase" onclick="window.triggerFirebaseSync()">
          <i data-lucide="cloud"></i>
        </button>

        <button class="btn btn-secondary btn-sm" onclick="window.appState ? window.appState.logout() : null" title="Logout">
          <i data-lucide="log-out"></i>
        </button>
      </div>
    </nav>
  `;

  if (window.lucide) window.lucide.createIcons();
};

// Global Theme Management System for Admin HQ
window.initTheme = function() {
  const saved = localStorage.getItem('medireq_theme') || 'light';
  if (saved === 'light') {
    document.body.classList.add('light-theme');
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.body.classList.remove('light-theme');
    document.documentElement.setAttribute('data-theme', 'dark');
  }
};

window.toggleTheme = function() {
  const isLight = document.body.classList.toggle('light-theme');
  const newTheme = isLight ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('medireq_theme', newTheme);
  if (window.renderNavbar) window.renderNavbar();
};

window.initTheme();

window.openSosModal = function() {
  const modal = document.getElementById('sos-modal');
  if (!modal) return;

  const user = window.appState ? window.appState.currentUser : null;
  const nameInput = document.getElementById('sos-patient-name');
  const phoneInput = document.getElementById('sos-patient-phone');
  const hospitalSelect = document.getElementById('sos-hospital-select');

  if (nameInput && user) nameInput.value = user.name || 'Alex Johnson';
  if (phoneInput && user) phoneInput.value = user.phone || '+91 98765 43210';

  if (hospitalSelect && window.appState) {
    hospitalSelect.innerHTML = (window.appState.hospitals || []).map(h => `
      <option value="${h.id}">${h.name} (${h.availableICUBeds || h.icuBedsAvailable || 6} ICU Beds, ${h.availableOxygenBeds || 15} O2 Beds)</option>
    `).join('');
  }

  modal.classList.add('show');
  modal.classList.add('active');
  if (window.lucide) window.lucide.createIcons();
};

window.closeSosModal = function() {
  const modal = document.getElementById('sos-modal');
  if (modal) {
    modal.classList.remove('show');
    modal.classList.remove('active');
  }
};

window.handleSosSubmit = async function(e) {
  e.preventDefault();
  const user = window.appState ? window.appState.currentUser : null;

  const patientName = document.getElementById('sos-patient-name') ? document.getElementById('sos-patient-name').value : 'Alex Johnson';
  const patientPhone = document.getElementById('sos-patient-phone') ? document.getElementById('sos-patient-phone').value : '+91 98765 43210';
  const severity = document.getElementById('sos-severity') ? document.getElementById('sos-severity').value : 'Critical (Red)';
  const pickupAddress = document.getElementById('sos-pickup-address') ? document.getElementById('sos-pickup-address').value : 'Sector 4 Metro Zone';
  const destinationHospitalId = document.getElementById('sos-hospital-select') ? document.getElementById('sos-hospital-select').value : '';
  const emergencyDescription = document.getElementById('sos-description') ? document.getElementById('sos-description').value : '';

  const res = await window.api.createEmergency({
    patientId: user ? user.id : 'user-patient-1',
    patientName,
    patientPhone,
    patientBloodGroup: user ? user.bloodGroup || 'O+' : 'O+',
    severity,
    pickupAddress,
    destinationHospitalId,
    emergencyDescription
  });

  window.closeSosModal();

  if (res.success) {
    const sos = res.emergency || res.data;
    alert(`🚨 EMERGENCY DISPATCHED!\nAmbulance ${(sos && sos.ambulancePlateNumber) || 'DL-01-EM-9921'} assigned.\nETA: ${(sos && sos.etaMinutes) || 4} minutes.`);
    if (window.appState) window.appState.setActiveView('ambulance-request');
    if (window.refreshAllData) window.refreshAllData();
  }
};

window.triggerFirebaseSync = async function() {
  const res = await window.api.pushToFirebase();
  if (res && res.success) {
    alert(res.message || '⚡ All datasets successfully synced to Firebase Realtime Cloud!');
  }
};

window.toggleSidebar = function() {
  if (window.appState) {
    window.appState.toggleSidebar();
  }
};
