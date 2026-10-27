// Paramedic & Ambulance Driver Portal Views (Pure Vanilla JavaScript)

window.renderDriver = function() {
  const container = document.getElementById('main-content');
  if (!container) return;

  const state = window.appState;
  const user = state.currentUser;
  const view = state.activeView;

  switch (view) {
    case 'dashboard':
      renderDriverDashboard(container, state, user);
      break;
    case 'driver-current-trip':
      renderDriverCurrentTrip(container, state, user);
      break;
    case 'ambulance-details':
      renderDriverAmbulanceDetails(container, state, user);
      break;
    case 'driver-trip-history':
      renderDriverTripHistory(container, state, user);
      break;
    case 'driver-verification':
      renderDriverVerification(container, state, user);
      break;
    case 'driver-profile':
      renderDriverProfile(container, state, user);
      break;
    default:
      renderDriverDashboard(container, state, user);
  }

  if (window.lucide) window.lucide.createIcons();
};

function renderDriverDashboard(container, state, user) {
  const activeEmergency = (state.emergencies || []).find(e => e.status !== 'completed' && e.status !== 'cancelled') || state.emergencies[0];

  container.innerHTML = `
    <!-- Top Header -->
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800;">
          Paramedic Cockpit: <span class="text-warning">${user.name}</span>
        </h1>
        <p class="text-muted text-sm">Ambulance: <strong class="text-main">${user.ambulancePlateNumber || 'MED-RESP-09'}</strong> (${user.ambulanceType || 'ACLS Life Support'})</p>
      </div>

      <!-- Online Status Switch -->
      <div style="display: flex; align-items: center; gap: 0.75rem; background: var(--bg-card); padding: 0.5rem 1rem; border-radius: var(--radius-full); border: 1px solid var(--border-color);">
        <span style="width: 10px; height: 10px; border-radius: 50%; background: var(--success); animation: pulse-glow 1.5s infinite;"></span>
        <span style="font-size: 0.85rem; font-weight: 700; color: var(--success);">ONLINE & READY FOR DISPATCH</span>
      </div>
    </div>

    <!-- Metrics Grid -->
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon red"><i data-lucide="siren"></i></div>
        <div>
          <div class="stat-val">${activeEmergency && activeEmergency.status !== 'completed' ? '1 Active' : '0 Pending'}</div>
          <div class="stat-label">Emergency Call Status</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><i data-lucide="check-circle-2"></i></div>
        <div>
          <div class="stat-val">${user.totalTripsCompleted || 342}</div>
          <div class="stat-label">Successful Rescue Trips</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon purple"><i data-lucide="star"></i></div>
        <div>
          <div class="stat-val">${user.driverRating || 4.9} ★</div>
          <div class="stat-label">Paramedic Rating</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon cyan"><i data-lucide="navigation"></i></div>
        <div>
          <div class="stat-val">4.2 min</div>
          <div class="stat-label">Avg Pickup Response Time</div>
        </div>
      </div>
    </div>

    <!-- Active Dispatch Action Card -->
    ${activeEmergency && activeEmergency.status !== 'completed' ? `
      <div class="card mb-4" style="border: 2px solid var(--emergency); box-shadow: var(--shadow-emergency);">
        <div class="flex-between mb-3">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <span class="badge badge-danger">🚨 ACTIVE MISSION #${activeEmergency.id}</span>
            <span style="font-weight: 700; font-size: 1.1rem; color: var(--text-main);">${activeEmergency.severity}</span>
          </div>
          <span class="badge badge-warning">ETA: ${activeEmergency.etaMinutes || 3} mins</span>
        </div>

        <div class="grid-2 mb-4">
          <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-md);">
            <div class="text-xs text-muted">PATIENT PICKUP POINT</div>
            <div class="font-bold text-main" style="font-size: 1rem;">📍 ${activeEmergency.pickupAddress}</div>
            <div class="text-xs text-cyan mt-1">Patient: ${activeEmergency.patientName} (${activeEmergency.patientPhone}) | Blood: ${activeEmergency.patientBloodGroup || 'O+'}</div>
          </div>
          <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-md);">
            <div class="text-xs text-muted">TARGET TRAUMA CENTER HOSPITAL</div>
            <div class="font-bold text-green" style="font-size: 1rem;">🏥 ${activeEmergency.destinationHospitalName}</div>
            <div class="text-xs text-muted mt-1">Address: ${activeEmergency.destinationHospitalAddress}</div>
          </div>
        </div>

        <div class="flex-between">
          <button class="btn btn-secondary btn-sm" onclick="window.emergencyModal.show(window.appState.emergencies[0])">
            <i data-lucide="maximize-2"></i> Open Siren Modal
          </button>
          <button class="btn btn-primary" onclick="window.appState.setActiveView('driver-current-trip')">
            <i data-lucide="navigation"></i> Open Navigation Cockpit
          </button>
        </div>
      </div>
    ` : `
      <div class="card text-center" style="padding: 3rem;">
        <i data-lucide="shield-check" class="text-green" style="width: 48px; height: 48px; margin: 0 auto 1rem;"></i>
        <div style="font-size: 1.25rem; font-weight: 700;">Ambulance Standing By</div>
        <p class="text-muted text-sm mt-2 mb-4">Your beacon is broadcasting live GPS. You will be alerted instantly when an SOS is triggered.</p>
        <button class="btn btn-secondary btn-sm" onclick="window.emergencyModal.show(window.appState.emergencies[0])">
          <i data-lucide="siren"></i> Test Simulated Emergency Dispatch
        </button>
      </div>
    `}
  `;
}

function renderDriverCurrentTrip(container, state, user) {
  const sos = (state.emergencies || []).find(e => e.status !== 'completed') || state.emergencies[0];

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="navigation" class="text-warning"></i> Active Navigation & Rescue Mission
        </h1>
        <p class="text-muted text-sm">Real-time Paramedic turn-by-turn guidance and ER status relay</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">Back</button>
    </div>

    ${sos ? `
      <!-- GPS Radar Visual Box -->
      <div class="live-map-box mb-4">
        <div class="map-grid-overlay"></div>
        <div class="radar-sweep"></div>

        <div class="flex-between" style="position: relative; z-index: 5;">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <div style="width: 14px; height: 14px; border-radius: 50%; background: var(--emergency); animation: pulse-glow 1s infinite;"></div>
            <span style="font-weight: 800; font-size: 1rem; color: var(--emergency); text-transform: uppercase;">
              MISSION STATUS: ${sos.status.replace(/_/g, ' ')}
            </span>
          </div>
          <div style="background: rgba(10,31,37,0.9); padding: 0.4rem 1rem; border-radius: var(--radius-full); border: 1px solid var(--border-color); font-weight: 700; color: var(--warning);">
            🚨 GPS BEACON ACTIVE
          </div>
        </div>

        <!-- Dynamic Stepper -->
        <div class="route-step-tracker" style="position: relative; z-index: 5; margin: 2rem 0;">
          <div class="step-node completed">
            <div class="step-circle">1</div>
            <div class="step-label">Dispatch Accepted</div>
          </div>
          <div class="step-node ${sos.status === 'en_route_to_patient' ? 'active' : 'completed'}">
            <div class="step-circle">2</div>
            <div class="step-label">En Route to Patient</div>
          </div>
          <div class="step-node ${sos.status === 'patient_picked_up' ? 'active' : (sos.status === 'arrived_hospital' || sos.status === 'completed' ? 'completed' : '')}">
            <div class="step-circle">3</div>
            <div class="step-label">Patient Onboard</div>
          </div>
          <div class="step-node ${sos.status === 'arrived_hospital' ? 'active' : (sos.status === 'completed' ? 'completed' : '')}">
            <div class="step-circle">4</div>
            <div class="step-label">Arrived at ER</div>
          </div>
        </div>

        <!-- Status Progression Buttons -->
        <div style="position: relative; z-index: 5; display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: center;">
          <button class="btn btn-secondary btn-sm" onclick="window.updateTripStatus('${sos.id}', 'en_route_to_patient')">
            1. En Route to Patient
          </button>
          <button class="btn btn-warning btn-sm" onclick="window.updateTripStatus('${sos.id}', 'patient_picked_up')">
            2. Mark Patient Picked Up
          </button>
          <button class="btn btn-primary btn-sm" onclick="window.updateTripStatus('${sos.id}', 'arrived_hospital')">
            3. Arrived at Trauma Hospital
          </button>
          <button class="btn btn-success btn-sm" onclick="window.updateTripStatus('${sos.id}', 'completed')">
            4. Complete Mission & Clear Fleet
          </button>
        </div>
      </div>

      <!-- Triage Telemetry Updater -->
      <div class="card">
        <div class="card-title text-cyan mb-3"><i data-lucide="activity"></i> Paramedic Vital Telemetry & Triage Notes</div>
        <div class="form-group">
          <textarea id="driver-triage-input" class="form-control" rows="2" placeholder="Record on-scene vitals (e.g., BP 130/85, SpO2 96%, 4L Oxygen administered via mask)...">${sos.triageNotes || ''}</textarea>
        </div>
        <button class="btn btn-primary btn-sm" onclick="window.saveDriverTriage('${sos.id}')">
          <i data-lucide="send"></i> Transmit Telemetry to Hospital ER
        </button>
      </div>
    ` : `
      <div class="card text-center" style="padding: 2rem;">No active trip in progress.</div>
    `}
  `;
}

window.updateTripStatus = async function(id, status) {
  const res = await window.api.updateEmergencyStatus(id, status);
  if (res.success) {
    alert(`Mission updated to: ${status.replace(/_/g, ' ').toUpperCase()}`);
    if (status === 'completed') {
      window.appState.setActiveView('dashboard');
    } else {
      window.appState.setActiveView('driver-current-trip');
    }
    if (window.refreshAllData) window.refreshAllData();
  }
};

window.saveDriverTriage = async function(id) {
  const input = document.getElementById('driver-triage-input');
  if (!input) return;
  const triageNotes = input.value;
  const res = await window.api.updateEmergencyStatus(id, null, triageNotes);
  if (res.success) {
    alert('Telemetry & Triage Notes transmitted to Trauma Center!');
  }
};

function renderDriverAmbulanceDetails(container, state, user) {
  container.innerHTML = `
    <div class="card" style="max-width: 700px; margin: 0 auto;">
      <div class="card-title text-warning mb-4"><i data-lucide="truck"></i> Ambulance ACLS Equipment Checklist</div>
      
      <div class="grid-2 mb-4">
        <div>
          <span class="text-muted text-xs">Vehicle Plate Number</span>
          <div class="font-bold text-main" style="font-size: 1.1rem;">${user.ambulancePlateNumber || 'MED-RESP-09'}</div>
        </div>
        <div>
          <span class="text-muted text-xs">Fleet Classification</span>
          <div class="font-bold text-cyan">${user.ambulanceType || 'Advanced Cardiac Life Support (ACLS)'}</div>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 0.5rem;">
        ${[
          'Biphasic Defibrillator & 12-Lead ECG Monitor (Operational)',
          'High-Flow Medical Oxygen Cylinders (2x 10L - Full)',
          'Automated Syringe Infusion Pump (Operational)',
          'Portable Suction Unit & Intubation Airway Kit (Inspected)',
          'Spine Board, Cervical Collars & Trauma Splints (Ready)'
        ].map(item => `
          <div style="background: var(--bg-surface); padding: 0.6rem 0.85rem; border-radius: var(--radius-sm); display: flex; align-items: center; gap: 0.5rem; font-size: 0.85rem;">
            <i data-lucide="check-circle" class="text-green" style="width: 16px; height: 16px;"></i>
            <span>${item}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderDriverTripHistory(container, state, user) {
  const emergencies = state.emergencies || [];

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="history" class="text-warning"></i> Rescue Missions History
        </h1>
        <p class="text-muted text-sm">Audit log of emergency dispatches</p>
      </div>
    </div>

    <div class="card">
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Mission ID</th>
              <th>Patient</th>
              <th>Severity</th>
              <th>Pickup Address</th>
              <th>Destination Hospital</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${emergencies.map(e => `
              <tr>
                <td style="font-family: monospace; color: var(--primary);">#${e.id}</td>
                <td><strong>${e.patientName}</strong></td>
                <td><span class="badge badge-danger">${e.severity}</span></td>
                <td class="text-xs text-muted">${e.pickupAddress}</td>
                <td class="text-xs text-cyan font-bold">${e.destinationHospitalName}</td>
                <td><span class="badge badge-success">${e.status}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderDriverVerification(container, state, user) {
  container.innerHTML = `
    <div class="card" style="max-width: 600px; margin: 0 auto;">
      <div class="card-title text-green mb-3"><i data-lucide="award"></i> Paramedic Credentials & Verification</div>
      <div class="text-sm">
        <div class="mb-3">
          <span class="text-muted">Emergency Driver License:</span>
          <div class="font-bold">${user.driverLicenseNumber || 'CDL-EMERG-449102'}</div>
        </div>
        <div class="mb-3">
          <span class="text-muted">Verification Status:</span>
          <div class="font-bold text-green">✓ Verified Active First Responder</div>
        </div>
        <div>
          <span class="text-muted">Total Rescue Trips:</span>
          <div class="font-bold text-main">${user.totalTripsCompleted || 342} Completed</div>
        </div>
      </div>
    </div>
  `;
}

function renderDriverProfile(container, state, user) {
  container.innerHTML = `
    <div class="card" style="max-width: 600px; margin: 0 auto;">
      <div class="card-title text-warning mb-4"><i data-lucide="user"></i> Driver Profile</div>
      <div style="text-align: center; margin-bottom: 1.5rem;">
        <img src="${user.avatar}" style="width: 80px; height: 80px; border-radius: 50%; border: 3px solid var(--warning); margin: 0 auto 0.5rem;" />
        <div style="font-size: 1.25rem; font-weight: 800;">${user.name}</div>
        <div class="text-xs text-muted">${user.email} | ${user.phone}</div>
      </div>
    </div>
  `;
}
