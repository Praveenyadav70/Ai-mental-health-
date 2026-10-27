// Top Navigation Bar Component (Pure Vanilla JavaScript)

window.renderNavbar = function() {
  const container = document.getElementById('navbar-container') || document.querySelector('header');
  if (!container) return;

  const state = window.appState;
  const user = state ? state.currentUser : null;

  if (!user) {
    const existingUnauth = document.getElementById('navbar-unauth');
    if (existingUnauth) return;

    container.innerHTML = `
      <nav class="navbar" id="navbar-unauth">
        <div class="nav-brand" onclick="if (window.switchAuthTab) window.switchAuthTab('landing');" style="cursor: pointer;" title="Back to Medi Nova Center">
          <div class="brand-icon"><i data-lucide="cross"></i></div>
          <div class="brand-title">MEDI<span>RESQ</span></div>
        </div>
        <div class="nav-actions">
          <button type="button" class="btn btn-secondary btn-sm" onclick="if (window.switchAuthTab) window.switchAuthTab('login');">Sign In</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="if (window.switchAuthTab) window.switchAuthTab('register');">Register</button>
        </div>
      </nav>
    `;
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  const role = user.role || 'patient';
  const roleNameMap = {
    patient: 'Patient Portal',
    doctor: 'Doctor & Specialist Portal',
    driver: 'Ambulance Paramedic Portal'
  };

  const activeSos = state.getActiveEmergencyForUser ? state.getActiveEmergencyForUser() : null;

  container.innerHTML = `
    <nav class="navbar" id="main-navbar">
      <div style="display: flex; align-items: center; gap: 1rem;">
        <button class="btn btn-icon btn-sm" onclick="window.appState ? window.appState.toggleSidebar() : null" id="mobile-sidebar-toggle">
          <i data-lucide="menu"></i>
        </button>

        <div class="nav-brand" onclick="window.appState ? window.appState.setActiveView('dashboard') : null" style="cursor: pointer;">
          <div class="brand-icon"><i data-lucide="cross"></i></div>
          <div>
            <div class="brand-title">MEDI<span>RESQ</span></div>
            <div style="font-size: 0.65rem; color: var(--text-muted); font-weight: 600; letter-spacing: 0.5px;">${(roleNameMap[role] || 'EMERGENCY HEALTH CLOUD').toUpperCase()}</div>
          </div>
        </div>
      </div>

      <!-- Right Actions: Medi Nova + Theme Toggle + SOS + Sync + Logout -->
      <div class="nav-actions">
        <!-- Medi Nova Mental Health Button -->
        <button 
          class="btn btn-sm" 
          style="background: linear-gradient(135deg, #7C3AED 0%, #0284C7 100%); color: #FFFFFF; font-weight: 700; border: none; border-radius: var(--radius-full); padding: 0.35rem 0.8rem; display: flex; align-items: center; gap: 0.4rem; box-shadow: 0 2px 10px rgba(124, 58, 237, 0.35);" 
          onclick="window.mediNova ? window.mediNova.openModal() : null"
          title="Open Medi Nova AI Mental Health & Trauma Shield"
        >
          <i data-lucide="brain" style="width: 16px; height: 16px;"></i>
          <span>Medi Nova</span>
        </button>

        <!-- Theme Switcher (Light / Dark) -->
        <button 
          class="btn btn-icon btn-sm" 
          id="theme-toggle-btn" 
          onclick="window.toggleTheme()" 
          title="Toggle Light / Dark Mode"
          style="border-radius: var(--radius-full);"
        >
          <i data-lucide="${document.body.classList.contains('light-theme') ? 'moon' : 'sun'}"></i>
        </button>

        ${activeSos ? `
          <button class="btn btn-danger btn-sm" style="animation: pulse-glow 1s infinite;" onclick="window.appState.setActiveView('${role === 'driver' ? 'driver-current-trip' : 'ambulance-request'}')">
            <i data-lucide="siren"></i> LIVE SOS (${activeSos.etaMinutes || 3}m)
          </button>
        ` : (role === 'patient' ? `
          <button class="btn-sos" onclick="window.openSosModal()">
            <i data-lucide="siren"></i> SOS AMBULANCE
          </button>
        ` : '')}

        <button class="btn btn-icon btn-sm" title="Push Cloud Sync to Firebase" onclick="window.triggerFirebaseSync()">
          <i data-lucide="cloud"></i>
        </button>

        ${user && user.isGuest ? `
          <button 
            class="btn btn-secondary btn-sm" 
            onclick="window.switchAuthTab('login')" 
            style="font-weight: 700; display: inline-flex; align-items: center; gap: 0.35rem;"
          >
            <i data-lucide="log-in" style="width: 15px; height: 15px;"></i>
            <span>Sign In</span>
          </button>
          <button 
            class="btn btn-primary btn-sm" 
            onclick="window.switchAuthTab('register')" 
            style="font-weight: 700; display: inline-flex; align-items: center; gap: 0.35rem;"
          >
            <i data-lucide="user-plus" style="width: 15px; height: 15px;"></i>
            <span>Register</span>
          </button>
        ` : `
          <button 
            class="btn btn-secondary btn-sm" 
            onclick="window.appState ? window.appState.logout() : null" 
            title="Sign Out of Account"
            style="font-weight: 700; display: inline-flex; align-items: center; gap: 0.35rem; border-color: rgba(239, 68, 68, 0.5); color: #EF4444;"
          >
            <i data-lucide="log-out" style="width: 15px; height: 15px;"></i>
            <span>Logout</span>
          </button>
        `}
      </div>
    </nav>
  `;

  if (window.lucide) window.lucide.createIcons();
};

// Global Theme Management System
window.initTheme = function() {
  const saved = localStorage.getItem('medireq_theme') || 'light'; // Default to modern light theme requested by user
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
  if (window.mediNova && window.mediNova.chartInstance) {
    window.mediNova.initChart();
  }
};

// Initialize Theme on Script Load
window.initTheme();

window.openSosModal = function() {
  const modal = document.getElementById('sos-modal');
  if (!modal) return;

  const user = window.appState ? window.appState.currentUser : null;
  const nameInput = document.getElementById('sos-patient-name');
  const phoneInput = document.getElementById('sos-patient-phone');
  const addressInput = document.getElementById('sos-pickup-address');
  const hospitalSelect = document.getElementById('sos-hospital-select');

  if (nameInput && user) nameInput.value = user.name || 'Alex Johnson';
  if (phoneInput && user) phoneInput.value = user.phone || '+91 98765 43210';
  if (addressInput && user) addressInput.value = user.address || '742 Evergreen Terrace, Sector 4, Metro Trauma Zone';

  if (hospitalSelect && window.appState) {
    const hospitals = window.appState.hospitals || [];
    if (hospitals.length > 0) {
      hospitalSelect.innerHTML = hospitals.map(h => `
        <option value="${h.id}">${h.name} (${h.availableICUBeds || h.icuBedsAvailable || 6} ICU Beds, ${h.availableOxygenBeds || 15} O2 Beds)</option>
      `).join('');
    }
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

  const patientName = document.getElementById('sos-patient-name') ? document.getElementById('sos-patient-name').value : (user ? user.name : 'Alex Johnson');
  const patientPhone = document.getElementById('sos-patient-phone') ? document.getElementById('sos-patient-phone').value : (user ? user.phone : '+91 98765 43210');
  const severity = document.getElementById('sos-severity') ? document.getElementById('sos-severity').value : 'Critical (Red)';
  const pickupAddress = document.getElementById('sos-pickup-address') ? document.getElementById('sos-pickup-address').value : 'Sector 4 Metro Zone';
  const destinationHospitalId = document.getElementById('sos-hospital-select') ? document.getElementById('sos-hospital-select').value : '';
  const emergencyDescription = document.getElementById('sos-description') ? document.getElementById('sos-description').value : '';

  const res = await window.api.createEmergency({
    patientId: user ? user.id : 'user-patient-1',
    patientName,
    patientPhone,
    patientBloodGroup: user ? (user.bloodGroup || 'O+') : 'O+',
    severity,
    pickupAddress,
    destinationHospitalId,
    assignedHospitalId: destinationHospitalId,
    emergencyDescription,
    symptoms: emergencyDescription
  });

  window.closeSosModal();

  if (res.success) {
    const sos = res.emergency || res.data;
    alert(`🚨 EMERGENCY DISPATCHED!\nAmbulance ${(sos && sos.ambulancePlateNumber) || 'DL-01-EM-9921'} assigned.\nETA: ${(sos && sos.etaMinutes) || 4} minutes.`);
    if (window.appState) {
      if (sos) {
        window.appState.emergencies = [sos, ...(window.appState.emergencies || []).filter(e => e.id !== sos.id)];
      }
      window.appState.setActiveView('ambulance-request');
      window.appState.notify();
    }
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

