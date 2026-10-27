// Patient Portal Views (Pure Vanilla JavaScript)

let doctorSearchQuery = '';
let doctorSpecialtyFilter = 'all';
let appointmentFilter = 'all';

window.renderPatient = function() {
  const container = document.getElementById('main-content');
  if (!container) return;

  const state = window.appState;
  const user = state.currentUser;
  const view = state.activeView;

  switch (view) {
    case 'dashboard':
      renderPatientDashboard(container, state, user);
      break;
    case 'ambulance-request':
      renderPatientAmbulanceTracker(container, state, user);
      break;
    case 'search-doctors':
    case 'book-appointment':
      renderPatientBookDoctor(container, state, user);
      break;
    case 'appointment-history':
      renderPatientAppointments(container, state, user);
      break;
    case 'prescriptions':
      renderPatientPrescriptions(container, state, user);
      break;
    case 'lab-reports':
      renderPatientLabReports(container, state, user);
      break;
    case 'health-records':
    case 'medical-history':
      renderPatientHealthRecords(container, state, user);
      break;
    case 'profile':
      renderPatientProfile(container, state, user);
      break;
    case 'medi-nova-hub':
      renderPatientMediNova(container, state, user);
      break;
    default:
      renderPatientDashboard(container, state, user);
  }

  if (window.lucide) window.lucide.createIcons();
  if (window.initLiveTelemetryEngine) window.initLiveTelemetryEngine();
};

function renderPatientDashboard(container, state, user) {
  const activeSos = state.getActiveEmergencyForUser ? state.getActiveEmergencyForUser() : null;
  const appointments = state.getAppointmentsForUser ? state.getAppointmentsForUser() : [];
  const upcomingApt = appointments.find(a => a.status !== 'cancelled' && a.status !== 'completed') || appointments[0];
  const prescriptions = state.getPrescriptionsForUser ? state.getPrescriptionsForUser() : [];
  const recentRx = prescriptions[0];
  
  const userVitals = state.getVitalsForUser ? state.getVitalsForUser() : null;
  const currentDistress = (window.mediNova && window.mediNova.currentDistressScore !== undefined) 
    ? window.mediNova.currentDistressScore 
    : (userVitals && userVitals.distressScore !== undefined ? userVitals.distressScore : (state.currentDistressScore || 24));
  
  const currentRiskTier = (window.mediNova && window.mediNova.currentRiskTier) 
    ? window.mediNova.currentRiskTier 
    : (userVitals && userVitals.riskTier ? userVitals.riskTier : (state.currentRiskTier || 'LOW'));

  const vitalsSource = (userVitals && userVitals.source) 
    ? userVitals.source 
    : (state.lastVitalsSource || 'Dr. Aastha AI Trauma Consultation');

  const vitalsRecordedAt = (userVitals && userVitals.recordedAt) 
    ? new Date(userVitals.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    : (state.lastVitalsTime || 'Today, 04:30 PM');

  const heartRate = userVitals ? userVitals.heartRate : 72;
  const bloodPressure = userVitals ? userVitals.bloodPressure : '120/80';
  const glucose = userVitals ? userVitals.glucose : 94;
  const spO2 = userVitals ? userVitals.spO2 : 99;

  // Patient Registered Biometrics & Live BMI Computation
  const heightVal = (user && user.height) ? user.height : 172;
  const weightVal = (user && user.weight) ? user.weight : 68;
  const heightInM = heightVal / 100;
  const bmiVal = (weightVal / (heightInM * heightInM)).toFixed(1);
  let bmiCategory = 'Optimal Normal';
  let bmiColor = '#10B981';
  let bmiBg = 'rgba(16, 185, 129, 0.12)';
  if (bmiVal < 18.5) {
    bmiCategory = 'Underweight';
    bmiColor = '#F59E0B';
    bmiBg = 'rgba(245, 158, 11, 0.12)';
  } else if (bmiVal >= 25 && bmiVal < 30) {
    bmiCategory = 'Overweight';
    bmiColor = '#F59E0B';
    bmiBg = 'rgba(245, 158, 11, 0.12)';
  } else if (bmiVal >= 30) {
    bmiCategory = 'Obese Range';
    bmiColor = '#EF4444';
    bmiBg = 'rgba(239, 68, 68, 0.12)';
  }

  container.innerHTML = `
    <!-- Top Welcome Header -->
    <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px;">
          ${user.isGuest ? 'Welcome to <span class="text-cyan">MEDIRESQ Health Cloud</span>' : `Welcome back, <span class="text-cyan">${user.name || 'Alex Johnson'}</span>`}
        </h1>
        <p class="text-muted text-sm">
          ${user.isGuest ? 'Apex Level-1 Trauma, Emergency Telehealth & AI Clinical Radar • Guest Mode' : `
            Patient ID: <span style="font-family: monospace; color: var(--text-main); font-weight: 700;">${user.id || 'user-patient-1'}</span> | 
            Blood Group: <strong class="text-red">${user.bloodGroup || 'O+'}</strong> |
            Emergency Contact: <strong class="text-main">${user.emergencyContactPhone || '+91 98765 11223'}</strong>
          `}
        </p>
      </div>
      <div style="display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center;">
        <button class="btn btn-secondary btn-sm" onclick="window.openBookModal()">
          <i data-lucide="calendar-plus"></i> Book Specialist
        </button>
        <button class="btn-sos btn-sm" onclick="window.openSosModal()">
          <i data-lucide="siren"></i> Request Ambulance
        </button>
        ${user.isGuest ? `
          <button class="btn btn-primary btn-sm" onclick="window.switchAuthTab('login')" style="font-weight: 700;">
            <i data-lucide="log-in"></i> Sign In / Register
          </button>
        ` : `
          <button class="btn btn-secondary btn-sm" onclick="window.appState ? window.appState.logout() : null" style="color: #EF4444; border-color: rgba(239,68,68,0.45); font-weight: 700;">
            <i data-lucide="log-out"></i> Logout
          </button>
        `}
      </div>
    </div>

    <!-- Personal Biometrics & Patient EHR Health Card -->
    <div class="card mb-4" style="background: linear-gradient(135deg, rgba(8, 27, 34, 0.95) 0%, rgba(11, 35, 43, 0.9) 100%); border: 1px solid rgba(0, 229, 212, 0.35); box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
      <div class="flex-between mb-3" style="flex-wrap: wrap; gap: 0.75rem; border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 0.85rem;">
        <div style="display: flex; align-items: center; gap: 0.65rem;">
          <div style="width: 38px; height: 38px; border-radius: 10px; background: rgba(0, 229, 212, 0.15); display: flex; align-items: center; justify-content: center; border: 1px solid rgba(0,229,212,0.4);">
            <i data-lucide="user-check" class="text-cyan"></i>
          </div>
          <div>
            <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main); margin: 0;">Personal Health & Biometric Profile</h3>
            <p class="text-xs text-muted" style="margin: 0;">Verified Patient Telehealth Record • Registered Biometrics</p>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <span style="display: inline-flex; align-items: center; gap: 0.35rem; background: ${bmiBg}; color: ${bmiColor}; border: 1px solid ${bmiColor}55; padding: 0.35rem 0.85rem; border-radius: 9999px; font-weight: 800; font-size: 0.82rem;">
            ⚡ BMI: ${bmiVal} (${bmiCategory})
          </span>
          <button class="btn btn-xs btn-secondary" onclick="window.appState.setActiveView('profile')" style="border-color: rgba(0,229,212,0.3);">
            <i data-lucide="edit-3"></i> Edit Profile
          </button>
        </div>
      </div>

      <!-- Biometrics Grid -->
      <div class="grid-4" style="gap: 1rem;">
        <div style="background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.05); border-radius: 10px; padding: 0.85rem;">
          <div class="text-xs text-muted mb-1" style="display: flex; align-items: center; gap: 0.35rem;">
            <i data-lucide="ruler" style="width: 14px; height: 14px;" class="text-cyan"></i> Height
          </div>
          <div style="font-size: 1.3rem; font-weight: 800; color: var(--text-main);">
            ${heightVal} <span style="font-size: 0.82rem; color: var(--text-muted); font-weight: 600;">cm</span>
          </div>
        </div>

        <div style="background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.05); border-radius: 10px; padding: 0.85rem;">
          <div class="text-xs text-muted mb-1" style="display: flex; align-items: center; gap: 0.35rem;">
            <i data-lucide="weight" style="width: 14px; height: 14px;" class="text-cyan"></i> Weight
          </div>
          <div style="font-size: 1.3rem; font-weight: 800; color: var(--text-main);">
            ${weightVal} <span style="font-size: 0.82rem; color: var(--text-muted); font-weight: 600;">kg</span>
          </div>
        </div>

        <div style="background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.05); border-radius: 10px; padding: 0.85rem;">
          <div class="text-xs text-muted mb-1" style="display: flex; align-items: center; gap: 0.35rem;">
            <i data-lucide="droplet" style="width: 14px; height: 14px;" class="text-red"></i> Blood Group
          </div>
          <div style="font-size: 1.3rem; font-weight: 800; color: #FF4D4D;">
            ${user.bloodGroup || 'O+'}
          </div>
        </div>

        <div style="background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.05); border-radius: 10px; padding: 0.85rem;">
          <div class="text-xs text-muted mb-1" style="display: flex; align-items: center; gap: 0.35rem;">
            <i data-lucide="user" style="width: 14px; height: 14px;" class="text-cyan"></i> Age & Gender
          </div>
          <div style="font-size: 1.15rem; font-weight: 800; color: var(--text-main);">
            ${user.age || 28} Yrs • ${user.gender || 'Male'}
          </div>
        </div>
      </div>

      <div style="margin-top: 0.85rem; padding-top: 0.75rem; border-top: 1px solid rgba(255,255,255,0.05); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; font-size: 0.82rem;">
        <span class="text-muted">
          🚨 Emergency Contact: <strong class="text-main">${user.emergencyContactName ? user.emergencyContactName + ' (' + (user.emergencyContactPhone || 'Not set') + ')' : (user.emergencyContactPhone || '+91 98765 11223')}</strong>
        </span>
        <span class="text-muted">
          Medical History / Conditions: <strong class="text-main">${user.chronicConditions || user.allergies || 'None reported'}</strong>
        </span>
      </div>
    </div>

    <!-- Active Emergency Banner (If active) -->
    ${activeSos ? `
      <div class="card mb-4" style="background: rgba(255, 46, 68, 0.12); border: 2px solid var(--emergency); box-shadow: var(--shadow-emergency); animation: pulse-glow 2s infinite;">
        <div class="flex-between" style="flex-wrap: wrap; gap: 1rem;">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <div style="width: 48px; height: 48px; border-radius: 50%; background: var(--emergency); display: flex; align-items: center; justify-content: center; animation: pulse-glow 1s infinite;">
              <i data-lucide="siren" style="color: #fff; width: 24px; height: 24px;"></i>
            </div>
            <div>
              <div style="font-weight: 800; font-size: 1.15rem; color: var(--emergency); letter-spacing: 0.5px;">
                🚨 ACTIVE AMBULANCE DISPATCH - STATUS: ${activeSos.status.replace(/_/g, ' ').toUpperCase()} (ETA: ${activeSos.etaMinutes || 3} MINS)
              </div>
              <div class="text-sm" style="color: #FFA19B;">
                Paramedic Captain: <strong>${activeSos.assignedDriverName || 'Capt. David Miller'}</strong> (${activeSos.ambulancePlateNumber || 'DL-01-EM-9921'}) en route to ${activeSos.pickupAddress}.
              </div>
            </div>
          </div>
          <button class="btn btn-danger btn-sm" onclick="window.appState.setActiveView('ambulance-request')">
            <i data-lucide="navigation"></i> Open Live Radar Map
          </button>
        </div>
      </div>
    ` : ''}

    <!-- Live Health Vitals Telemetry Header & Grid -->
    <div style="margin-bottom: 0.75rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
      <div style="font-size: 0.8rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.4rem;">
        <span style="width: 8px; height: 8px; border-radius: 50%; background: #10B981; display: inline-block; animation: pulse-glow 2s infinite;"></span>
        <span>Telemetry Stream: <strong class="vitals-stream-source">${vitalsSource}</strong> • Last measured at <strong class="vitals-recorded-time">${vitalsRecordedAt}</strong></span>
      </div>
      <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;">
        <button id="ble-smartwatch-btn" class="btn btn-sm" onclick="event.stopPropagation(); window.connectBluetoothHeartRate();" style="background: linear-gradient(135deg, #4F46E5 0%, #06B6D4 100%); color: #fff; border: none; font-size: 0.78rem; font-weight: 700; padding: 0.35rem 0.8rem; border-radius: 8px; display: inline-flex; align-items: center; gap: 0.35rem; box-shadow: 0 4px 12px rgba(79, 70, 229, 0.25); cursor: pointer; transition: all 0.2s ease;">
          <i data-lucide="watch" style="width: 14px; height: 14px;"></i>
          <span id="ble-btn-text">⌚ Connect Smartwatch (BLE)</span>
        </button>
        <div style="font-size: 0.75rem; color: var(--primary); cursor: pointer; padding: 0.35rem 0.5rem;" onclick="window.openVitalsModal()">
          <i data-lucide="refresh-cw" style="width: 12px; height: 12px; display: inline-block;"></i> Update Vitals
        </div>
      </div>
    </div>

    <div class="vitals-hero-grid">
      <!-- 1. Resting Heart Rate (Live Heartbeat & ECG Wave) -->
      <div class="vitals-hero-card" style="cursor: pointer; position: relative;" onclick="window.connectBluetoothHeartRate()" title="Click to Connect Smartwatch / Bluetooth Heart Rate Device (BLE)">
        <div class="vitals-hero-icon heart heart-beating">
          <i data-lucide="heart" style="width: 24px; height: 24px;"></i>
        </div>
        <div style="flex: 1;">
          <div style="display: flex; align-items: baseline; justify-content: space-between;">
            <div class="vitals-hero-val" id="dashboard-hero-heart-rate">${heartRate} <span class="vitals-hero-unit">BPM</span></div>
            <!-- Live ECG Pulse Waveform -->
            <svg width="55" height="20" viewBox="0 0 60 22" style="opacity: 0.9; margin-left: 0.4rem; flex-shrink: 0;">
              <path d="M0,11 L14,11 L17,3 L21,19 L24,7 L27,14 L30,11 L60,11" fill="none" stroke="#F43F5E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="stroke-dasharray: 80; stroke-dashoffset: 0; animation: dash-ecg 1.4s linear infinite;"/>
            </svg>
          </div>
          <div class="vitals-hero-lbl" style="display: flex; align-items: center; justify-content: space-between;">
            <span>RESTING HEART RATE</span>
            <span id="ble-hero-badge" style="font-size: 0.62rem; padding: 1px 5px; border-radius: 4px; background: rgba(16, 185, 129, 0.15); color: #10B981; font-weight: 800; letter-spacing: 0.3px;">🟢 LIVE</span>
          </div>
        </div>
      </div>

      <!-- 2. Blood Pressure -->
      <div class="vitals-hero-card" style="cursor: pointer;" onclick="window.openVitalsModal()" title="Click to inspect or update Blood Pressure">
        <div class="vitals-hero-icon bp">
          <i data-lucide="activity" style="width: 24px; height: 24px;"></i>
        </div>
        <div>
          <div class="vitals-hero-val" id="dashboard-hero-blood-pressure">${bloodPressure} <span class="vitals-hero-unit">mmHg</span></div>
          <div class="vitals-hero-lbl">BLOOD PRESSURE</div>
        </div>
      </div>

      <!-- 3. Fasting Blood Sugar -->
      <div class="vitals-hero-card" style="cursor: pointer;" onclick="window.openVitalsModal()" title="Click to inspect or update Blood Glucose">
        <div class="vitals-hero-icon sugar">
          <i data-lucide="droplet" style="width: 24px; height: 24px;"></i>
        </div>
        <div>
          <div class="vitals-hero-val" id="dashboard-hero-glucose">${glucose} <span class="vitals-hero-unit">mg/dL</span></div>
          <div class="vitals-hero-lbl">FASTING BLOOD SUGAR</div>
        </div>
      </div>

      <!-- 4. Oxygen Saturation -->
      <div class="vitals-hero-card" style="cursor: pointer;" onclick="window.openVitalsModal()" title="Click to inspect or update Oxygen Saturation">
        <div class="vitals-hero-icon spo2">
          <i data-lucide="wind" style="width: 24px; height: 24px;"></i>
        </div>
        <div>
          <div class="vitals-hero-val" id="dashboard-hero-spo2">${spO2}% <span class="vitals-hero-unit">SpO2</span></div>
          <div class="vitals-hero-lbl">OXYGEN SATURATION</div>
        </div>
      </div>
    </div>

    <!-- 4 Clean Action Tiles (One-Tap Navigation) -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
      
      <!-- Action 1: SOS Ambulance -->
      <div class="neo-card" style="cursor: pointer; display: flex; align-items: center; gap: 1rem; padding: 1.25rem !important; border: 1.5px solid rgba(255, 77, 109, 0.25) !important; transition: var(--transition);" onclick="window.openSosModal()" onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='none'">
        <div style="width: 48px; height: 48px; border-radius: 16px; background: linear-gradient(135deg, #FF4D6D 0%, #E01E37 100%); display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 20px rgba(255, 77, 109, 0.35); flex-shrink: 0;">
          <i data-lucide="siren" style="color: #fff; width: 24px; height: 24px;"></i>
        </div>
        <div>
          <div style="font-weight: 800; font-size: 1.05rem; color: #0F172A;">Emergency SOS</div>
          <div style="font-size: 0.78rem; color: #64748B;">Instant Ambulance Dispatch</div>
        </div>
      </div>

      <!-- Action 2: Dr. Aastha AI Mind Care -->
      <div class="neo-card" style="cursor: pointer; display: flex; align-items: center; gap: 1rem; padding: 1.25rem !important; border: 1.5px solid rgba(99, 102, 241, 0.25) !important; transition: var(--transition);" onclick="window.mediNova ? window.mediNova.openModal() : null" onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='none'">
        <div style="width: 48px; height: 48px; border-radius: 16px; background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%); display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 20px rgba(99, 102, 241, 0.35); flex-shrink: 0;">
          <i data-lucide="brain" style="color: #fff; width: 24px; height: 24px;"></i>
        </div>
        <div>
          <div style="font-weight: 800; font-size: 1.05rem; color: #0F172A;">Dr. Aastha AI</div>
          <div style="font-size: 0.78rem; color: #64748B;">Talk or Voice Mail (हिन्दी/Eng)</div>
        </div>
      </div>

      <!-- Action 3: Book Specialist -->
      <div class="neo-card" style="cursor: pointer; display: flex; align-items: center; gap: 1rem; padding: 1.25rem !important; border: 1.5px solid rgba(14, 165, 233, 0.25) !important; transition: var(--transition);" onclick="window.openBookModal()" onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='none'">
        <div style="width: 48px; height: 48px; border-radius: 16px; background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%); display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 20px rgba(14, 165, 233, 0.35); flex-shrink: 0;">
          <i data-lucide="calendar" style="color: #fff; width: 24px; height: 24px;"></i>
        </div>
        <div>
          <div style="font-weight: 800; font-size: 1.05rem; color: #0F172A;">Book Specialist</div>
          <div style="font-size: 0.78rem; color: #64748B;">Video or In-Clinic Visits</div>
        </div>
      </div>

      <!-- Action 4: Prescriptions & Rx -->
      <div class="neo-card" style="cursor: pointer; display: flex; align-items: center; gap: 1rem; padding: 1.25rem !important; border: 1.5px solid rgba(16, 185, 129, 0.25) !important; transition: var(--transition);" onclick="window.appState.setActiveView('prescriptions')" onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='none'">
        <div style="width: 48px; height: 48px; border-radius: 16px; background: linear-gradient(135deg, #10B981 0%, #059669 100%); display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 20px rgba(16, 185, 129, 0.35); flex-shrink: 0;">
          <i data-lucide="file-text" style="color: #fff; width: 24px; height: 24px;"></i>
        </div>
        <div>
          <div style="font-weight: 800; font-size: 1.05rem; color: #0F172A;">Digital Rx</div>
          <div style="font-size: 0.78rem; color: #64748B;">Prescriptions & Lab Reports</div>
        </div>
      </div>

    </div>

    <!-- 2-Column Main Workspace -->
    <div style="display: grid; grid-template-columns: 1.2fr 1fr; gap: 1.25rem;">
      
      <!-- Left Column: Consultations & Active Prescriptions -->
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">
        
        <!-- Upcoming Appointment Card -->
        <div class="neo-card">
          <div class="neo-card-header">
            <div class="neo-card-title" style="display: flex; align-items: center; gap: 0.5rem; color: #0EA5E9;">
              <i data-lucide="calendar" style="width: 20px; height: 20px;"></i>
              <span>Next Consultation Visit</span>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('appointment-history')">
              All Visits (${appointments.length})
            </button>
          </div>

          ${upcomingApt ? `
            <div style="background: #F8FAFC; padding: 1.25rem; border-radius: 18px; border: 1px solid rgba(226, 232, 240, 0.9);">
              <div class="flex-between mb-2">
                <span class="badge badge-info" style="font-size: 0.75rem;">${upcomingApt.type || 'Video Telehealth'}</span>
                <span class="text-xs text-muted font-bold">${upcomingApt.date} • ${upcomingApt.timeSlot || upcomingApt.time || '10:00 AM'}</span>
              </div>
              <div style="font-weight: 800; font-size: 1.2rem; color: #0F172A; margin-bottom: 0.25rem;">
                ${upcomingApt.doctorName}
              </div>
              <div class="text-xs font-bold mb-2" style="color: #0EA5E9;">${upcomingApt.doctorSpecialization || 'Specialist Physician'} • Apex Trauma Center</div>
              <div class="text-xs text-muted mb-4" style="line-height: 1.4;">Reason: ${upcomingApt.reason || upcomingApt.symptoms || 'General clinical consultation & health checkup'}</div>
              <div style="display: flex; gap: 0.75rem;">
                <button class="btn btn-primary btn-sm w-full" onclick="window.videoModal.show('${upcomingApt.doctorName}', '${upcomingApt.doctorSpecialization || 'Specialist'}', '${user.name}')">
                  <i data-lucide="video"></i> Join Video Consultation
                </button>
              </div>
            </div>
          ` : `
            <div class="text-muted text-sm" style="text-align: center; padding: 2rem; background: #F8FAFC; border-radius: 18px;">
              <i data-lucide="calendar-check" style="width: 36px; height: 36px; margin: 0 auto 0.75rem; color: #94A3B8;"></i>
              <div style="font-weight: 600; color: #475569;">No upcoming consultations scheduled</div>
              <button class="btn btn-primary btn-sm mt-3" onclick="window.openBookModal()">
                <i data-lucide="calendar-plus"></i> Book a Doctor Specialist
              </button>
            </div>
          `}
        </div>

        <!-- Active Prescriptions Card -->
        <div class="neo-card">
          <div class="neo-card-header">
            <div class="neo-card-title" style="display: flex; align-items: center; gap: 0.5rem; color: #10B981;">
              <i data-lucide="file-text" style="width: 20px; height: 20px;"></i>
              <span>Active Prescription (Rx)</span>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('prescriptions')">
              Full Record (${prescriptions.length})
            </button>
          </div>

          ${recentRx ? `
            <div style="background: #F8FAFC; padding: 1.25rem; border-radius: 18px; border: 1px solid rgba(226, 232, 240, 0.9);">
              <div class="flex-between mb-2">
                <span class="badge badge-success" style="font-size: 0.75rem;">Rx #${recentRx.id}</span>
                <span class="text-xs text-muted font-bold">${recentRx.date || 'Recent'}</span>
              </div>
              <div class="text-sm font-bold text-main mb-1">Diagnosis: ${recentRx.diagnosis}</div>
              <div class="text-xs text-muted mb-3">Prescribed by <strong>${recentRx.doctorName}</strong></div>
              <div style="display: flex; flex-direction: column; gap: 0.4rem; margin-bottom: 1rem;">
                ${(recentRx.medicines || []).map(m => `
                  <div style="background: #FFFFFF; padding: 0.6rem 0.85rem; border-radius: 12px; font-size: 0.82rem; display: flex; justify-content: space-between; border: 1px solid rgba(226, 232, 240, 0.8);">
                    <span style="font-weight: 700; color: #0F172A;">💊 ${m.name}</span>
                    <span style="color: #6366F1; font-weight: 600;">${m.dosage || '1 Tab'} (${m.frequency || m.duration || 'Daily'})</span>
                  </div>
                `).join('')}
              </div>
              <button class="btn btn-secondary btn-sm w-full" onclick="window.openPrescriptionViewModal('${recentRx.id}')">
                <i data-lucide="printer"></i> View & Print Prescription
              </button>
            </div>
          ` : `
            <div class="text-muted text-sm" style="text-align: center; padding: 2rem; background: #F8FAFC; border-radius: 18px;">
              <i data-lucide="file-check-2" style="width: 36px; height: 36px; margin: 0 auto 0.75rem; color: #94A3B8;"></i>
              <div style="font-weight: 600; color: #475569;">No active digital prescriptions</div>
            </div>
          `}
        </div>

      </div>

      <!-- Right Column: Dr. Aastha AI Mind Care + Emergency & Safety -->
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">
        
        <!-- Dr. Aastha AI Health & Mind Shield -->
        <div class="neo-card" style="background: linear-gradient(135deg, rgba(99, 102, 241, 0.04) 0%, rgba(14, 165, 233, 0.04) 100%) !important; border: 1.5px solid rgba(99, 102, 241, 0.2) !important;">
          <div class="neo-card-header">
            <div class="neo-card-title" style="display: flex; align-items: center; gap: 0.5rem; color: #6366F1;">
              <i data-lucide="brain" style="width: 20px; height: 20px;"></i>
              <span>Dr. Aastha AI Psychiatrist</span>
            </div>
            <span class="badge ${currentRiskTier === 'HIGH' ? 'badge-danger' : (currentRiskTier === 'MODERATE' ? 'badge-warning' : 'badge-success')}" style="font-size: 0.7rem; font-weight: 800;">
              ${currentDistress}/100 • ${currentRiskTier} RISK
            </span>
          </div>

          <p class="text-xs text-muted mb-3" style="line-height: 1.5;">
            Personalized empathetic mental health AI counselor. Talk via voice or drop a voice mail anytime in <strong>Hindi</strong> or <strong>English</strong>.
          </p>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; margin-bottom: 1rem;">
            <button class="btn btn-primary btn-sm" style="background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%); border: none; font-weight: 700;" onclick="window.mediNova ? window.mediNova.openModal() : null">
              <i data-lucide="mic"></i> Talk (बोलें)
            </button>
            <button class="btn btn-secondary btn-sm" onclick="window.mediNova ? (window.mediNova.openModal(), window.mediNova.switchTab('voicemail')) : null" style="color: #6366F1; font-weight: 700;">
              <i data-lucide="mail"></i> AI Voice Mail
            </button>
          </div>

          <div style="display: flex; gap: 0.5rem; margin-bottom: 0.5rem;">
            <button class="btn btn-secondary btn-sm w-full" style="font-size: 0.75rem;" onclick="window.mediNova ? (window.mediNova.openModal(), window.mediNova.switchTab('breathing')) : null">
              <i data-lucide="wind"></i> 4-7-8 Breathing Calm
            </button>
            <button class="btn btn-secondary btn-sm w-full" style="font-size: 0.75rem;" onclick="window.mediNova ? (window.mediNova.openModal(), window.mediNova.switchTab('map')) : null">
              <i data-lucide="map-pin"></i> Safe Havens
            </button>
          </div>

          <button class="btn btn-secondary btn-sm w-full" style="font-size: 0.75rem; border-color: rgba(99, 102, 241, 0.35); color: #6366F1; font-weight: 700; background: #FFFFFF;" onclick="window.mediNova ? (window.mediNova.openModal(), window.mediNova.switchTab('consult-history')) : null">
            <i data-lucide="history"></i> View My AI Records (1-Day / 1-Week / 1-Month)
          </button>
        </div>

        <!-- Emergency Hotlines & Nearest Hospital -->
        <div class="neo-card">
          <div class="neo-card-header">
            <div class="neo-card-title" style="display: flex; align-items: center; gap: 0.5rem; color: #FF4D6D;">
              <i data-lucide="shield-alert" style="width: 20px; height: 20px;"></i>
              <span>24/7 Emergency & Safety</span>
            </div>
            <span class="badge badge-success" style="font-size: 0.65rem;">Active 24/7</span>
          </div>

          <div style="background: #F8FAFC; padding: 1rem; border-radius: 16px; margin-bottom: 0.75rem; border: 1px solid rgba(226, 232, 240, 0.8);">
            <div class="flex-between">
              <div>
                <div style="font-weight: 800; font-size: 0.95rem; color: #0F172A;">🏥 Apex Trauma Center</div>
                <div class="text-xs text-muted">Nearest Verified Emergency Hospital</div>
              </div>
              <div style="text-align: right;">
                <div style="font-weight: 800; color: #10B981; font-size: 0.85rem;">4 Mins ETA</div>
                <div class="text-xs text-muted">1.8 km away</div>
              </div>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem;">
            <div style="background: #FFF1F2; border: 1px solid rgba(255, 77, 109, 0.2); padding: 0.75rem; border-radius: 14px; text-align: center;">
              <div style="font-size: 0.72rem; color: #9F1239; font-weight: 700;">AMBULANCE</div>
              <div style="font-size: 1.25rem; font-weight: 800; color: #E11D48;">108</div>
            </div>
            <div style="background: #EFF6FF; border: 1px solid rgba(14, 165, 233, 0.2); padding: 0.75rem; border-radius: 14px; text-align: center;">
              <div style="font-size: 0.72rem; color: #0369A1; font-weight: 700;">NATIONAL HELPLINE</div>
              <div style="font-size: 1.25rem; font-weight: 800; color: #0284C7;">112</div>
            </div>
          </div>
        </div>

      </div>

    </div>
  `;
}

function renderPatientAmbulanceTracker(container, state, user) {
  const sos = state.getActiveEmergencyForUser ? state.getActiveEmergencyForUser() : null;
  const historyEmergencies = (state.emergencies || []).filter(e => e.patientId === user.id || e.patientName === user.name);

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="siren" class="text-red"></i> Live Ambulance Telemetry & GPS Radar
        </h1>
        <p class="text-muted text-sm">Advanced Cardiac Life Support (ACLS) real-time emergency dispatch tracking</p>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <button class="btn-sos btn-sm" onclick="window.openSosModal()">
          <i data-lucide="siren"></i> Trigger New SOS
        </button>
        <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">
          Back to Dashboard
        </button>
      </div>
    </div>

    ${sos ? `
      <!-- GPS Radar Visual Box -->
      <div class="live-map-box mb-4">
        <div class="map-grid-overlay"></div>
        <div class="radar-sweep"></div>

        <div class="flex-between" style="position: relative; z-index: 5;">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <div style="width: 14px; height: 14px; border-radius: 50%; background: var(--emergency); animation: pulse-glow 1s infinite;"></div>
            <span style="font-weight: 800; font-size: 1.05rem; color: var(--emergency); text-transform: uppercase;">
              ${sos.status.replace(/_/g, ' ')}
            </span>
          </div>
          <div style="background: rgba(10,31,37,0.9); padding: 0.4rem 1rem; border-radius: var(--radius-full); border: 1px solid var(--border-color); font-size: 0.85rem; font-weight: 700; color: var(--warning);">
            ⏱️ Estimated Arrival: ${sos.etaMinutes || 3} Minutes
          </div>
        </div>

        <!-- Simulation Graphic Center -->
        <div style="position: relative; z-index: 5; text-align: center; margin: 2rem 0;">
          <div style="display: inline-flex; align-items: center; gap: 2rem; background: rgba(8, 27, 34, 0.95); padding: 1.25rem 2.5rem; border-radius: var(--radius-xl); border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
            <div style="text-align: center;">
              <div style="font-size: 1.75rem;">📍</div>
              <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700;">Pickup Point</div>
              <div style="font-size: 0.9rem; font-weight: 700; color: var(--text-main);">${sos.pickupAddress}</div>
            </div>
            <div style="color: var(--primary); font-size: 1.5rem; animation: pulse-glow 1s infinite;">➔➔➔</div>
            <div style="text-align: center;">
              <div style="font-size: 1.75rem;">🚑</div>
              <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700;">ACLS Fleet Unit</div>
              <div style="font-size: 0.9rem; font-weight: 700; color: var(--primary);">${sos.ambulancePlateNumber || 'DL-01-EM-9921'}</div>
            </div>
            <div style="color: var(--primary); font-size: 1.5rem;">➔➔➔</div>
            <div style="text-align: center;">
              <div style="font-size: 1.75rem;">🏥</div>
              <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700;">Trauma Center</div>
              <div style="font-size: 0.9rem; font-weight: 700; color: var(--success);">${sos.destinationHospitalName || sos.assignedHospitalName || 'Apex Trauma Center'}</div>
            </div>
          </div>
        </div>

        <!-- Stepper Lifecycle -->
        <div class="route-step-tracker" style="position: relative; z-index: 5;">
          <div class="step-node completed">
            <div class="step-circle">✓</div>
            <div class="step-label">1. SOS Dispatched</div>
          </div>
          <div class="step-node ${sos.status === 'en_route_to_patient' ? 'active' : (sos.status === 'patient_picked_up' || sos.status === 'arrived_hospital' || sos.status === 'completed' ? 'completed' : '')}">
            <div class="step-circle">2</div>
            <div class="step-label">2. En Route to Patient</div>
          </div>
          <div class="step-node ${sos.status === 'patient_picked_up' ? 'active' : (sos.status === 'arrived_hospital' || sos.status === 'completed' ? 'completed' : '')}">
            <div class="step-circle">3</div>
            <div class="step-label">3. Patient Picked Up</div>
          </div>
          <div class="step-node ${sos.status === 'arrived_hospital' ? 'active' : (sos.status === 'completed' ? 'completed' : '')}">
            <div class="step-circle">4</div>
            <div class="step-label">4. Arrived at ER</div>
          </div>
        </div>
      </div>

      <!-- Detail Card -->
      <div class="card mb-4">
        <div class="card-header">
          <div class="card-title text-cyan"><i data-lucide="info"></i> Emergency Incident Details</div>
          <span class="badge badge-danger">${sos.severity}</span>
        </div>
        <div class="grid-2">
          <div>
            <div class="text-xs text-muted">Assigned Paramedic Captain</div>
            <div class="text-sm font-bold text-main mb-2">${sos.assignedDriverName || 'Capt. David Miller'} (${sos.assignedDriverPhone || '+91 98765 44556'})</div>

            <div class="text-xs text-muted">Ambulance Vehicle</div>
            <div class="text-sm font-bold text-main mb-2">${sos.ambulanceType || 'ACLS Unit'} - Plate #${sos.ambulancePlateNumber || 'DL-01-EM-9921'}</div>
          </div>
          <div>
            <div class="text-xs text-muted">Destination Trauma Hospital</div>
            <div class="text-sm font-bold text-cyan mb-2">${sos.destinationHospitalName || sos.assignedHospitalName || 'Apex Trauma Center'}</div>

            <div class="text-xs text-muted">Paramedic Telemetry Triage Notes</div>
            <div class="text-sm text-muted">${sos.triageNotes || 'AIS-140 GPS beacon telemetry and siren radar are operational.'}</div>
          </div>
        </div>
      </div>
    ` : `
      <div class="card text-center mb-4" style="padding: 3rem;">
        <i data-lucide="check-circle" class="text-green" style="width: 48px; height: 48px; margin: 0 auto 1rem;"></i>
        <div style="font-size: 1.25rem; font-weight: 700;">No Active Emergency Dispatch</div>
        <p class="text-muted text-sm mt-2 mb-4">You have no active emergency ambulance requests at this moment.</p>
        <button class="btn-sos" onclick="window.openSosModal()">
          <i data-lucide="siren"></i> Trigger New SOS Ambulance
        </button>
      </div>
    `}

    <!-- Incident History Log -->
    <div class="card">
      <div class="card-header">
        <div class="card-title text-muted"><i data-lucide="history"></i> Emergency Dispatch History</div>
      </div>
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Incident ID</th>
              <th>Date & Time</th>
              <th>Severity</th>
              <th>Destination Hospital</th>
              <th>Paramedic</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${historyEmergencies.length > 0 ? historyEmergencies.map(e => `
              <tr>
                <td style="font-family: monospace; color: var(--primary);">#${e.id}</td>
                <td>${new Date(e.createdAt || Date.now()).toLocaleDateString()}</td>
                <td><span class="badge ${e.severity.includes('Critical') ? 'badge-danger' : 'badge-warning'}">${e.severity}</span></td>
                <td class="text-xs font-bold text-cyan">${e.destinationHospitalName || e.assignedHospitalName || 'Trauma Center'}</td>
                <td class="text-xs text-muted">${e.assignedDriverName || 'ACLS Unit'}</td>
                <td><span class="badge ${e.status === 'completed' ? 'badge-success' : 'badge-warning'}">${e.status}</span></td>
              </tr>
            `).join('') : `
              <tr>
                <td colspan="6" class="text-center text-muted" style="padding: 1.5rem;">No historical emergency records found.</td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderPatientBookDoctor(container, state, user) {
  const allDoctors = (state.users || []).filter(u => u.role === 'doctor');
  
  // Filter by specialty & search query
  const filteredDoctors = allDoctors.filter(doc => {
    const matchesQuery = !doctorSearchQuery || 
      doc.name.toLowerCase().includes(doctorSearchQuery.toLowerCase()) ||
      (doc.specialization && doc.specialization.toLowerCase().includes(doctorSearchQuery.toLowerCase())) ||
      (doc.hospitalAffiliation && doc.hospitalAffiliation.toLowerCase().includes(doctorSearchQuery.toLowerCase()));

    const matchesSpecialty = doctorSpecialtyFilter === 'all' || 
      (doc.specialization && doc.specialization.toLowerCase().includes(doctorSpecialtyFilter.toLowerCase()));

    return matchesQuery && matchesSpecialty;
  });

  const specialties = ['all', 'Cardiology', 'Neurology', 'Pediatrics', 'General Medicine'];

  container.innerHTML = `
    <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="stethoscope" class="text-cyan"></i> Find Specialist & Book Consultation
        </h1>
        <p class="text-muted text-sm">Real-time Directory of Verified Doctors, Cardiologists, Neurologists & Surgeons</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('appointment-history')">
        My Appointments
      </button>
    </div>

    <!-- Search & Filter Bar -->
    <div class="card mb-4" style="padding: 1rem 1.25rem;">
      <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: center;">
        <div style="flex: 1; min-width: 250px; position: relative;">
          <input 
            type="text" 
            class="form-control" 
            placeholder="Search doctors by name, specialty or hospital..." 
            value="${doctorSearchQuery}"
            oninput="doctorSearchQuery = this.value; window.renderPatient();"
          />
        </div>
        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
          ${specialties.map(sp => `
            <button 
              class="btn btn-sm" 
              style="${doctorSpecialtyFilter === sp.toLowerCase() ? 'background: var(--primary); color: #040E13; font-weight: 700;' : 'background: var(--bg-surface); color: var(--text-muted); border: 1px solid var(--border-color);'}"
              onclick="doctorSpecialtyFilter = '${sp.toLowerCase()}'; window.renderPatient();"
            >
              ${sp === 'all' ? 'All Specialties' : sp}
            </button>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- Doctors Cards Grid -->
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.25rem;">
      ${filteredDoctors.length > 0 ? filteredDoctors.map(doc => `
        <div class="card" style="display: flex; flex-direction: column; justify-content: space-between; border: 1px solid var(--border-color);">
          <div>
            <div style="display: flex; gap: 1rem; align-items: flex-start; margin-bottom: 1rem;">
              <img src="${doc.avatar || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150'}" style="width: 64px; height: 64px; border-radius: var(--radius-md); object-fit: cover; border: 2px solid var(--primary);" />
              <div>
                <div style="font-weight: 700; font-size: 1.05rem; color: var(--text-main);">${doc.name}</div>
                <div class="text-xs text-cyan font-bold">${doc.specialization || 'Specialist Physician'}</div>
                <div class="text-xs text-muted">${doc.qualification || 'MD, MBBS'}</div>
                <div style="display: flex; align-items: center; gap: 0.3rem; margin-top: 0.3rem; font-size: 0.75rem; color: var(--warning);">
                  ★ <strong>${doc.rating || 4.9}</strong> (${doc.totalReviews || 148} patient reviews)
                </div>
              </div>
            </div>
            
            <p class="text-xs text-muted mb-3" style="line-height: 1.4;">
              ${doc.bio || 'Experienced clinical specialist dedicated to acute and preventive healthcare.'}
            </p>

            <div class="text-xs text-muted mb-3" style="background: var(--bg-surface); padding: 0.4rem 0.6rem; border-radius: var(--radius-sm);">
              🏥 <strong>${doc.hospitalAffiliation || 'Apex Trauma & Multi-Specialty Hospital'}</strong>
            </div>
            
            <div class="flex-between mb-3 text-xs" style="background: var(--bg-surface); padding: 0.5rem 0.75rem; border-radius: var(--radius-sm);">
              <span class="text-muted">Consultation Fee:</span>
              <strong class="text-green" style="font-size: 0.95rem;">$${doc.consultationFee || 120}</strong>
            </div>
          </div>

          <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
            <button class="btn btn-primary btn-sm w-full" onclick="window.openBookModal('${doc.name}', '${doc.specialization}')">
              <i data-lucide="calendar-check"></i> Book Consultation
            </button>
            <button class="btn btn-secondary btn-sm" onclick="window.callDoctor('${doc.id || doc.name}', '${doc.name}', '${doc.specialization || 'Specialist'}')" title="Launch Real-Time Call (Doctor Rings & Alerts)">
              <i data-lucide="video"></i>
            </button>
          </div>
        </div>
      `).join('') : `
        <div class="card text-center" style="grid-column: 1 / -1; padding: 3rem;">
          <i data-lucide="search-x" style="width: 48px; height: 48px; margin: 0 auto 1rem; color: var(--text-muted);"></i>
          <div style="font-size: 1.1rem; font-weight: 700;">No Specialists Found</div>
          <p class="text-muted text-sm mt-1">Try searching with a different doctor name or clearing the specialty filter.</p>
        </div>
      `}
    </div>
  `;
}

function renderPatientAppointments(container, state, user) {
  const allList = state.getAppointmentsForUser ? state.getAppointmentsForUser() : [];
  
  const filteredList = allList.filter(apt => {
    if (appointmentFilter === 'all') return true;
    return apt.status === appointmentFilter;
  });

  container.innerHTML = `
    <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="calendar" class="text-cyan"></i> My Consultation Appointments
        </h1>
        <p class="text-muted text-sm">Scheduled clinical visits, video consults & consultation history</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="window.openBookModal()">
        <i data-lucide="plus"></i> New Appointment
      </button>
    </div>

    <!-- Filter Tabs -->
    <div class="card mb-4" style="padding: 0.75rem 1rem;">
      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
        ${['all', 'confirmed', 'completed', 'cancelled'].map(f => `
          <button 
            class="btn btn-sm" 
            style="${appointmentFilter === f ? 'background: var(--primary); color: #040E13; font-weight: 700;' : 'background: var(--bg-surface); color: var(--text-muted); border: 1px solid var(--border-color);'}"
            onclick="appointmentFilter = '${f}'; window.renderPatient();"
          >
            ${f.toUpperCase()} (${f === 'all' ? allList.length : allList.filter(a => a.status === f).length})
          </button>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Doctor</th>
              <th>Specialization</th>
              <th>Date & Time</th>
              <th>Mode</th>
              <th>Status</th>
              <th>Fee</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${filteredList.length > 0 ? filteredList.map(apt => `
              <tr>
                <td><strong>${apt.doctorName}</strong></td>
                <td><span class="text-cyan text-xs font-bold">${apt.doctorSpecialization || 'Specialist'}</span></td>
                <td>${apt.date} <span class="text-xs text-muted">(${apt.timeSlot || apt.time || '10:00 AM'})</span></td>
                <td><span class="badge badge-info">${apt.type || 'Video Telehealth'}</span></td>
                <td><span class="badge ${apt.status === 'confirmed' ? 'badge-success' : (apt.status === 'completed' ? 'badge-info' : 'badge-danger')}">${apt.status}</span></td>
                <td class="text-green font-bold">$${apt.fee || 120}</td>
                <td>
                  <div style="display: flex; gap: 0.35rem;">
                    <button class="btn btn-primary btn-sm" onclick="window.callDoctor('${apt.doctorId || apt.doctorName}', '${apt.doctorName}', '${apt.doctorSpecialization || 'Specialist'}')" title="Launch Video Call (Rings Doctor)">
                      <i data-lucide="video"></i> Call
                    </button>
                    ${apt.status === 'confirmed' ? `
                      <button class="btn btn-secondary btn-sm" onclick="window.cancelPatientAppointment('${apt.id}')" title="Cancel Appointment">
                        <i data-lucide="x"></i>
                      </button>
                    ` : ''}
                  </div>
                </td>
              </tr>
            `).join('') : `
              <tr>
                <td colspan="7" class="text-center text-muted" style="padding: 2.5rem;">
                  No consultation appointments found for this filter.
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

window.cancelPatientAppointment = async function(id) {
  if (!confirm('Are you sure you want to cancel this appointment?')) return;
  const res = await window.api.updateAppointmentStatus(id, 'cancelled');
  if (res.success) {
    alert('Appointment cancelled.');
    if (window.refreshAllData) window.refreshAllData();
  }
};

function renderPatientPrescriptions(container, state, user) {
  const list = state.getPrescriptionsForUser ? state.getPrescriptionsForUser() : [];

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="file-text" class="text-green"></i> Digital Prescriptions (Rx)
        </h1>
        <p class="text-muted text-sm">Digitally signed EHR prescriptions, dosage schedules & dietary advice</p>
      </div>
    </div>

    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      ${list.length > 0 ? list.map(rx => `
        <div class="card" style="border-left: 4px solid var(--success);">
          <div class="flex-between mb-3" style="flex-wrap: wrap; gap: 0.5rem;">
            <div>
              <div style="font-weight: 800; font-size: 1.15rem; color: var(--text-main);">
                Rx: ${rx.diagnosis}
              </div>
              <div class="text-xs text-muted mt-1">
                Prescribed by <strong>${rx.doctorName}</strong> (${rx.doctorSpecialization || 'Specialist'}) on ${rx.date || 'Recent'}
              </div>
            </div>
            <span class="badge badge-success">✓ Digital Verified</span>
          </div>

          <div class="table-responsive mb-3">
            <table class="table" style="background: var(--bg-surface); border-radius: var(--radius-md);">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Duration</th>
                  <th>Instructions</th>
                </tr>
              </thead>
              <tbody>
                ${(rx.medicines || []).map(m => `
                  <tr>
                    <td><strong class="text-main">${m.name}</strong></td>
                    <td><span class="text-cyan font-bold">${m.dosage || '1 Tab'}</span></td>
                    <td>${m.frequency || 'Daily'}</td>
                    <td>${m.durationDays || m.duration || '5 Days'}</td>
                    <td class="text-xs text-muted">${m.instructions || 'As prescribed'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="text-xs text-muted mb-3" style="background: var(--bg-surface); padding: 0.6rem 0.85rem; border-radius: var(--radius-sm);">
            <strong class="text-warning">Dietary / Clinical Advice:</strong> ${rx.advice || rx.dietaryAdvice || 'Maintain adequate rest and fluid intake.'}
          </div>

          <div class="flex-between text-xs text-muted" style="border-top: 1px solid var(--border-color); padding-top: 0.75rem;">
            <span>Digital Signature: <strong style="font-family: monospace; color: var(--primary);">${rx.digitalSignatureHash || 'SIG-VERIFIED-HL7'}</strong></span>
            <button class="btn btn-secondary btn-sm" onclick="window.openPrescriptionViewModal('${rx.id}')">
              <i data-lucide="printer"></i> View & Print Official Rx
            </button>
          </div>
        </div>
      `).join('') : `
        <div class="card text-center" style="padding: 3rem;">
          <i data-lucide="file-text" class="text-muted" style="width: 48px; height: 48px; margin: 0 auto 1rem;"></i>
          <div style="font-size: 1.1rem; font-weight: 700;">No Prescriptions on Record</div>
          <p class="text-muted text-sm mt-1">You do not have any active medical prescriptions right now.</p>
          <button class="btn btn-primary btn-sm mt-3" onclick="window.openBookModal()">
            <i data-lucide="calendar-plus"></i> Consult a Doctor
          </button>
        </div>
      `}
    </div>
  `;
}

function renderPatientLabReports(container, state, user) {
  const list = state.getLabReportsForUser ? state.getLabReportsForUser() : [];

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="activity" class="text-cyan"></i> Diagnostic Lab Reports
        </h1>
        <p class="text-muted text-sm">Biochemistry, Hematology & Pathology diagnostic records</p>
      </div>
    </div>

    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      ${list.length > 0 ? list.map(lab => `
        <div class="card">
          <div class="flex-between mb-3" style="flex-wrap: wrap; gap: 0.5rem;">
            <div>
              <div style="font-weight: 800; font-size: 1.15rem; color: var(--text-main);">${lab.testName}</div>
              <div class="text-xs text-muted mt-1">
                Category: <strong class="text-cyan">${lab.category || lab.labProvider || 'Diagnostics'}</strong> | Ordered on: ${lab.orderedDate || lab.date || 'Recent'}
              </div>
            </div>
            <span class="badge badge-success">${lab.status || 'Completed'}</span>
          </div>

          <div class="table-responsive mb-3">
            <table class="table">
              <thead>
                <tr>
                  <th>Parameter</th>
                  <th>Result Value</th>
                  <th>Reference Range</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${(lab.parameters || lab.results || []).map(r => `
                  <tr>
                    <td><strong>${r.parameter}</strong></td>
                    <td style="font-weight: 700; color: ${r.isAbnormal || r.flag === 'Abnormal' ? 'var(--emergency)' : 'var(--text-main)'};">
                      ${r.value || r.result} ${r.unit || ''}
                    </td>
                    <td class="text-xs text-muted">${r.referenceRange || r.normalRange || 'Normal'}</td>
                    <td>
                      <span class="badge ${r.isAbnormal || r.flag === 'Abnormal' ? 'badge-danger' : 'badge-success'}">
                        ${r.isAbnormal || r.flag === 'Abnormal' ? 'Abnormal' : 'Optimal'}
                      </span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="text-xs text-muted" style="background: var(--bg-surface); padding: 0.75rem; border-radius: var(--radius-sm);">
            <strong>Physician Notes:</strong> ${lab.doctorNotes || lab.summary || 'All parameters reviewed by pathology team.'}
          </div>
        </div>
      `).join('') : `
        <div class="card text-center" style="padding: 3rem;">
          <i data-lucide="activity" class="text-muted" style="width: 48px; height: 48px; margin: 0 auto 1rem;"></i>
          <div style="font-size: 1.1rem; font-weight: 700;">No Diagnostic Reports</div>
          <p class="text-muted text-sm mt-1">No pathology or radiology results uploaded for your account.</p>
        </div>
      `}
    </div>
  `;
}

function renderPatientHealthRecords(container, state, user) {
  const allergies = Array.isArray(user.allergies) ? user.allergies : (user.allergies ? [user.allergies] : ['Penicillin', 'Peanuts', 'Sulfa Drugs']);
  const conditions = Array.isArray(user.chronicConditions) ? user.chronicConditions : (user.chronicConditions ? [user.chronicConditions] : ['Hypertension (Stage 1)', 'Mild Asthma']);
  const vitals = state.getVitalsForUser ? state.getVitalsForUser() : { heartRate: 72, bloodPressure: '120/80', spO2: 99, glucose: 94 };

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="shield-check" class="text-cyan"></i> Electronic Health Records (EHR)
        </h1>
        <p class="text-muted text-sm">Allergies, chronic conditions, emergency medical ID & vitals history</p>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <button class="btn btn-secondary btn-sm" onclick="window.openVitalsModal()">
          <i data-lucide="activity"></i> Log Vitals
        </button>
        <button class="btn btn-secondary btn-sm" onclick="window.openEditProfileModal()">
          <i data-lucide="edit-3"></i> Edit Medical Records
        </button>
      </div>
    </div>

    <!-- Allergies & Chronic Conditions Grid -->
    <div class="grid-2 mb-4">
      <div class="card">
        <div class="card-title text-red mb-3"><i data-lucide="alert-triangle"></i> Known Allergies</div>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
          ${allergies.map(a => `
            <span class="badge badge-danger" style="font-size: 0.85rem; padding: 0.35rem 0.75rem;">${a}</span>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-title text-warning mb-3"><i data-lucide="heart-pulse"></i> Chronic Conditions</div>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
          ${conditions.map(c => `
            <span class="badge badge-warning" style="font-size: 0.85rem; padding: 0.35rem 0.75rem;">${c}</span>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- Live Vitals Audit Summary -->
    <div class="card">
      <div class="card-title text-cyan mb-3"><i data-lucide="activity"></i> Latest Synchronized Vitals & Clinical Metrics</div>
      <div class="stat-grid mb-3">
        <div class="stat-card">
          <div class="stat-icon red"><i data-lucide="heart"></i></div>
          <div>
            <div class="stat-val">${vitals.heartRate || 72} BPM</div>
            <div class="stat-label">Heart Rate</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon cyan"><i data-lucide="activity"></i></div>
          <div>
            <div class="stat-val">${vitals.bloodPressure || '120/80'}</div>
            <div class="stat-label">Blood Pressure</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green"><i data-lucide="droplet"></i></div>
          <div>
            <div class="stat-val">${vitals.glucose || 94} mg/dL</div>
            <div class="stat-label">Fasting Sugar</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon purple"><i data-lucide="wind"></i></div>
          <div>
            <div class="stat-val">${vitals.spO2 || 99}%</div>
            <div class="stat-label">SpO2 Oxygen</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderPatientProfile(container, state, user) {
  const vitals = state.getVitalsForUser ? state.getVitalsForUser() : {
    heartRate: 72,
    bloodPressure: '120/80',
    spO2: 99,
    glucose: 94,
    temperature: '98.6°F',
    source: 'Clinical Telemetry Baseline',
    recordedAt: new Date().toISOString()
  };

  const heartRate = vitals.heartRate || 72;
  const bloodPressure = vitals.bloodPressure || '120/80';
  const glucose = vitals.glucose || 94;
  const spO2 = vitals.spO2 || 99;
  const vitalsSource = vitals.source || 'Dr. Aastha AI Clinical Intake';
  const vitalsRecordedAt = vitals.recordedAt 
    ? new Date(vitals.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    : 'Just now';

  container.innerHTML = `
    <!-- Top Header -->
    <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
      <div>
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <h1 style="font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; color: #0F172A;">
            <i data-lucide="user-check" class="text-cyan"></i> Patient Profile & Real-Time Health Vitals
          </h1>
          <span class="badge badge-success" style="font-size: 0.72rem; font-weight: 700;">🟢 Active Session</span>
        </div>
        <p class="text-muted text-sm">
          Personalized health profile, live physiological vitals telemetry & AI Doctor consultation history (1-Day / 1-Week / 1-Month)
        </p>
      </div>

      <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
        <button class="btn btn-secondary btn-sm" onclick="window.openEditProfileModal()">
          <i data-lucide="edit-3"></i> Edit Details
        </button>
        <button class="btn btn-primary btn-sm" onclick="window.mediNova ? window.mediNova.openModal() : null">
          <i data-lucide="brain"></i> Consult Dr. Aastha AI
        </button>
      </div>
    </div>

    <!-- 4 Modern Vitals Hero Cards (User Design Matching) -->
    <div style="margin-bottom: 0.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
      <div style="font-size: 0.8rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.4rem;">
        <span style="width: 8px; height: 8px; border-radius: 50%; background: #10B981; display: inline-block; animation: pulse-glow 2s infinite;"></span>
        <span>Telemetry Source: <strong>${vitalsSource}</strong> • Last Updated: <strong>${vitalsRecordedAt}</strong></span>
      </div>
      <div style="font-size: 0.75rem; color: var(--primary); cursor: pointer;" onclick="window.openVitalsModal()">
        <i data-lucide="refresh-cw" style="width: 12px; height: 12px; display: inline-block;"></i> Manual Vitals Log
      </div>
    </div>

    <div class="vitals-hero-grid mb-4">
      <!-- 1. Resting Heart Rate (Live Heartbeat & ECG Wave) -->
      <div class="vitals-hero-card" style="cursor: pointer;" onclick="window.openVitalsModal()" title="Click to inspect or update Heart Rate">
        <div class="vitals-hero-icon heart heart-beating">
          <i data-lucide="heart" style="width: 24px; height: 24px;"></i>
        </div>
        <div style="flex: 1;">
          <div style="display: flex; align-items: baseline; justify-content: space-between;">
            <div class="vitals-hero-val" id="profile-hero-heart-rate">${heartRate} <span class="vitals-hero-unit">BPM</span></div>
            <svg width="55" height="20" viewBox="0 0 60 22" style="opacity: 0.9; margin-left: 0.4rem; flex-shrink: 0;">
              <path d="M0,11 L14,11 L17,3 L21,19 L24,7 L27,14 L30,11 L60,11" fill="none" stroke="#F43F5E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="stroke-dasharray: 80; stroke-dashoffset: 0; animation: dash-ecg 1.4s linear infinite;"/>
            </svg>
          </div>
          <div class="vitals-hero-lbl" style="display: flex; align-items: center; justify-content: space-between;">
            <span>RESTING HEART RATE</span>
            <span style="font-size: 0.62rem; padding: 1px 5px; border-radius: 4px; background: rgba(16, 185, 129, 0.15); color: #10B981; font-weight: 800;">🟢 LIVE</span>
          </div>
        </div>
      </div>

      <!-- 2. Blood Pressure -->
      <div class="vitals-hero-card" style="cursor: pointer;" onclick="window.openVitalsModal()" title="Click to inspect or update Blood Pressure">
        <div class="vitals-hero-icon bp">
          <i data-lucide="activity" style="width: 24px; height: 24px;"></i>
        </div>
        <div>
          <div class="vitals-hero-val" id="profile-hero-blood-pressure">${bloodPressure} <span class="vitals-hero-unit">mmHg</span></div>
          <div class="vitals-hero-lbl">BLOOD PRESSURE</div>
        </div>
      </div>

      <!-- 3. Fasting Blood Sugar -->
      <div class="vitals-hero-card" style="cursor: pointer;" onclick="window.openVitalsModal()" title="Click to inspect or update Blood Glucose">
        <div class="vitals-hero-icon sugar">
          <i data-lucide="droplet" style="width: 24px; height: 24px;"></i>
        </div>
        <div>
          <div class="vitals-hero-val" id="profile-hero-glucose">${glucose} <span class="vitals-hero-unit">mg/dL</span></div>
          <div class="vitals-hero-lbl">FASTING BLOOD SUGAR</div>
        </div>
      </div>

      <!-- 4. Oxygen Saturation -->
      <div class="vitals-hero-card" style="cursor: pointer;" onclick="window.openVitalsModal()" title="Click to inspect or update Oxygen Saturation">
        <div class="vitals-hero-icon spo2">
          <i data-lucide="wind" style="width: 24px; height: 24px;"></i>
        </div>
        <div>
          <div class="vitals-hero-val" id="profile-hero-spo2">${spO2}% <span class="vitals-hero-unit">SpO2</span></div>
          <div class="vitals-hero-lbl">OXYGEN SATURATION</div>
        </div>
      </div>
    </div>

    <!-- Quick Direct AI Health & Vitals Intake Bar -->
    <div class="card mb-4" style="background: linear-gradient(135deg, rgba(99, 102, 241, 0.06) 0%, rgba(14, 165, 233, 0.06) 100%); border: 1.5px solid rgba(99, 102, 241, 0.25); border-radius: 20px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem; flex-wrap: wrap; gap: 0.5rem;">
        <div style="display: flex; align-items: center; gap: 0.6rem;">
          <div style="width: 32px; height: 32px; border-radius: 10px; background: linear-gradient(135deg, #6366F1, #8B5CF6); display: flex; align-items: center; justify-content: center; color: #fff;">
            <i data-lucide="sparkles" style="width: 16px; height: 16px;"></i>
          </div>
          <div>
            <div style="font-weight: 800; font-size: 0.95rem; color: #0F172A;">Instant AI Health Intake & Telemetry Update</div>
            <div class="text-xs text-muted">Type symptoms, fever, or vitals (e.g. "Mera BP 135/88 hai aur sar mein dard hai") — Dr. Aastha will update your vitals in real-time.</div>
          </div>
        </div>
        <span class="badge badge-purple" style="font-size: 0.7rem; font-weight: 700;">हिन्दी / English Supported</span>
      </div>

      <div style="display: flex; gap: 0.5rem; align-items: center;">
        <input 
          type="text" 
          id="profile-ai-quick-input" 
          class="input" 
          placeholder="Share your current symptoms, BP, Sugar, or feelings with Dr. Aastha..." 
          style="flex: 1; border-radius: 14px; padding: 0.75rem 1rem; font-size: 0.9rem;"
          onkeydown="if(event.key === 'Enter') window.submitProfileAiIntake()"
        />
        <button class="btn btn-primary" onclick="window.submitProfileAiIntake()" id="profile-ai-submit-btn" style="border-radius: 14px; padding: 0.75rem 1.25rem; font-weight: 700;">
          <i data-lucide="send"></i> Consult AI
        </button>
      </div>
      <div id="profile-ai-status-msg" style="display: none; margin-top: 0.5rem; font-size: 0.82rem; color: var(--primary); font-weight: 600;"></div>
    </div>

    <!-- 2-Column Layout: Medical ID Profile Card + AI Consultation Records (1D / 1W / 1M) -->
    <div style="display: grid; grid-template-columns: 1fr 1.35fr; gap: 1.25rem; align-items: start;">
      
      <!-- Left Column: Patient Profile & Emergency Medical ID -->
      <div class="card" style="border-radius: 20px;">
        <div class="card-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem;">
          <div class="card-title text-cyan" style="font-size: 1.05rem; display: flex; align-items: center; gap: 0.5rem;">
            <i data-lucide="shield"></i> Verified Medical ID & Identity
          </div>
          <span class="badge badge-info" style="font-size: 0.7rem;">Verified Patient</span>
        </div>

        <div style="display: flex; align-items: center; gap: 1rem; margin: 1.25rem 0;">
          <img src="${user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}" style="width: 76px; height: 76px; border-radius: 22px; border: 3px solid var(--primary); object-fit: cover; box-shadow: 0 4px 15px rgba(0, 229, 212, 0.2);" />
          <div>
            <div style="font-size: 1.25rem; font-weight: 800; color: var(--text-main);">${user.name || 'Alex Johnson'}</div>
            <div style="font-size: 0.8rem; color: var(--primary); font-family: monospace; font-weight: 700;">✉️ ${user.email || 'patient@mediresq.com'}</div>
            <div class="text-xs text-muted" style="margin-top: 2px;">Patient ID: <strong style="color: var(--text-main); font-family: monospace;">#${user.id || 'user-patient-1'}</strong></div>
          </div>
        </div>

        <div class="grid-2 text-sm" style="gap: 1rem; background: var(--bg-surface); padding: 1rem; border-radius: 14px; border: 1px solid var(--border-color); margin-bottom: 1rem;">
          <div>
            <span class="text-muted text-xs font-bold">Blood Group:</span>
            <div class="font-bold text-red" style="font-size: 1.1rem;">${user.bloodGroup || 'O+'}</div>
          </div>
          <div>
            <span class="text-muted text-xs font-bold">Age / Gender:</span>
            <div class="font-bold text-main">${user.age || 34} Yrs / ${user.gender || 'Male'}</div>
          </div>
          <div>
            <span class="text-muted text-xs font-bold">Primary Phone:</span>
            <div class="font-bold text-main" style="font-family: monospace;">${user.phone || '+91 98765 43210'}</div>
          </div>
          <div>
            <span class="text-muted text-xs font-bold">Emergency Contact:</span>
            <div class="font-bold text-cyan" style="font-family: monospace;">${user.emergencyContactPhone || '+91 98765 11223'}</div>
          </div>
        </div>

        <div style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 0.75rem;">
          <span class="font-bold text-xs" style="color: var(--text-main);">Registered Address:</span>
          <div style="margin-top: 2px;">📍 ${user.address || '742 Evergreen Terrace, Sector 4, Metro Trauma Zone'}</div>
        </div>

        <div style="display: flex; gap: 0.5rem; margin-top: 1rem;">
          <button class="btn btn-secondary btn-sm" style="flex: 1;" onclick="window.openEditProfileModal()">
            <i data-lucide="edit-3"></i> Edit Profile
          </button>
          <button class="btn btn-secondary btn-sm" style="flex: 1;" onclick="window.appState.setActiveView('health-records')">
            <i data-lucide="file-text"></i> EHR Documents
          </button>
        </div>
      </div>

      <!-- Right Column: My AI Doctor Consultation Records (1D / 1W / 1M) -->
      <div class="card" style="border-radius: 20px;">
        <div class="card-header" style="flex-wrap: wrap; gap: 0.75rem; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem;">
          <div>
            <div class="card-title text-purple" style="font-size: 1.05rem; display: flex; align-items: center; gap: 0.5rem;">
              <i data-lucide="brain"></i> My Dr. Aastha AI Consultations
            </div>
            <div class="text-xs text-muted">Separated by 1-Day, 1-Week, and 1-Month</div>
          </div>

          <!-- Filter Horizon Buttons -->
          <div class="btn-group" style="display: flex; gap: 4px; background: rgba(0,0,0,0.12); padding: 3px; border-radius: 8px;">
            <button class="btn btn-xs prof-horizon-btn active btn-primary" data-horizon="ALL" onclick="window.loadProfileAiHistory('ALL')">All</button>
            <button class="btn btn-xs prof-horizon-btn btn-secondary" data-horizon="1D" onclick="window.loadProfileAiHistory('1D')">⚡ 1D</button>
            <button class="btn btn-xs prof-horizon-btn btn-secondary" data-horizon="1W" onclick="window.loadProfileAiHistory('1W')">📅 1W</button>
            <button class="btn btn-xs prof-horizon-btn btn-secondary" data-horizon="1M" onclick="window.loadProfileAiHistory('1M')">🗓️ 1M</button>
          </div>
        </div>

        <div id="profile-ai-consult-list" style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 1rem; max-height: 480px; overflow-y: auto; padding-right: 4px;">
          <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
            <i data-lucide="loader-2" class="spin"></i> Loading consultation history...
          </div>
        </div>
      </div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  // Load initial consultation records for this patient
  setTimeout(() => {
    window.loadProfileAiHistory('ALL');
  }, 50);
}

// Global Profile AI Intake Submitter
window.submitProfileAiIntake = async function() {
  const input = document.getElementById('profile-ai-quick-input');
  const btn = document.getElementById('profile-ai-submit-btn');
  const statusEl = document.getElementById('profile-ai-status-msg');
  const text = input ? input.value.trim() : '';

  if (!text) {
    alert('Kripya Dr. Aastha ke liye apne lakshan ya vitals likhein.');
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i data-lucide="loader" class="animate-spin"></i> Processing...`;
    if (window.lucide) window.lucide.createIcons();
  }

  if (statusEl) {
    statusEl.style.display = 'block';
    statusEl.innerText = '🧠 Dr. Aastha AI is analyzing your symptoms and updating your clinical vitals...';
  }

  try {
    const currentUser = (window.appState && window.appState.currentUser) 
      ? window.appState.currentUser 
      : { email: 'patient@mediresq.com', name: 'Alex Johnson', id: 'user-patient-1', role: 'patient' };

    const res = await fetch('http://localhost:5000/api/mental-health/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        userId: currentUser.id || 'user-patient-1',
        userEmail: currentUser.email || 'patient@mediresq.com',
        userName: currentUser.name || 'Alex Johnson',
        userRole: currentUser.role || 'patient',
        mode: 'chat',
        language: 'hi'
      })
    });

    const data = await res.json();
    if (data.success) {
      if (input) input.value = '';

      // Update state and user vitals live
      if (window.appState) {
        window.appState.currentDistressScore = data.distress_score;
        window.appState.currentRiskTier = data.risk_tier;
        window.appState.lastVitalsSource = data.vitals?.source || 'Dr. Aastha AI Clinical Intake';
        window.appState.lastVitalsTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        if (currentUser) {
          currentUser.vitals = data.vitals;
          currentUser.currentDistressScore = data.distress_score;
          currentUser.currentRiskTier = data.risk_tier;
          localStorage.setItem('medireq_user', JSON.stringify(currentUser));
        }

        if (!window.appState.vitals) window.appState.vitals = [];
        const vIdx = window.appState.vitals.findIndex(v => v.patientId === currentUser.id || (currentUser.email && v.userEmail === currentUser.email));
        if (vIdx >= 0) {
          window.appState.vitals[vIdx] = data.vitals;
        } else {
          window.appState.vitals.push(data.vitals);
        }
      }

      // Re-render Profile with updated vitals & new consultation
      if (window.renderPatient) {
        window.renderPatient();
      }

      // Speak response advice (only if auto voice readout is enabled)
      if (window.mediNova && data.doctor_message && window.mediNova.isAutoVoiceReadoutEnabled) {
        window.mediNova.speakDoctorMessage(data.doctor_message);
      }
    } else {
      alert(data.message || 'Consultation request failed.');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="send"></i> Consult AI`;
        if (window.lucide) window.lucide.createIcons();
      }
    }
  } catch (err) {
    console.error('Error in profile AI intake:', err);
    alert('Failed to connect to AI Doctor server. Please verify backend is running on port 5000.');
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="send"></i> Consult AI`;
      if (window.lucide) window.lucide.createIcons();
    }
  }
};

// Global Profile AI History Loader
window.currentProfileHorizon = 'ALL';
window.loadProfileAiHistory = async function(horizon) {
  window.currentProfileHorizon = horizon || 'ALL';

  document.querySelectorAll('.prof-horizon-btn').forEach(b => {
    if (b.getAttribute('data-horizon') === window.currentProfileHorizon) {
      b.classList.add('active', 'btn-primary');
      b.classList.remove('btn-secondary');
    } else {
      b.classList.remove('active', 'btn-primary');
      b.classList.add('btn-secondary');
    }
  });

  const listContainer = document.getElementById('profile-ai-consult-list');
  if (!listContainer) return;

  const currentUser = (window.appState && window.appState.currentUser)
    ? window.appState.currentUser
    : { email: 'patient@mediresq.com', name: 'Alex Johnson', id: 'user-patient-1' };

  try {
    const emailParam = currentUser.email ? `&userEmail=${encodeURIComponent(currentUser.email)}` : '';
    const url = `http://localhost:5000/api/mental-health/consultations?horizon=${encodeURIComponent(window.currentProfileHorizon)}${emailParam}`;
    const res = await fetch(url);
    const data = await res.json();
    const consultations = data.consultations || [];

    if (consultations.length === 0) {
      listContainer.innerHTML = `
        <div style="text-align: center; padding: 2.5rem 1rem; color: var(--text-muted);">
          <i data-lucide="inbox" style="width: 32px; height: 32px; margin-bottom: 0.5rem; opacity: 0.5;"></i>
          <div style="font-weight: 700; font-size: 0.9rem;">No AI Consultations Found</div>
          <div class="text-xs">No records for timeframe (${window.currentProfileHorizon}). Use the intake bar above to talk with Dr. Aastha!</div>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    listContainer.innerHTML = consultations.map(c => {
      const score = c.distressScore || 25;
      const tier = c.riskTier || (score >= 70 ? 'HIGH' : (score >= 36 ? 'MODERATE' : 'LOW'));
      const badgeClass = tier === 'HIGH' ? 'badge-danger' : (tier === 'MODERATE' ? 'badge-warning' : 'badge-success');
      const dateStr = new Date(c.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
      const isVoice = c.mode === 'voicemail' || c.mode === 'voice';

      return `
        <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 14px; padding: 0.9rem 1rem; transition: all 0.2s ease;">
          <div class="flex-between mb-1">
            <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
              <span class="badge ${isVoice ? 'badge-warning' : 'badge-primary'}" style="font-size: 0.68rem; text-transform: uppercase;">
                ${isVoice ? '🎙️ ' + c.mode : '💬 Chat'}
              </span>
              <span class="text-xs text-muted font-bold">${dateStr}</span>
            </div>
            <span class="badge ${badgeClass}" style="font-size: 0.68rem; font-weight: 800;">
              ${score}/100 • ${tier} RISK
            </span>
          </div>

          <div style="font-size: 0.85rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">
            "${c.userQuery || 'Health Consultation'}"
          </div>

          <div style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.45; background: rgba(0,0,0,0.03); padding: 0.5rem 0.75rem; border-radius: 8px; border-left: 3px solid #7C3AED; margin-bottom: 0.5rem;">
            <strong style="color: #7C3AED;">Dr. Aastha Advice:</strong> ${c.doctorResponse || 'No guidance recorded'}
          </div>

          <div class="flex-between text-xs" style="color: var(--text-muted); flex-wrap: wrap; gap: 0.5rem;">
            <div>
              HR: <strong style="color: var(--text-main);">${c.vitals?.heartRate || 72} BPM</strong> • 
              BP: <strong style="color: var(--text-main);">${c.vitals?.bloodPressure || '120/80'}</strong> • 
              Sugar: <strong style="color: var(--text-main);">${c.vitals?.glucose || 94} mg/dL</strong>
            </div>
            ${c.doctorResponse ? `
              <button class="btn btn-secondary btn-xs" onclick="window.mediNova && window.mediNova.speakDoctorMessage('${encodeURIComponent(c.doctorResponse.replace(/'/g, "\\'"))}')">
                <i data-lucide="volume-2"></i> Listen
              </button>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');

    if (window.lucide) window.lucide.createIcons();
  } catch (err) {
    console.error('Error fetching profile AI history:', err);
    listContainer.innerHTML = `<div style="text-align: center; color: #EF4444; padding: 1.5rem;">Failed to load consultation records</div>`;
  }
};

// ==========================================================================
// Medi Nova: Full-Page AI Mental Health & Distress Monitoring Command Hub
// ==========================================================================
function renderPatientMediNova(container, state, user) {
  const currentScore = window.mediNova ? window.mediNova.currentDistressScore : 24;
  const currentRisk = window.mediNova ? window.mediNova.currentRiskTier : 'LOW';

  container.innerHTML = `
    <!-- Top Welcome & Navigation Header -->
    <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
      <div>
        <div style="display: flex; align-items: center; gap: 0.6rem;">
          <h1 style="font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px;">
            <i data-lucide="brain" class="text-purple"></i> Medi Nova AI Distress & Trauma Shield
          </h1>
          <span class="badge ${currentRisk === 'HIGH' ? 'badge-danger' : (currentRisk === 'MODERATE' ? 'badge-warning' : 'badge-success')}" style="font-size: 0.75rem; font-weight: 800;">
            ${currentRisk} RISK (${currentScore}/100)
          </span>
        </div>
        <p class="text-muted text-sm">
          xAI Grok NLM Core • Dual Voice/Text Triage • OpenStreetMap Safe Havens • Strike API Care Pings • MoSJE Framework
        </p>
      </div>

      <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
        <button class="btn btn-secondary btn-sm" onclick="window.mediNova ? window.mediNova.openModal() : null">
          <i data-lucide="maximize-2"></i> Launch Floating Modal
        </button>
        <button class="btn btn-danger btn-sm" onclick="window.mediNova ? window.mediNova.triggerStealthMode() : null">
          🛡️ Safe Escape (Esc)
        </button>
      </div>
    </div>

    <!-- KPI Telemetry Grid -->
    <div class="stat-grid mb-4">
      <div class="stat-card">
        <div class="stat-icon purple"><i data-lucide="brain"></i></div>
        <div>
          <div class="stat-val" style="color: #A855F7;">Dr. Aastha (AI)</div>
          <div class="stat-label">Empathetic Trauma Psychiatrist</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon cyan"><i data-lucide="shield-check"></i></div>
        <div>
          <div class="stat-val">SHA-256 Active</div>
          <div class="stat-label">End-to-End PII Tokenization</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><i data-lucide="clock"></i></div>
        <div>
          <div class="stat-val">12h Watchdog</div>
          <div class="stat-label">Passive Sliding Welfare Radar</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon red"><i data-lucide="bell-ring"></i></div>
        <div>
          <div class="stat-val">Strike API Ready</div>
          <div class="stat-label">5x Daily High-Risk Protocol</div>
        </div>
      </div>
    </div>

    <!-- 2-Column Command Workspace -->
    <div class="grid-2">
      
      <!-- Left Column: Dr. Aastha AI Conversation & Voice Stream -->
      <div class="card" style="display: flex; flex-direction: column; height: 600px;">
        <div class="card-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem;">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=120" style="width: 42px; height: 42px; border-radius: 50%; object-fit: cover; border: 2px solid #7C3AED;" alt="Dr. Aastha" />
            <div>
              <div style="font-weight: 800; font-size: 1rem; color: var(--text-main);">Dr. Aastha, MD (Trauma Care)</div>
              <div class="text-xs text-purple font-bold">Clinical AI Specialist • Voice & Text Enabled</div>
            </div>
          </div>
          <span class="badge badge-success" style="font-size: 0.65rem;">🟢 Live Empathetic Triage</span>
        </div>

        <!-- Chat Stream -->
        <div id="mn-page-chat-stream" style="flex: 1; overflow-y: auto; padding: 1rem; display: flex; flex-direction: column; gap: 0.85rem;">
          <!-- Welcome Message -->
          <div style="display: flex; gap: 0.75rem; max-width: 90%;">
            <div style="background: var(--bg-surface); border: 1px solid rgba(124, 58, 237, 0.35); border-radius: 14px; border-top-left-radius: 4px; padding: 0.85rem 1.1rem; font-size: 0.9rem; line-height: 1.5; color: var(--text-main);">
              <strong style="color: #A855F7;">Dr. Aastha:</strong><br/>
              Namaste. Main Dr. Aastha hoon. Aapka swasthya aur mansik suraksha humare liye sarvopari hai. Aap bina kisi hichkichahat ke bolkar ya type karke apni sthiti, darr ya trauma share kar sakte hain. Aapki baat 100% confidential aur PII-encrypted hai.
            </div>
          </div>
        </div>

        <!-- Vocal Stress Visualizer -->
        <div id="mn-page-vocal-meter" style="display: none; align-items: center; justify-content: space-between; background: rgba(124, 58, 237, 0.1); border: 1px solid rgba(124, 58, 237, 0.3); padding: 0.5rem 1rem; border-radius: var(--radius-sm); margin: 0 1rem 0.5rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span class="pulse-dot" style="background: #EF4444;"></span>
            <span class="text-xs font-bold text-main">🎙️ Acoustic Vocal Stress & Micro-Tremor Biomarker Radar Active</span>
          </div>
          <div class="vocal-stress-meter vocal-recording">
            <div class="vocal-stress-bar"></div>
            <div class="vocal-stress-bar"></div>
            <div class="vocal-stress-bar"></div>
            <div class="vocal-stress-bar"></div>
            <div class="vocal-stress-bar"></div>
            <div class="vocal-stress-bar"></div>
            <div class="vocal-stress-bar"></div>
            <div class="vocal-stress-bar"></div>
          </div>
        </div>

        <!-- Chat Input Bar -->
        <div style="padding: 0.75rem 1rem; border-top: 1px solid var(--border-color); display: flex; gap: 0.5rem; align-items: center;">
          <button 
            id="mn-page-mic-btn" 
            type="button" 
            class="btn btn-secondary" 
            style="padding: 0.75rem; border-radius: var(--radius-full);"
            onclick="window.togglePageVoiceRecording()"
            title="Speak in Hindi / English"
          >
            <i data-lucide="mic" id="mn-page-mic-icon"></i>
          </button>

          <input 
            type="text" 
            id="mn-page-chat-input" 
            class="form-control" 
            placeholder="Type your symptoms, fears, or trauma concerns (Hindi/English)..." 
            onkeydown="if(event.key === 'Enter') window.sendPageChatMessage()"
            style="border-radius: var(--radius-full); padding-left: 1.2rem;"
          />

          <button 
            type="button" 
            class="btn btn-primary" 
            style="padding: 0.75rem 1.4rem; border-radius: var(--radius-full); font-weight: 700; background: linear-gradient(135deg, #7C3AED 0%, #0284C7 100%); border: none;"
            onclick="window.sendPageChatMessage()"
          >
            <i data-lucide="send"></i>
          </button>
        </div>
      </div>

      <!-- Right Column: Interactive Multi-Feature Tabs -->
      <div class="card" style="display: flex; flex-direction: column; height: 600px;">
        
        <!-- Tab Selector Header -->
        <div style="display: flex; gap: 0.35rem; padding: 0.5rem 0.75rem; background: var(--bg-surface); border-radius: var(--radius-sm); border: 1px solid var(--border-color); margin-bottom: 1rem; overflow-x: auto;">
          <button class="btn btn-xs btn-primary page-mn-tab-btn" data-tab="risk" onclick="window.switchPageTab('risk')">
            <i data-lucide="line-chart"></i> Multi-Horizon Risk (Chart.js)
          </button>
          <button class="btn btn-xs btn-secondary page-mn-tab-btn" data-tab="map" onclick="window.switchPageTab('map')">
            <i data-lucide="map-pin"></i> Safe Havens (OSM)
          </button>
          <button class="btn btn-xs btn-secondary page-mn-tab-btn" data-tab="breathing" onclick="window.switchPageTab('breathing')">
            <i data-lucide="wind"></i> 4-7-8 Breathing Guide
          </button>
          <button class="btn btn-xs btn-secondary page-mn-tab-btn" data-tab="strike" onclick="window.switchPageTab('strike')">
            <i data-lucide="bell-ring"></i> Strike Care Alerts
          </button>
        </div>

        <!-- Dynamic Tab Body Container -->
        <div id="mn-page-tab-body" style="flex: 1; overflow-y: auto;">
          <!-- Injected dynamically via switchPageTab -->
        </div>

      </div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  // Initialize with Multi-Horizon Risk tab
  setTimeout(() => {
    window.switchPageTab('risk');
  }, 50);
}

// Global Helpers for Page-Level Medi Nova
window.switchPageTab = function(tabName) {
  document.querySelectorAll('.page-mn-tab-btn').forEach(btn => {
    if (btn.getAttribute('data-tab') === tabName) {
      btn.className = 'btn btn-xs btn-primary page-mn-tab-btn';
    } else {
      btn.className = 'btn btn-xs btn-secondary page-mn-tab-btn';
    }
  });

  const body = document.getElementById('mn-page-tab-body');
  if (!body) return;

  if (tabName === 'risk') {
    body.innerHTML = `
      <div>
        <div class="flex-between mb-3" style="flex-wrap: wrap; gap: 0.5rem;">
          <div>
            <div style="font-weight: 800; font-size: 1rem; color: var(--text-main);">
              Longitudinal Psychological Recovery Trajectory
            </div>
            <div class="text-xs text-muted">Temporal multi-horizon risk analysis (1D / 1W / 1M / 1Y)</div>
          </div>
          <div style="display: flex; gap: 0.25rem;">
            ${['1D', '1W', '1M', '1Y'].map(h => `
              <button 
                class="btn btn-xs ${h === '1Y' ? 'btn-primary' : 'btn-secondary'}" 
                style="border-radius: var(--radius-full); font-weight: 700; font-size: 0.7rem;"
                onclick="window.updatePageDistressChart('${h}')"
              >
                ${h}
              </button>
            `).join('')}
          </div>
        </div>

        <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); height: 260px; position: relative;">
          <canvas id="mn-page-distress-chart"></canvas>
        </div>

        <div class="grid-3 mt-3 text-xs" style="gap: 0.5rem;">
          <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); padding: 0.5rem; border-radius: var(--radius-sm); color: #10B981;">
            <strong>🟢 0 - 35:</strong> Low Risk
          </div>
          <div style="background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.3); padding: 0.5rem; border-radius: var(--radius-sm); color: #F59E0B;">
            <strong>🟡 36 - 69:</strong> Moderate Risk
          </div>
          <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); padding: 0.5rem; border-radius: var(--radius-sm); color: #EF4444;">
            <strong>🔴 70 - 100:</strong> High Risk
          </div>
        </div>
      </div>
    `;
    window.updatePageDistressChart('1Y');
  } else if (tabName === 'map') {
    body.innerHTML = `
      <div>
        <div class="flex-between mb-2">
          <div>
            <div style="font-weight: 800; font-size: 1rem; color: var(--text-main);">
              OpenStreetMap Verified Touchpoints & Safe Havens
            </div>
            <div class="text-xs text-muted">₹0 with MoSJE Card • 100% Free Govt Aid • Witness Protection</div>
          </div>
        </div>
        <div id="osm-page-map-container" style="height: 250px; border-radius: var(--radius-md); border: 1px solid var(--border-color); margin-bottom: 0.75rem;"></div>
        <div id="mn-page-centers-list" class="grid-2 text-xs" style="gap: 0.5rem;"></div>
      </div>
    `;
    window.initPageLeafletMap();
  } else if (tabName === 'breathing') {
    body.innerHTML = `
      <div style="text-align: center; padding: 0.5rem 0;">
        <div style="font-weight: 800; font-size: 1.1rem; color: var(--text-main);">
          4-7-8 Trauma & Panic Respiration Guide
        </div>
        <p class="text-xs text-muted" style="max-width: 420px; margin: 0.25rem auto 0.75rem;">
          Clinically proven rhythm to reset nervous system arousal during fear spikes.
        </p>
        <div class="breathing-circle-container" id="mn-page-breathing-box" style="width: 140px; height: 140px; margin: 1rem auto;">
          <div class="breathing-circle-outer"></div>
          <div class="breathing-circle-inner">
            <span id="mn-page-breath-label" style="font-size: 0.8rem;">READY</span>
            <span id="mn-page-breath-timer" style="font-size: 1.4rem; font-weight: 800;">4s</span>
          </div>
        </div>
        <button class="btn btn-primary btn-sm" id="btn-page-breath" onclick="window.togglePageBreathing()">
          <i data-lucide="play"></i> Start 4-7-8 Rhythm
        </button>
        <div class="card mt-3 text-xs" style="background: var(--bg-surface); text-align: left; padding: 0.75rem;">
          <strong class="text-purple">🧠 5-4-3-2-1 Sensory Grounding:</strong>
          <div class="mt-1" style="display: flex; flex-direction: column; gap: 0.2rem; color: var(--text-muted);">
            <div>👁️ 5 things you can see</div>
            <div>✋ 4 things you can touch</div>
            <div>👂 3 sounds you can hear</div>
            <div>👃 2 scents you can smell</div>
            <div>❤️ 1 positive truth about yourself</div>
          </div>
        </div>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
  } else if (tabName === 'strike') {
    body.innerHTML = `
      <div>
        <div style="font-weight: 800; font-size: 1rem; color: var(--text-main); margin-bottom: 0.25rem;">
          Strike Notification Engine & 12h Inactivity Watchdog
        </div>
        <p class="text-xs text-muted mb-3">Multi-channel care alerts dispatched according to risk tier</p>
        
        <div class="grid-2 mb-3" style="gap: 0.75rem;">
          <div class="card" style="background: var(--bg-surface); border-color: rgba(239, 68, 68, 0.3); padding: 0.75rem;">
            <div class="text-red font-bold text-xs mb-1">🚨 High Risk Protocol (70 - 100)</div>
            <div class="text-xs text-muted mb-2">5x Daily Timed Care Popups (09:00, 13:00, 16:30, 20:00, 22:30)</div>
            <button class="btn btn-danger btn-xs w-full" onclick="window.mediNova ? window.mediNova.simulateStrikePing('HIGH') : null">
              Dispatch High-Risk Ping
            </button>
          </div>
          <div class="card" style="background: var(--bg-surface); border-color: rgba(16, 185, 129, 0.3); padding: 0.75rem;">
            <div class="text-green font-bold text-xs mb-1">🌿 Low Risk Protocol (0 - 35)</div>
            <div class="text-xs text-muted mb-2">Zero disruptive pings. Gentle 12h welfare check-in.</div>
            <button class="btn btn-primary btn-xs w-full" onclick="window.mediNova ? window.mediNova.simulateStrikePing('LOW') : null">
              Dispatch 12h Wellness Ping
            </button>
          </div>
        </div>

        <div class="card" style="padding: 0.75rem;">
          <div class="text-purple font-bold text-xs mb-2">📋 Strike API Live Delivery Logs</div>
          <div id="mn-page-strike-list" style="display: flex; flex-direction: column; gap: 0.4rem; max-height: 180px; overflow-y: auto;"></div>
        </div>
      </div>
    `;
    window.loadPageStrikeLogs();
  }

  if (window.lucide) window.lucide.createIcons();
};

window.updatePageDistressChart = async function(horizon) {
  const canvas = document.getElementById('mn-page-distress-chart');
  if (!canvas || !window.Chart) return;

  try {
    const res = await fetch('http://localhost:5000/api/mental-health/history/user-patient-1');
    const data = await res.json();
    const logs = data.horizons ? data.horizons[horizon] || [] : [];

    const labels = logs.map((l, i) => l.milestone ? l.milestone.substring(0, 15) + '...' : `Point #${i+1}`);
    const scores = logs.map(l => l.distressScore);

    if (window._pageChartInstance) {
      window._pageChartInstance.destroy();
    }

    const isLight = document.body.classList.contains('light-theme');
    const textColor = isLight ? '#0F172A' : '#F1F5F9';
    const gridColor = isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)';

    window._pageChartInstance = new Chart(canvas.getContext('2d'), {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Distress Index (0 - 100)',
          data: scores,
          borderColor: '#7C3AED',
          backgroundColor: 'rgba(124, 58, 237, 0.15)',
          borderWidth: 2.5,
          fill: true,
          tension: 0.35,
          pointBackgroundColor: scores.map(s => s > 70 ? '#EF4444' : (s > 35 ? '#F59E0B' : '#10B981')),
          pointRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { min: 0, max: 100, grid: { color: gridColor }, ticks: { color: textColor } },
          x: { grid: { color: gridColor }, ticks: { color: textColor, maxRotation: 45 } }
        }
      }
    });
  } catch (err) {
    console.warn('Page chart warning:', err);
  }
};

window.initPageLeafletMap = async function() {
  const container = document.getElementById('osm-page-map-container');
  if (!container || !window.L) return;

  try {
    const res = await fetch('http://localhost:5000/api/mental-health/support-centers');
    const data = await res.json();
    const centers = data.centers || [];

    if (window._pageLeafletMap) {
      window._pageLeafletMap.remove();
    }

    window._pageLeafletMap = L.map('osm-page-map-container').setView([28.6139, 77.2090], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(window._pageLeafletMap);

    centers.forEach(c => {
      L.marker([c.lat, c.lng]).addTo(window._pageLeafletMap).bindPopup(`
        <strong>${c.name}</strong><br/>
        <span style="font-size:11px;">${c.specialty}</span><br/>
        <span style="color:#059669; font-weight:bold; font-size:11px;">${c.feeSchedule}</span>
      `);
    });

    const listEl = document.getElementById('mn-page-centers-list');
    if (listEl) {
      listEl.innerHTML = centers.map(c => `
        <div class="card" style="background: var(--bg-surface); padding: 0.6rem;">
          <div style="font-weight: 800; color: var(--text-main); font-size: 0.85rem;">${c.name}</div>
          <div class="text-xs text-purple">${c.specialty}</div>
          <div class="text-xs text-green font-bold mt-1">${c.feeSchedule}</div>
          <div class="flex-between mt-2">
            <span class="badge badge-info text-xs">${c.consultationMode}</span>
            <a href="tel:${c.phone}" class="btn btn-primary btn-xs" style="padding: 0.15rem 0.4rem;">📞 Call</a>
          </div>
        </div>
      `).join('');
    }

    setTimeout(() => window._pageLeafletMap.invalidateSize(), 300);
  } catch (err) {
    console.warn('Page map warning:', err);
  }
};

window.sendPageChatMessage = async function() {
  const input = document.getElementById('mn-page-chat-input');
  const text = input ? input.value.trim() : '';
  if (!text) return;

  input.value = '';
  const stream = document.getElementById('mn-page-chat-stream');

  if (stream) {
    stream.innerHTML += `
      <div style="display: flex; justify-content: flex-end; width: 100%;">
        <div style="background: var(--primary); color: #040E13; border-radius: 14px; border-top-right-radius: 4px; padding: 0.75rem 1.1rem; font-size: 0.9rem; max-width: 80%; font-weight: 600;">
          ${text}
        </div>
      </div>
    `;
    stream.scrollTop = stream.scrollHeight;
  }

  try {
    const res = await fetch('http://localhost:5000/api/mental-health/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, userId: 'user-patient-1' })
    });
    const data = await res.json();

    if (data.success && stream) {
      stream.innerHTML += `
        <div style="display: flex; gap: 0.75rem; max-width: 90%;">
          <div style="background: var(--bg-surface); border: 1px solid rgba(124, 58, 237, 0.35); border-radius: 14px; border-top-left-radius: 4px; padding: 0.85rem 1.1rem; font-size: 0.9rem; line-height: 1.5; color: var(--text-main);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
              <strong style="color: #A855F7;">Dr. Aastha:</strong>
              <span class="badge ${data.risk_tier === 'HIGH' ? 'badge-danger' : (data.risk_tier === 'MODERATE' ? 'badge-warning' : 'badge-success')}" style="font-size: 0.65rem;">
                Score: ${data.distress_score} (${data.risk_tier})
              </span>
            </div>
            <div>${data.doctor_message}</div>
            ${data.grounding_exercise ? `
              <div style="margin-top: 0.6rem; background: var(--bg-card); padding: 0.5rem 0.75rem; border-radius: var(--radius-sm); border-left: 3px solid var(--purple);">
                <strong class="text-purple" style="font-size: 0.78rem;">🧘 Grounding: ${data.grounding_exercise.title}</strong>
                <p class="text-xs text-muted mt-1">${data.grounding_exercise.instructions}</p>
              </div>
            ` : ''}
          </div>
        </div>
      `;
      stream.scrollTop = stream.scrollHeight;

      if (window.mediNova) {
        window.mediNova.currentDistressScore = data.distress_score;
        window.mediNova.currentRiskTier = data.risk_tier;
        if (window.mediNova.isAutoVoiceReadoutEnabled) {
          window.mediNova.speakDoctorMessage(data.doctor_message);
        }
      }
    }
  } catch (err) {
    console.warn('Page chat error:', err);
  }
};

window.togglePageVoiceRecording = function() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Speech recognition not supported in this browser. Please use Chrome/Edge or type directly.");
    return;
  }

  const meter = document.getElementById('mn-page-vocal-meter');
  const icon = document.getElementById('mn-page-mic-icon');

  if (window._pageVoiceActive) {
    window._pageVoiceActive = false;
    if (meter) meter.style.display = 'none';
    if (icon) icon.style.color = '';
    if (window._pageRecognition) window._pageRecognition.stop();
  } else {
    window._pageVoiceActive = true;
    if (meter) meter.style.display = 'flex';
    if (icon) icon.style.color = '#EF4444';

    window._pageRecognition = new SpeechRecognition();
    window._pageRecognition.lang = 'hi-IN';
    window._pageRecognition.onresult = (e) => {
      const text = e.results[0][0].transcript;
      const input = document.getElementById('mn-page-chat-input');
      if (input) {
        input.value = text;
        window.sendPageChatMessage();
      }
      window.togglePageVoiceRecording();
    };
    window._pageRecognition.onerror = () => window.togglePageVoiceRecording();
    window._pageRecognition.onend = () => window.togglePageVoiceRecording();
    window._pageRecognition.start();
  }
};

window.togglePageBreathing = function() {
  const btn = document.getElementById('btn-page-breath');
  if (window._pageBreathingInterval) {
    clearInterval(window._pageBreathingInterval);
    window._pageBreathingInterval = null;
    if (btn) btn.innerHTML = '<i data-lucide="play"></i> Start 4-7-8 Rhythm';
    document.getElementById('mn-page-breath-label').innerText = 'READY';
    document.getElementById('mn-page-breath-timer').innerText = '4s';
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  if (btn) btn.innerHTML = '<i data-lucide="square"></i> Stop Guided Rhythm';
  if (window.lucide) window.lucide.createIcons();

  let phase = 'INHALE';
  let count = 4;
  const box = document.getElementById('mn-page-breathing-box');
  const label = document.getElementById('mn-page-breath-label');
  const timer = document.getElementById('mn-page-breath-timer');

  const step = () => {
    if (phase === 'INHALE') {
      if (box) box.className = 'breathing-circle-container breathing-inhale';
      if (label) label.innerText = 'INHALE (Nose)';
      if (timer) timer.innerText = `${count}s`;
      count--;
      if (count < 0) { phase = 'HOLD'; count = 7; }
    } else if (phase === 'HOLD') {
      if (box) box.className = 'breathing-circle-container';
      if (label) label.innerText = 'HOLD STEADY';
      if (timer) timer.innerText = `${count}s`;
      count--;
      if (count < 0) { phase = 'EXHALE'; count = 8; }
    } else if (phase === 'EXHALE') {
      if (box) box.className = 'breathing-circle-container breathing-exhale';
      if (label) label.innerText = 'EXHALE (Mouth)';
      if (timer) timer.innerText = `${count}s`;
      count--;
      if (count < 0) { phase = 'INHALE'; count = 4; }
    }
  };

  step();
  window._pageBreathingInterval = setInterval(step, 1000);
};

window.loadPageStrikeLogs = async function() {
  const list = document.getElementById('mn-page-strike-list');
  if (!list) return;

  try {
    const res = await fetch('http://localhost:5000/api/mental-health/mosje-overview');
    const data = await res.json();
    const alerts = data.recentAlerts || [];

    list.innerHTML = alerts.map(a => `
      <div style="background: var(--bg-surface); padding: 0.5rem 0.75rem; border-radius: var(--radius-xs); font-size: 0.75rem; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <strong style="color: ${a.priority === 'HIGH' ? '#EF4444' : '#10B981'};">${a.title}</strong>
          <div class="text-xs text-muted">${a.body}</div>
        </div>
        <span class="badge ${a.priority === 'HIGH' ? 'badge-danger' : 'badge-success'}">${a.status}</span>
      </div>
    `).join('');
  } catch (err) {
    console.warn('Strike log warning:', err);
  }
};



