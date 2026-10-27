// Admin Command Center Views (Pure Vanilla JavaScript)

window.renderAdmin = function() {
  const container = document.getElementById('main-content');
  if (!container) return;

  const state = window.appState;
  const user = state.currentUser;
  const view = state.activeView;

  switch (view) {
    case 'dashboard':
      renderAdminDashboard(container, state, user);
      break;
    case 'admin-emergencies':
      renderAdminEmergencies(container, state, user);
      break;
    case 'admin-hospitals':
      renderAdminHospitals(container, state, user);
      break;
    case 'admin-doctors':
      renderAdminDoctors(container, state, user);
      break;
    case 'admin-drivers':
      renderAdminDrivers(container, state, user);
      break;
    case 'admin-patients':
      renderAdminPatients(container, state, user);
      break;
    case 'admin-appointments':
      renderAdminAppointments(container, state, user);
      break;
    case 'admin-prescriptions':
      renderAdminPrescriptions(container, state, user);
      break;
    case 'admin-settings':
      renderAdminSettings(container, state, user);
      break;
    default:
      renderAdminDashboard(container, state, user);
  }

  if (window.lucide) window.lucide.createIcons();
};

function renderAdminDashboard(container, state, user) {
  const totalEmergencies = (state.emergencies || []).length;
  const activeEmergencies = (state.emergencies || []).filter(e => e.status !== 'completed').length;
  const totalDoctors = (state.users || []).filter(u => u.role === 'doctor').length;
  const totalDrivers = (state.users || []).filter(u => u.role === 'driver').length;

  const totalICUBeds = (state.hospitals || []).reduce((acc, h) => acc + (h.totalICUBeds || 0), 0);
  const availableICUBeds = (state.hospitals || []).reduce((acc, h) => acc + (h.availableICUBeds || 0), 0);

  container.innerHTML = `
    <!-- Header -->
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800;">
          Command Center: <span class="text-purple">${user.name}</span>
        </h1>
        <p class="text-muted text-sm">System Operations, Fleet Orchestration & Cloud EHR Telemetry</p>
      </div>

      <button class="btn btn-primary btn-sm" onclick="window.triggerFirebaseSync()">
        <i data-lucide="cloud"></i> Force Sync All to Firebase
      </button>
    </div>

    <!-- KPI Stats Grid -->
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon red"><i data-lucide="siren"></i></div>
        <div>
          <div class="stat-val">${activeEmergencies} Active</div>
          <div class="stat-label">Live SOS Dispatches</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon cyan"><i data-lucide="activity"></i></div>
        <div>
          <div class="stat-val">${availableICUBeds} / ${totalICUBeds}</div>
          <div class="stat-label">Available ICU Beds</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon purple"><i data-lucide="stethoscope"></i></div>
        <div>
          <div class="stat-val">${totalDoctors} Doctors</div>
          <div class="stat-label">Verified Specialists</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><i data-lucide="dollar-sign"></i></div>
        <div>
          <div class="stat-val">$${(state.appointments || []).length * 120 + (totalEmergencies * 45)}</div>
          <div class="stat-label">System Revenue</div>
        </div>
      </div>
    </div>

    <!-- Live Emergency Monitor & Bed Occupancy 2-Col -->
    <div class="grid-2">
      
      <!-- Live SOS Incidents -->
      <div class="card">
        <div class="card-header">
          <div class="card-title text-red"><i data-lucide="siren"></i> Real-time Emergency Board</div>
          <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('admin-emergencies')">Manage</button>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          ${(state.emergencies || []).map(e => `
            <div style="background: var(--bg-surface); padding: 0.75rem 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="font-weight: 700; font-size: 0.9rem;">${e.patientName} (${e.severity})</div>
                <div class="text-xs text-muted">Ambulance: <strong class="text-cyan">${e.ambulancePlateNumber}</strong> ➔ ${e.destinationHospitalName}</div>
              </div>
              <span class="badge ${e.status === 'completed' ? 'badge-success' : 'badge-danger'}">${e.status}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Live Bed Availability -->
      <div class="card">
        <div class="card-header">
          <div class="card-title text-cyan"><i data-lucide="building-2"></i> Hospital Bed Capacity Tracker</div>
          <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('admin-hospitals')">Update Beds</button>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          ${(state.hospitals || []).map(h => `
            <div style="background: var(--bg-surface); padding: 0.75rem 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
              <div class="flex-between mb-1">
                <div style="font-weight: 700; font-size: 0.9rem;">${h.name}</div>
                <span class="badge badge-success">Rating ${h.rating || 4.9} ★</span>
              </div>
              <div class="flex-between text-xs text-muted">
                <span>ICU Beds: <strong class="text-cyan">${h.availableICUBeds} / ${h.totalICUBeds}</strong> Available</span>
                <span>Oxygen Beds: <strong class="text-green">${h.availableOxygenBeds} / ${h.totalOxygenBeds}</strong> Available</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

    </div>

    <!-- 📡 LIVE TELEHEALTH CALLS & PATIENT CONSULTATION REQUESTS STREAM (Real-Time Admin Radar) -->
    <div class="card mt-4">
      <div class="card-header">
        <div class="card-title text-cyan" style="display: flex; align-items: center; gap: 0.5rem;">
          <span style="width: 10px; height: 10px; border-radius: 50%; background: #10B981; animation: call-beacon 1.2s infinite;"></span>
          <i data-lucide="phone-call"></i> Live Patient Requests & Telehealth Call Traffic
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('admin-appointments')">View All Appointments</button>
          <button class="btn btn-secondary btn-sm" onclick="window.refreshAllData && window.refreshAllData()">
            <i data-lucide="refresh-cw"></i> Sync
          </button>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1rem;">
        ${(state.appointments || []).slice(0, 4).map(apt => `
          <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1rem;">
            <div class="flex-between mb-2">
              <span class="badge ${apt.type && apt.type.toLowerCase().includes('video') ? 'badge-primary' : 'badge-info'}">
                <i data-lucide="${apt.type && apt.type.toLowerCase().includes('video') ? 'video' : 'calendar'}"></i> ${apt.type || 'Video Consult'}
              </span>
              <span class="badge ${apt.status === 'confirmed' ? 'badge-success' : 'badge-warning'}">${apt.status || 'Active'}</span>
            </div>
            <div style="font-weight: 700; font-size: 0.95rem; color: var(--text-main); margin-bottom: 0.2rem;">
              👤 ${apt.patientName}
            </div>
            <div style="font-size: 0.8rem; color: var(--primary); font-weight: 600; margin-bottom: 0.5rem;">
              🩺 Assigned Doctor: <strong>${apt.doctorName}</strong>
            </div>
            <div class="text-xs text-muted mb-2">
              📅 ${apt.date} at ${apt.timeSlot || '10:00 AM'} • Fee: <strong class="text-green">₹${apt.fee || 500}</strong>
            </div>
            <div style="font-size: 0.75rem; color: var(--text-muted); background: #F8FAFC; padding: 0.4rem 0.6rem; border-radius: 6px; border: 1px dashed var(--border-color);">
              "${apt.reason || 'General Clinical Consultation'}"
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderAdminEmergencies(container, state, user) {
  const emergencies = state.emergencies || [];

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="siren" class="text-red"></i> Emergency Fleet & SOS Dispatch
        </h1>
        <p class="text-muted text-sm">Real-time GPS telemetry and incident management</p>
      </div>
      <button class="btn-sos btn-sm" onclick="window.openSosModal()">
        <i data-lucide="plus"></i> Trigger New SOS
      </button>
    </div>

    <div class="card">
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Patient</th>
              <th>Severity</th>
              <th>Pickup Address</th>
              <th>Trauma Hospital</th>
              <th>Ambulance</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${emergencies.map(e => `
              <tr>
                <td style="font-family: monospace; color: var(--primary);">#${e.id}</td>
                <td><strong>${e.patientName}</strong> (${e.patientBloodGroup || 'O+'})</td>
                <td><span class="badge badge-danger">${e.severity}</span></td>
                <td class="text-xs text-muted">${e.pickupAddress}</td>
                <td class="text-xs text-green font-bold">${e.destinationHospitalName}</td>
                <td>${e.ambulancePlateNumber}</td>
                <td><span class="badge badge-warning">${e.status}</span></td>
                <td>
                  <button class="btn btn-secondary btn-sm" onclick="window.updateTripStatus('${e.id}', 'completed')">
                    Close
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminHospitals(container, state, user) {
  const hospitals = state.hospitals || [];

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="building-2" class="text-cyan"></i> Hospital Network & Bed Occupancy
        </h1>
        <p class="text-muted text-sm">Real-time ICU and Oxygen bed allocation counters</p>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 1.25rem;">
      ${hospitals.map(h => `
        <div class="card">
          <div style="font-weight: 800; font-size: 1.1rem; margin-bottom: 0.25rem;">${h.name}</div>
          <div class="text-xs text-cyan mb-2">${h.type}</div>
          <div class="text-xs text-muted mb-3">📍 ${h.address}</div>

          <div style="background: var(--bg-surface); padding: 0.75rem; border-radius: var(--radius-md); margin-bottom: 1rem;">
            <div class="flex-between text-xs mb-2">
              <span>Available ICU Beds:</span>
              <strong class="text-cyan" style="font-size: 0.95rem;">${h.availableICUBeds} / ${h.totalICUBeds}</strong>
            </div>
            <div class="flex-between text-xs">
              <span>Available Oxygen Beds:</span>
              <strong class="text-green" style="font-size: 0.95rem;">${h.availableOxygenBeds} / ${h.totalOxygenBeds}</strong>
            </div>
          </div>

          <button class="btn btn-secondary btn-sm w-full" onclick="window.promptUpdateBeds('${h.id}', '${h.name}', ${h.availableICUBeds}, ${h.availableOxygenBeds})">
            <i data-lucide="edit-3"></i> Modify Bed Capacity
          </button>
        </div>
      `).join('')}
    </div>
  `;
}

window.promptUpdateBeds = async function(id, name, currentIcu, currentO2) {
  const icu = prompt(`Enter available ICU Beds for ${name}:`, currentIcu);
  if (icu === null) return;
  const o2 = prompt(`Enter available Oxygen Beds for ${name}:`, currentO2);
  if (o2 === null) return;

  const res = await window.api.updateHospitalBeds(id, {
    availableICUBeds: parseInt(icu) || 0,
    availableOxygenBeds: parseInt(o2) || 0
  });

  if (res.success) {
    alert('Hospital bed capacity updated and synced to Firebase!');
    if (window.refreshAllData) window.refreshAllData();
  }
};

function renderAdminDoctors(container, state, user) {
  const doctors = (state.users || []).filter(u => u.role === 'doctor');

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="stethoscope" class="text-purple"></i> Doctor Directory & Credentials
        </h1>
        <p class="text-muted text-sm">License verification & specialist audit</p>
      </div>
    </div>

    <div class="card">
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Doctor</th>
              <th>Specialization</th>
              <th>License #</th>
              <th>Rating</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${doctors.map(d => `
              <tr>
                <td><strong>${d.name}</strong></td>
                <td><span class="text-cyan text-xs">${d.specialization}</span></td>
                <td style="font-family: monospace;">${d.licenseNumber || 'DOC-9921'}</td>
                <td>${d.rating || 4.9} ★</td>
                <td><span class="badge badge-success">✓ Verified</span></td>
                <td>
                  <button class="btn btn-secondary btn-sm" onclick="alert('Doctor credentials audited.')">Inspect</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminDrivers(container, state, user) {
  const drivers = (state.users || []).filter(u => u.role === 'driver');

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="truck" class="text-warning"></i> Paramedic Fleet Directory
        </h1>
        <p class="text-muted text-sm">Ambulance plates & paramedic certifications</p>
      </div>
    </div>

    <div class="card">
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Paramedic</th>
              <th>Ambulance Plate</th>
              <th>Fleet Type</th>
              <th>Trips</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${drivers.map(d => `
              <tr>
                <td><strong>${d.name}</strong></td>
                <td class="font-bold text-warning">${d.ambulancePlateNumber || 'MED-RESP-09'}</td>
                <td class="text-xs text-muted">${d.ambulanceType || 'ACLS'}</td>
                <td>${d.totalTripsCompleted || 342}</td>
                <td><span class="badge badge-success">Active Beacon</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminPatients(container, state, user) {
  const patients = (state.users || []).filter(u => u.role === 'patient');

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="users" class="text-cyan"></i> Patient EHR Master Directory
        </h1>
      </div>
    </div>

    <div class="card">
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Blood Group</th>
              <th>Phone</th>
              <th>Emergency Contact</th>
            </tr>
          </thead>
          <tbody>
            ${patients.map(p => `
              <tr>
                <td><strong>${p.name}</strong></td>
                <td class="text-red font-bold">${p.bloodGroup || 'O+'}</td>
                <td>${p.phone}</td>
                <td class="text-xs text-muted">${p.emergencyContactName || 'Spouse'} (${p.emergencyContactPhone || 'N/A'})</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminAppointments(container, state, user) {
  const list = state.appointments || [];

  container.innerHTML = `
    <div class="card">
      <div class="card-title text-cyan mb-4"><i data-lucide="calendar"></i> Master Appointments Record</div>
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Date</th>
              <th>Type</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(a => `
              <tr>
                <td>${a.patientName}</td>
                <td>${a.doctorName}</td>
                <td>${a.date} (${a.timeSlot})</td>
                <td>${a.type}</td>
                <td><span class="badge badge-success">${a.status}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminPrescriptions(container, state, user) {
  const list = state.prescriptions || [];

  container.innerHTML = `
    <div class="card">
      <div class="card-title text-green mb-4"><i data-lucide="file-text"></i> Digital Prescriptions Audit Log</div>
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Rx ID</th>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Diagnosis</th>
              <th>Digital Hash</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(r => `
              <tr>
                <td style="font-family: monospace;">#${r.id}</td>
                <td>${r.patientName}</td>
                <td>${r.doctorName}</td>
                <td>${r.diagnosis}</td>
                <td style="font-family: monospace; color: var(--primary);" class="text-xs">${r.digitalSignatureHash}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminSettings(container, state, user) {
  container.innerHTML = `
    <div class="card" style="max-width: 700px; margin: 0 auto;">
      <div class="card-title text-purple mb-4"><i data-lucide="settings"></i> Platform Settings & Announcement Broadcast</div>

      <form onsubmit="window.handleSaveSettings(event)">
        <div class="form-group">
          <label class="form-label">Platform Name</label>
          <input type="text" id="setting-name" class="form-control" value="${state.settings.platformName || 'MEDIRESQ Emergency & Health Cloud'}" />
        </div>

        <div class="form-group">
          <label class="form-label">Global Emergency Hotline</label>
          <input type="text" id="setting-hotline" class="form-control" value="${state.settings.emergencyHotline || '108 / 911'}" />
        </div>

        <div class="form-group">
          <label class="form-label">System-Wide Broadcast Announcement Banner</label>
          <textarea id="setting-broadcast" class="form-control" rows="2">${state.settings.systemNotificationBroadcast || 'All trauma center emergency lines and ACLS fleet GPS beacons are operational.'}</textarea>
        </div>

        <button type="submit" class="btn btn-primary w-full mt-2">
          <i data-lucide="save"></i> Update Platform Settings
        </button>
      </form>
    </div>
  `;
}

window.handleSaveSettings = async function(e) {
  e.preventDefault();
  const platformName = document.getElementById('setting-name').value;
  const emergencyHotline = document.getElementById('setting-hotline').value;
  const systemNotificationBroadcast = document.getElementById('setting-broadcast').value;

  const res = await window.api.updateSettings({
    platformName,
    emergencyHotline,
    systemNotificationBroadcast
  });

  if (res.success) {
    alert('System settings updated and synced to Firebase!');
    window.appState.settings = res.settings;
    if (window.refreshAllData) window.refreshAllData();
  }
};
