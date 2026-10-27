// Master Application Controller & Router (Pure Vanilla JavaScript)

function isUserCurrentlyTyping() {
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

let lastHandledEmergencyId = null;

function initRealtimeFirebaseListeners() {
  if (typeof firebase !== 'undefined' && firebase.database) {
    try {
      const db = firebase.database();
      
      const safeNotify = () => {
        // If unauthenticated or user is actively typing, do not trigger full re-render
        if (!window.appState.currentUser || isUserCurrentlyTyping()) return;
        window.appState.notify();
      };

      // 1. Users & Profiles Node
      db.ref('users').on('value', (snap) => {
        const val = snap.val();
        if (val) {
          window.appState.users = Array.isArray(val) ? val.filter(Boolean) : Object.values(val);
          // Sync current logged in user details if updated
          if (window.appState.currentUser) {
            const updated = window.appState.users.find(u => u.id === window.appState.currentUser.id || u.email === window.appState.currentUser.email);
            if (updated) {
              Object.assign(window.appState.currentUser, updated);
            }
          }
          safeNotify();
        }
      });

      // 2. Appointments Node
      db.ref('appointments').on('value', (snap) => {
        const val = snap.val();
        if (val) {
          window.appState.appointments = Array.isArray(val) ? val.filter(Boolean) : Object.values(val);
          safeNotify();
        }
      });

      // 3. Emergencies & SOS Fleet Node
      db.ref('emergencies').on('value', (snap) => {
        const val = snap.val();
        if (val) {
          window.appState.emergencies = Array.isArray(val) ? val.filter(Boolean) : Object.values(val);
          
          // Auto-trigger Siren Modal for Drivers if a new emergency is broadcast
          if (window.appState.currentRole === 'driver' && window.emergencyModal) {
            const activeSos = window.appState.getActiveEmergencyForUser();
            if (activeSos && activeSos.id !== lastHandledEmergencyId && activeSos.status === 'pending') {
              lastHandledEmergencyId = activeSos.id;
              window.emergencyModal.show(activeSos);
            }
          }

          safeNotify();
        }
      });

      // 4. Hospitals & Trauma Bed Capacities Node
      db.ref('hospitals').on('value', (snap) => {
        const val = snap.val();
        if (val) {
          window.appState.hospitals = Array.isArray(val) ? val.filter(Boolean) : Object.values(val);
          safeNotify();
        }
      });

      // 5. Prescriptions (Rx) Node
      db.ref('prescriptions').on('value', (snap) => {
        const val = snap.val();
        if (val) {
          window.appState.prescriptions = Array.isArray(val) ? val.filter(Boolean) : Object.values(val);
          safeNotify();
        }
      });

      // 6. Diagnostic Lab Reports Node
      db.ref('labReports').on('value', (snap) => {
        const val = snap.val();
        if (val) {
          window.appState.labReports = Array.isArray(val) ? val.filter(Boolean) : Object.values(val);
          safeNotify();
        }
      });

      // 7. Patient Health Vitals Node
      db.ref('vitals').on('value', (snap) => {
        const val = snap.val();
        if (val) {
          window.appState.vitals = Array.isArray(val) ? val.filter(Boolean) : Object.values(val);
          safeNotify();
        }
      });

      // 8. System Broadcasts & Settings Node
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

      console.log('⚡ [Firebase Live Sync] All 8 Realtime Database WebSockets active.');
    } catch (e) {
      console.warn('Firebase RTDB listener notice:', e.message);
    }
  }
}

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

      // Sync active user if modified in DB
      if (window.appState.currentUser && window.appState.users.length > 0) {
        const liveUser = window.appState.users.find(u => u.id === window.appState.currentUser.id || u.email === window.appState.currentUser.email);
        if (liveUser) {
          Object.assign(window.appState.currentUser, liveUser);
        }
      }

      // Update broadcast banner
      const banner = document.getElementById('broadcast-banner');
      const text = document.getElementById('broadcast-text');
      if (banner && text && window.appState.settings.systemNotificationBroadcast) {
        text.innerText = window.appState.settings.systemNotificationBroadcast;
        banner.style.display = 'flex';
      }

      // Driver siren modal auto-trigger on new emergency
      if (window.appState.currentRole === 'driver' && window.emergencyModal) {
        const activeSos = window.appState.getActiveEmergencyForUser();
        if (activeSos && activeSos.id !== lastHandledEmergencyId && activeSos.status === 'pending') {
          lastHandledEmergencyId = activeSos.id;
          window.emergencyModal.show(activeSos);
        }
      }

      // Only notify if user is authenticated and not actively typing in an input
      if (window.appState.currentUser && !isUserCurrentlyTyping()) {
        window.appState.notify();
      }
    }
  } catch (err) {
    console.warn('Sync warning:', err);
  }
}

window.refreshAllData = refreshAllData;

// Simulated Real-Time GPS Telemetry Stream Ticker
function initTelemetryTicker() {
  setInterval(() => {
    if (!window.appState) return;
    
    // Slight fluctuations for realistic telemetry HUD
    const currentSpeed = 55 + Math.floor(Math.random() * 15);
    const heading = (window.appState.liveTelemetry.heading + 2) % 360;
    
    window.appState.liveTelemetry = {
      speed: currentSpeed,
      heading: heading,
      oxygenLevel: 98,
      defibrillatorArmed: true,
      lastUpdated: new Date().toLocaleTimeString()
    };

    // Update floating telemetry HUD element if rendered
    const hudSpeed = document.getElementById('telemetry-hud-speed');
    if (hudSpeed) hudSpeed.innerText = `${currentSpeed} km/h`;

    const hudTime = document.getElementById('telemetry-hud-time');
    if (hudTime) hudTime.innerText = window.appState.liveTelemetry.lastUpdated;
  }, 2000);
}

function renderApp() {
  const state = window.appState;
  const user = state.currentUser;

  // Render Top Navbar & Sidebar
  window.renderNavbar();
  window.renderSidebar();

  // If user explicitly opened Login / Register page
  if (state.authMode === 'login' || state.authMode === 'register') {
    window.renderAuth(false);
    return;
  }

  const role = (user && user.role) ? user.role : 'patient';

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

  // Refresh Lucide Icons safely
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Subscribe to reactive state updates
window.appState.subscribe(renderApp);

// App Startup Initialization
document.addEventListener('DOMContentLoaded', async () => {
  console.log('🚀 Initializing MEDIRESQ Pure HTML/CSS/JS Health Cloud application...');
  initRealtimeFirebaseListeners();
  initTelemetryTicker();
  renderApp();
  await refreshAllData();

  // Polling sync every 2.5 seconds for continuous real-time fleet & appointment updates
  setInterval(refreshAllData, 2500);
});

