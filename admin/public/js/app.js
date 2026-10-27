// Master Application Controller & Router (Pure Vanilla JavaScript)

async function refreshAllData() {
  try {
    const res = await window.api.syncAll();
    if (res && res.success && res.data) {
      window.appState.users = res.data.users || [];
      window.appState.hospitals = res.data.hospitals || [];
      window.appState.appointments = res.data.appointments || [];
      window.appState.emergencies = res.data.emergencies || [];
      window.appState.prescriptions = res.data.prescriptions || [];
      window.appState.labReports = res.data.labReports || [];
      window.appState.vitals = res.data.vitals || [];
      window.appState.medicalHistory = res.data.medicalHistory || [];
      window.appState.settings = res.data.settings || window.appState.settings;

      // Update broadcast banner
      const banner = document.getElementById('broadcast-banner');
      const text = document.getElementById('broadcast-text');
      if (banner && text && window.appState.settings.systemNotificationBroadcast) {
        text.innerText = window.appState.settings.systemNotificationBroadcast;
        banner.style.display = 'flex';
      }

      // Check if user is actively typing in a form input or modal
      const activeEl = document.activeElement;
      const isTyping = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT');
      if (!isTyping) {
        window.appState.notify();
      }
    }
  } catch (err) {
    console.warn('Sync warning:', err);
  }
}

window.refreshAllData = refreshAllData;

function renderApp() {
  const state = window.appState;
  const user = state.currentUser;

  // Render Top Navbar & Sidebar
  window.renderNavbar();
  window.renderSidebar();

  // If unauthenticated, show Auth Card
  if (!user) {
    window.renderAuth();
    return;
  }

  const role = user.role || 'patient';

  // Role-specific View Dispatcher
  if (role === 'patient') {
    window.renderPatient();
  } else if (role === 'doctor') {
    window.renderDoctor();
  } else if (role === 'driver') {
    window.renderDriver();
  } else if (role === 'admin') {
    window.renderAdmin();
  } else {
    window.renderPatient();
  }

  // Refresh Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Subscribe to reactive state updates
window.appState.subscribe(renderApp);

function initRealtimeFirebaseListeners() {
  if (typeof firebase !== 'undefined' && firebase.database) {
    try {
      const db = firebase.database();
      
      db.ref('appointments').on('value', (snap) => {
        const val = snap.val();
        if (val) {
          window.appState.appointments = Array.isArray(val) ? val.filter(Boolean) : Object.values(val);
          window.appState.notify();
        }
      });

      db.ref('emergencies').on('value', (snap) => {
        const val = snap.val();
        if (val) {
          window.appState.emergencies = Array.isArray(val) ? val.filter(Boolean) : Object.values(val);
          window.appState.notify();
        }
      });

      db.ref('hospitals').on('value', (snap) => {
        const val = snap.val();
        if (val) {
          window.appState.hospitals = Array.isArray(val) ? val.filter(Boolean) : Object.values(val);
          window.appState.notify();
        }
      });

      db.ref('prescriptions').on('value', (snap) => {
        const val = snap.val();
        if (val) {
          window.appState.prescriptions = Array.isArray(val) ? val.filter(Boolean) : Object.values(val);
          window.appState.notify();
        }
      });

      db.ref('users').on('value', (snap) => {
        const val = snap.val();
        if (val) {
          window.appState.users = Array.isArray(val) ? val.filter(Boolean) : Object.values(val);
          window.appState.notify();
        }
      });

      db.ref('settings').on('value', (snap) => {
        const val = snap.val();
        if (val) {
          window.appState.settings = { ...window.appState.settings, ...val };
          const banner = document.getElementById('broadcast-banner');
          const text = document.getElementById('broadcast-text');
          if (banner && text && window.appState.settings.systemNotificationBroadcast) {
            text.innerText = window.appState.settings.systemNotificationBroadcast;
            banner.style.display = 'flex';
          }
        }
      });

      console.log('⚡ [Admin Firebase Live Sync] Realtime Database WebSockets active.');
    } catch (e) {
      console.warn('Firebase RTDB listener notice:', e.message);
    }
  }
}

// App Startup Initialization
document.addEventListener('DOMContentLoaded', async () => {
  console.log('🚀 Initializing MEDIRESQ Admin HQ Cyber-Command Cloud application...');
  renderApp();
  await refreshAllData();
  initRealtimeFirebaseListeners();

  // Fast polling sync every 3 seconds for instant multi-client live updates
  setInterval(refreshAllData, 3000);
});
