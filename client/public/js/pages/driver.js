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
  const activeEmergency = state.getActiveEmergencyForUser ? state.getActiveEmergencyForUser() : (state.emergencies || []).find(e => e.status !== 'completed' && e.status !== 'cancelled');
  const allEmergencies = state.emergencies || [];
  const completedTrips = allEmergencies.filter(e => e.status === 'completed').length;

  container.innerHTML = `
    <!-- Top Header -->
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800;">
          Paramedic Cockpit: <span class="text-warning">${user.name}</span>
        </h1>
        <p class="text-muted text-sm">
          Ambulance: <strong class="text-main">${user.ambulancePlateNumber || 'MED-RESP-09'}</strong> 
          <span class="badge badge-info" style="margin-left: 0.5rem;">${user.ambulanceType || 'ACLS Life Support'}</span>
          <span class="text-xs text-muted" style="margin-left: 0.5rem;">Hospital: <strong>${user.hospitalAffiliation || 'Apex Trauma Center'}</strong></span>
        </p>
      </div>

      <!-- Online Status Switch -->
      <div style="display: flex; align-items: center; gap: 0.75rem; background: var(--bg-card); padding: 0.5rem 1rem; border-radius: var(--radius-full); border: 1px solid var(--border-color);">
        <span style="width: 10px; height: 10px; border-radius: 50%; background: var(--success); animation: pulse-glow 1.5s infinite;"></span>
        <span style="font-size: 0.85rem; font-weight: 700; color: var(--success);">ONLINE & GPS ACTIVE</span>
      </div>
    </div>

    <!-- Metrics Grid -->
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon red"><i data-lucide="siren"></i></div>
        <div>
          <div class="stat-val">${activeEmergency ? '1 Active' : '0 Pending'}</div>
          <div class="stat-label">Emergency Call Status</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><i data-lucide="check-circle-2"></i></div>
        <div>
          <div class="stat-val">${(user.totalTripsCompleted || 340) + completedTrips}</div>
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
          <div class="stat-val">${activeEmergency ? (activeEmergency.etaMinutes || 3) + ' min' : 'Ready'}</div>
          <div class="stat-label">Live Mission ETA</div>
        </div>
      </div>
    </div>

    <!-- Active Dispatch Action Card -->
    ${activeEmergency ? `
      <div class="card mb-4" style="border: 2px solid var(--emergency); box-shadow: var(--shadow-emergency); background: rgba(255,68,85,0.03);">
        <div class="flex-between mb-3">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <span class="badge badge-danger" style="font-size: 0.85rem; padding: 0.4rem 0.8rem;">🚨 ACTIVE MISSION #${activeEmergency.id}</span>
            <span style="font-weight: 800; font-size: 1.1rem; color: var(--text-main);">${activeEmergency.severity}</span>
          </div>
          <div style="display: flex; gap: 0.5rem; align-items: center;">
            <span class="badge badge-warning" style="font-size: 0.85rem;">ETA: ${activeEmergency.etaMinutes || 3} mins</span>
            <span class="badge badge-info">${activeEmergency.status.replace(/_/g, ' ').toUpperCase()}</span>
          </div>
        </div>

        <div class="grid-2 mb-4">
          <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
            <div class="text-xs text-muted font-bold">PATIENT PICKUP POINT</div>
            <div class="font-bold text-main" style="font-size: 1rem; margin-top: 0.25rem;">📍 ${activeEmergency.pickupAddress}</div>
            <div class="text-xs text-cyan mt-2" style="font-weight: 600;">
              Patient: <strong>${activeEmergency.patientName}</strong> (${activeEmergency.patientPhone || 'Direct Dispatch'}) | Blood: <span class="text-red">${activeEmergency.patientBloodGroup || 'O+'}</span>
            </div>
          </div>
          <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
            <div class="text-xs text-muted font-bold">TARGET TRAUMA CENTER HOSPITAL</div>
            <div class="font-bold text-green" style="font-size: 1rem; margin-top: 0.25rem;">🏥 ${activeEmergency.destinationHospitalName}</div>
            <div class="text-xs text-muted mt-2">Address: ${activeEmergency.destinationHospitalAddress || 'Trauma Center Zone'}</div>
          </div>
        </div>

        <div class="flex-between" style="gap: 1rem; flex-wrap: wrap;">
          <button class="btn btn-secondary" onclick="window.emergencyModal.show(window.appState.emergencies.find(e => e.id === '${activeEmergency.id}'))">
            <i data-lucide="maximize-2"></i> Open Siren Audio HUD
          </button>
          <div style="display: flex; gap: 0.75rem;">
            <button class="btn btn-primary" onclick="window.appState.setActiveView('driver-current-trip')">
              <i data-lucide="navigation"></i> Open Navigation Cockpit
            </button>
          </div>
        </div>
      </div>
    ` : `
      <div class="card text-center" style="padding: 3rem;">
        <i data-lucide="shield-check" class="text-green" style="width: 48px; height: 48px; margin: 0 auto 1rem;"></i>
        <div style="font-size: 1.25rem; font-weight: 700;">Ambulance Standing By</div>
        <p class="text-muted text-sm mt-2 mb-4">Your beacon is broadcasting live GPS. You will be alerted instantly with sound when an SOS is triggered.</p>
        <button class="btn btn-primary btn-sm" onclick="window.appState.setActiveView('ambulance-details')">
          <i data-lucide="truck"></i> View Vehicle Readiness
        </button>
      </div>
    `}

    <!-- Recent Emergency Dispatches -->
    <div class="card">
      <div class="card-header">
        <div class="card-title text-warning">
          <i data-lucide="history"></i> Recent First Responder Log
        </div>
        <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('driver-trip-history')">Full History</button>
      </div>
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Mission ID</th>
              <th>Patient</th>
              <th>Severity</th>
              <th>Destination</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${allEmergencies.slice(0, 5).map(e => `
              <tr>
                <td style="font-family: monospace; font-weight: 700; color: var(--primary);">#${e.id}</td>
                <td><strong>${e.patientName}</strong></td>
                <td><span class="badge badge-danger">${e.severity}</span></td>
                <td class="text-xs text-muted">${e.destinationHospitalName}</td>
                <td>
                  <span class="badge ${e.status === 'completed' ? 'badge-success' : 'badge-warning'}">
                    ${e.status.replace(/_/g, ' ')}
                  </span>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderDriverCurrentTrip(container, state, user) {
  const sos = state.getActiveEmergencyForUser ? state.getActiveEmergencyForUser() : (state.emergencies || []).find(e => e.status !== 'completed' && e.status !== 'cancelled');

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="navigation" class="text-warning"></i> Active Navigation & Rescue Cockpit
        </h1>
        <p class="text-muted text-sm">Real-time Paramedic turn-by-turn guidance and ER status relay</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">Back to Dashboard</button>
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
              MISSION STATUS: ${sos.status.replace(/_/g, ' ')}
            </span>
          </div>
          <div style="background: rgba(10,31,37,0.9); padding: 0.4rem 1rem; border-radius: var(--radius-full); border: 1px solid var(--border-color); font-weight: 700; color: var(--warning); font-size: 0.85rem;">
            🚨 GPS BEACON BROADCASTING
          </div>
        </div>

        <!-- Dynamic Stepper -->
        <div class="route-step-tracker" style="position: relative; z-index: 5; margin: 2rem 0;">
          <div class="step-node completed">
            <div class="step-circle">1</div>
            <div class="step-label">Dispatch Accepted</div>
          </div>
          <div class="step-node ${sos.status === 'en_route_to_patient' ? 'active' : (sos.status !== 'assigned' ? 'completed' : '')}">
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
        <div style="position: relative; z-index: 5; display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: center; background: rgba(6,18,22,0.85); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
          <button class="btn ${sos.status === 'en_route_to_patient' ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="window.updateTripStatus('${sos.id}', 'en_route_to_patient')">
            <i data-lucide="navigation"></i> 1. En Route to Patient
          </button>
          <button class="btn ${sos.status === 'patient_picked_up' ? 'btn-primary' : 'btn-warning'} btn-sm" onclick="window.updateTripStatus('${sos.id}', 'patient_picked_up')">
            <i data-lucide="user-check"></i> 2. Mark Patient Picked Up
          </button>
          <button class="btn ${sos.status === 'arrived_hospital' ? 'btn-primary' : 'btn-info'} btn-sm" onclick="window.updateTripStatus('${sos.id}', 'arrived_hospital')">
            <i data-lucide="building-2"></i> 3. Arrived at Trauma Hospital
          </button>
          <button class="btn btn-success btn-sm" onclick="window.updateTripStatus('${sos.id}', 'completed')">
            <i data-lucide="check-circle-2"></i> 4. Complete Mission & Clear Fleet
          </button>
        </div>
      </div>

      <!-- Live Trip Details & Triage Telemetry Updater -->
      <div class="grid-2 mb-4">
        <div class="card">
          <div class="card-title text-cyan mb-3"><i data-lucide="map-pin"></i> Pickup & Destination Route</div>
          <div style="margin-bottom: 1rem;">
            <div class="text-xs text-muted">PICKUP ADDRESS</div>
            <div class="font-bold text-main">📍 ${sos.pickupAddress}</div>
            <div class="text-xs text-cyan mt-1">Patient: ${sos.patientName} (${sos.patientPhone || 'Direct'})</div>
          </div>
          <div>
            <div class="text-xs text-muted">RECEIVING ER TRAUMA CENTER</div>
            <div class="font-bold text-green">🏥 ${sos.destinationHospitalName}</div>
            <div class="text-xs text-muted mt-1">${sos.destinationHospitalAddress || 'Trauma Center Zone'}</div>
          </div>
        </div>

        <div class="card">
          <div class="card-title text-cyan mb-3"><i data-lucide="activity"></i> Paramedic Vital Telemetry & Triage Notes</div>
          
          <!-- Quick Vitals Append Buttons -->
          <div style="display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.75rem;">
            <button type="button" class="btn btn-secondary btn-xs" onclick="window.appendTriageText('4L Oxygen administered via mask. ')">+ 4L O2</button>
            <button type="button" class="btn btn-secondary btn-xs" onclick="window.appendTriageText('IV normal saline established 18G. ')">+ IV Line</button>
            <button type="button" class="btn btn-secondary btn-xs" onclick="window.appendTriageText('12-Lead ECG NSR no STEMI. ')">+ 12-Lead ECG</button>
            <button type="button" class="btn btn-secondary btn-xs" onclick="window.appendTriageText('C-Collar & Spine board applied. ')">+ Cervical Collar</button>
          </div>

          <div class="form-group mb-3">
            <textarea id="driver-triage-input" class="form-control" rows="3" placeholder="Record on-scene vitals (e.g., BP 130/85, SpO2 96%, Pulse 84 bpm)...">${sos.triageNotes || ''}</textarea>
          </div>
          <button class="btn btn-primary btn-sm w-full" onclick="window.saveDriverTriage('${sos.id}')">
            <i data-lucide="send"></i> Transmit Telemetry to Hospital ER
          </button>
        </div>
      </div>
    ` : `
      <div class="card text-center" style="padding: 3rem;">
        <i data-lucide="navigation-off" style="width: 48px; height: 48px; margin: 0 auto 1rem; color: var(--text-muted);"></i>
        <div style="font-weight: 700; font-size: 1.1rem;">No Active Mission in Progress</div>
        <p class="text-xs text-muted mt-1">When an SOS call is accepted, live telemetry and turn-by-turn routing appear here.</p>
      </div>
    `}
  `;
}

window.appendTriageText = function(text) {
  const input = document.getElementById('driver-triage-input');
  if (!input) return;
  input.value = (input.value ? input.value.trim() + ' ' : '') + text;
};

window.updateTripStatus = async function(id, status) {
  // Optimistically update local state immediately
  const sos = (window.appState.emergencies || []).find(e => e.id === id);
  if (sos) {
    sos.status = status;
    if (status === 'completed') {
      sos.completedAt = new Date().toISOString();
    }
    window.appState.notify();
  }

  try {
    const res = await window.api.updateEmergencyStatus(id, status);
    if (res.success) {
      if (status === 'completed') {
        alert(`✅ Mission #${id} completed and cleared from fleet roster!`);
        window.appState.setActiveView('dashboard');
      } else {
        window.appState.setActiveView('driver-current-trip');
      }
      if (window.refreshAllData) window.refreshAllData();
    }
  } catch (err) {
    console.error('Failed to update trip status:', err);
  }
};

window.saveDriverTriage = async function(id) {
  const input = document.getElementById('driver-triage-input');
  if (!input) return;
  const triageNotes = input.value;

  // Optimistic update
  const sos = (window.appState.emergencies || []).find(e => e.id === id);
  if (sos) {
    sos.triageNotes = triageNotes;
    window.appState.notify();
  }

  try {
    const res = await window.api.updateEmergencyStatus(id, null, triageNotes);
    if (res.success) {
      alert('✅ Live Telemetry & Triage Notes transmitted to Trauma Center ER!');
    }
  } catch (err) {
    console.error('Failed to send triage:', err);
  }
};

function renderDriverAmbulanceDetails(container, state, user) {
  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="truck" class="text-warning"></i> Ambulance Equipment & Vehicle Readiness
        </h1>
        <p class="text-muted text-sm">Inspected daily for emergency response readiness</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">Back</button>
    </div>

    <div class="card" style="max-width: 750px; margin: 0 auto;">
      <div class="grid-2 mb-4">
        <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
          <span class="text-muted text-xs">Vehicle Plate Number</span>
          <div class="font-bold text-main" style="font-size: 1.15rem; margin-top: 0.25rem;">${user.ambulancePlateNumber || 'MED-RESP-09'}</div>
        </div>
        <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
          <span class="text-muted text-xs">Fleet Classification</span>
          <div class="font-bold text-cyan" style="font-size: 1.05rem; margin-top: 0.25rem;">${user.ambulanceType || 'Advanced Cardiac Life Support (ACLS)'}</div>
        </div>
      </div>

      <div class="card-title text-cyan mb-3" style="font-size: 1rem;">
        <i data-lucide="check-square"></i> Equipment & Life Support Checklist
      </div>

      <div style="display: flex; flex-direction: column; gap: 0.5rem;">
        ${[
          'Biphasic Defibrillator & 12-Lead ECG Monitor (Operational - Battery 100%)',
          'High-Flow Medical Oxygen Cylinders (2x 10L - 2000 PSI Full)',
          'Automated Syringe Infusion Pump & Cardiac Drug Kit (Operational)',
          'Portable Suction Unit & Video Laryngoscope Intubation Kit (Inspected)',
          'Spine Board, Pediatric Immobilizer, Cervical Collars & Splints (Ready)'
        ].map(item => `
          <div style="background: var(--bg-surface); padding: 0.75rem 1rem; border-radius: var(--radius-sm); display: flex; align-items: center; gap: 0.75rem; font-size: 0.9rem; border: 1px solid var(--border-color);">
            <i data-lucide="check-circle" class="text-green" style="width: 18px; height: 18px; flex-shrink: 0;"></i>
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
          <i data-lucide="history" class="text-warning"></i> Rescue Missions History (${emergencies.length})
        </h1>
        <p class="text-muted text-sm">Audit log of emergency dispatches and patient transfers</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">Back</button>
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
                <td style="font-family: monospace; font-weight: 700; color: var(--primary);">#${e.id}</td>
                <td><strong>${e.patientName}</strong></td>
                <td><span class="badge badge-danger">${e.severity}</span></td>
                <td class="text-xs text-muted">${e.pickupAddress}</td>
                <td class="text-xs text-cyan font-bold">${e.destinationHospitalName}</td>
                <td>
                  <span class="badge ${e.status === 'completed' ? 'badge-success' : 'badge-warning'}">
                    ${e.status.replace(/_/g, ' ')}
                  </span>
                </td>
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
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="award" class="text-green"></i> Paramedic Credentials & Verification
        </h1>
        <p class="text-muted text-sm">Emergency medical technician and commercial driver credentials</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">Back</button>
    </div>

    <div class="card" style="max-width: 600px; margin: 0 auto;">
      <div class="text-sm">
        <div class="mb-3" style="background: var(--bg-surface); padding: 0.75rem; border-radius: var(--radius-sm);">
          <span class="text-muted text-xs">Emergency Driver License:</span>
          <div class="font-bold text-main" style="font-size: 1rem;">${user.driverLicenseNumber || 'CDL-EMERG-449102'}</div>
        </div>
        <div class="mb-3" style="background: var(--bg-surface); padding: 0.75rem; border-radius: var(--radius-sm);">
          <span class="text-muted text-xs">Verification Status:</span>
          <div class="font-bold text-green">✓ Verified Active First Responder & ACLS Certified</div>
        </div>
        <div style="background: var(--bg-surface); padding: 0.75rem; border-radius: var(--radius-sm);">
          <span class="text-muted text-xs">Total Rescue Trips:</span>
          <div class="font-bold text-main">${user.totalTripsCompleted || 342} Completed Missions</div>
        </div>
      </div>
    </div>
  `;
}

function renderDriverProfile(container, state, user) {
  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="user" class="text-warning"></i> Driver Profile
        </h1>
        <p class="text-muted text-sm">Paramedic contact and fleet details</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">Back</button>
    </div>

    <div class="card" style="max-width: 600px; margin: 0 auto;">
      <div style="text-align: center; margin-bottom: 1.5rem;">
        <img src="${user.avatar}" style="width: 80px; height: 80px; border-radius: 50%; border: 3px solid var(--warning); margin: 0 auto 0.5rem; object-fit: cover;" />
        <div style="font-size: 1.25rem; font-weight: 800;">${user.name}</div>
        <div class="text-xs text-muted">${user.email} | ${user.phone}</div>
      </div>
      <div class="grid-2 text-sm">
        <div style="background: var(--bg-surface); padding: 0.75rem; border-radius: var(--radius-sm);">
          <span class="text-muted text-xs">Assigned Unit:</span>
          <div class="font-bold text-cyan">${user.ambulancePlateNumber || 'MED-RESP-09'}</div>
        </div>
        <div style="background: var(--bg-surface); padding: 0.75rem; border-radius: var(--radius-sm);">
          <span class="text-muted text-xs">Base Hospital:</span>
          <div class="font-bold text-green">${user.hospitalAffiliation || 'Apex Trauma Center'}</div>
        </div>
      </div>
    </div>
  `;
}
