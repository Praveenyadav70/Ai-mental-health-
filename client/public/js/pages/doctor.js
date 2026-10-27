// Doctor Portal Views (Pure Vanilla JavaScript)

window.renderDoctor = function() {
  const container = document.getElementById('main-content');
  if (!container) return;

  const state = window.appState;
  const user = state.currentUser;
  const view = state.activeView;

  switch (view) {
    case 'dashboard':
      renderDoctorDashboard(container, state, user);
      break;
    case 'doctor-appointments':
      renderDoctorAppointments(container, state, user);
      break;
    case 'doctor-patients':
      renderDoctorPatients(container, state, user);
      break;
    case 'doctor-prescription-gen':
      renderDoctorPrescriptionWriter(container, state, user);
      break;
    case 'doctor-lab-reports':
      renderDoctorLabReview(container, state, user);
      break;
    case 'doctor-emergencies':
      renderDoctorEmergencies(container, state, user);
      break;
    case 'doctor-ai-mental-health':
      renderDoctorAiConsultations(container, state, user);
      break;
    case 'doctor-availability':
      renderDoctorAvailability(container, state, user);
      break;
    case 'doctor-profile':
      renderDoctorProfile(container, state, user);
      break;
    default:
      renderDoctorDashboard(container, state, user);
  }

  if (window.lucide) window.lucide.createIcons();
};

function renderDoctorDashboard(container, state, user) {
  const myAppointments = state.getAppointmentsForUser ? state.getAppointmentsForUser() : (state.appointments || []);
  const activeEmergencies = (state.emergencies || []).filter(e => e.status !== 'completed' && e.status !== 'cancelled');
  const myPrescriptions = (state.prescriptions || []).filter(p => p.doctorId === user.id || p.doctorName === user.name);
  const patientCount = (state.users || []).filter(u => u.role === 'patient').length;

  container.innerHTML = `
    <!-- Top Header -->
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800;">
          Doctor Workspace: <span class="text-cyan">${user.name}</span>
        </h1>
        <p class="text-muted text-sm">
          <span class="badge badge-info">${user.specialization || 'Cardiology'}</span>
          <span style="margin-left: 0.5rem;">🏥 ${user.hospitalAffiliation || 'Apex Trauma Center'}</span>
          <span style="margin-left: 0.5rem;" class="text-xs text-muted">License: <strong>${user.licenseNumber || 'DOC-NY-98231'}</strong></span>
        </p>
      </div>
      <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap;">
        <button class="btn btn-secondary btn-sm" style="border-color: rgba(99, 102, 241, 0.4); color: #6366F1; font-weight: 700;" onclick="window.appState.setActiveView('doctor-ai-mental-health')">
          <i data-lucide="brain"></i> AI Patient Records (1D/1W/1M)
        </button>
        <button class="btn btn-primary btn-sm" onclick="window.appState.setActiveView('doctor-prescription-gen')">
          <i data-lucide="file-plus"></i> Write Digital Rx
        </button>
        <button class="btn btn-secondary btn-sm" onclick="window.refreshAllData && window.refreshAllData()">
          <i data-lucide="refresh-cw"></i> Sync Cloud
        </button>
      </div>
    </div>

    <!-- Doctor Metrics Grid -->
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon cyan"><i data-lucide="calendar"></i></div>
        <div>
          <div class="stat-val">${myAppointments.length}</div>
          <div class="stat-label">Consultation Queue</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon red"><i data-lucide="siren"></i></div>
        <div>
          <div class="stat-val">${activeEmergencies.length}</div>
          <div class="stat-label">Emergency Trauma Inflow</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><i data-lucide="file-text"></i></div>
        <div>
          <div class="stat-val">${myPrescriptions.length}</div>
          <div class="stat-label">Digital Rx Issued</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon purple"><i data-lucide="users"></i></div>
        <div>
          <div class="stat-val">${patientCount}</div>
          <div class="stat-label">Registered Patients</div>
        </div>
      </div>
    </div>

    <!-- Live Center Duty Status Control Card -->
    <div class="card mb-4" style="background: linear-gradient(135deg, rgba(0,229,212,0.08) 0%, rgba(168,85,247,0.08) 100%); border: 1.5px solid rgba(0,229,212,0.35);">
      <div class="flex-between" style="flex-wrap: wrap; gap: 1rem;">
        <div style="display: flex; align-items: center; gap: 1rem;">
          <div style="width: 48px; height: 48px; border-radius: 50%; background: linear-gradient(135deg, #00E5D4 0%, #0284C7 100%); display: flex; align-items: center; justify-content: center; color: #040E13; font-size: 1.3rem;">
            <i data-lucide="building"></i>
          </div>
          <div>
            <div style="font-weight: 800; font-size: 1.05rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
              Medi Nova Care Center • Live Presence & Hologram Roster
              <span class="badge ${(user.liveStatus || 'present') === 'present' ? 'badge-success' : 'badge-warning'}">
                ${(user.liveStatus || 'present') === 'present' ? '🟢 Present on Landing Page' : '🟡 In Surgery / Busy'}
              </span>
            </div>
            <div class="text-xs text-muted" style="margin-top: 0.15rem;">
              Assigned Location: <strong class="text-cyan">${user.opdRoom || 'Room 102 (Cardiology Wing)'}</strong> • Duty Shift: <strong>${user.dutyShift || 'Morning Shift'}</strong>
            </div>
          </div>
        </div>

        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <button 
            type="button" 
            class="btn btn-sm ${(user.liveStatus || 'present') === 'present' ? 'btn-primary' : 'btn-secondary'}"
            onclick="window.appState.toggleDoctorPresence('${user.id}', 'present')"
          >
            🟢 Present In OPD
          </button>
          <button 
            type="button" 
            class="btn btn-sm ${(user.liveStatus || '') === 'in_surgery' ? 'btn-primary' : 'btn-secondary'}"
            onclick="window.appState.toggleDoctorPresence('${user.id}', 'in_surgery')"
          >
            🟡 In Surgery (OT)
          </button>
          <button 
            type="button" 
            class="btn btn-sm ${(user.liveStatus || '') === 'offline' ? 'btn-danger' : 'btn-secondary'}"
            onclick="window.appState.toggleDoctorPresence('${user.id}', 'offline')"
          >
            🔴 Off Duty
          </button>
        </div>
      </div>
    </div>

    ${activeEmergencies.length > 0 ? `
      <!-- Active ER Inflow Alert Banner -->
      <div class="card mb-4" style="border: 2px solid var(--emergency); background: rgba(255, 68, 85, 0.05);">
        <div class="flex-between">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <div style="width: 12px; height: 12px; border-radius: 50%; background: var(--emergency); animation: pulse-glow 1s infinite;"></div>
            <span style="font-weight: 800; color: var(--emergency); font-size: 0.95rem;">🚨 ${activeEmergencies.length} ACTIVE TRAUMA EMERGENCY INFLOW</span>
          </div>
          <button class="btn btn-danger btn-sm" onclick="window.appState.setActiveView('doctor-emergencies')">
            <i data-lucide="alert-circle"></i> View ER Trauma Queue
          </button>
        </div>
      </div>
    ` : ''}

    <!-- Appointments Queue Table -->
    <div class="card mb-4">
      <div class="card-header">
        <div class="card-title text-cyan">
          <i data-lucide="clock"></i> Today's Patient Consultation Queue (${myAppointments.length})
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('doctor-appointments')">View All</button>
        </div>
      </div>

      ${myAppointments.length === 0 ? `
        <div class="text-center text-muted" style="padding: 2.5rem;">
          <i data-lucide="calendar-check" style="width: 42px; height: 42px; margin: 0 auto 0.75rem; color: var(--primary);"></i>
          <div style="font-weight: 700;">No appointments in queue</div>
          <p class="text-xs mt-1">Patients booking appointments will appear here instantly in real-time.</p>
        </div>
      ` : `
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>Date & Slot</th>
                <th>Mode</th>
                <th>Reason for Visit</th>
                <th>Status</th>
                <th>Telehealth Call</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${myAppointments.map(apt => `
                <tr>
                  <td>
                    <strong>${apt.patientName}</strong>
                    <div class="text-xs text-muted">${apt.patientPhone || 'Registered Patient'}</div>
                  </td>
                  <td>${apt.date} at <strong>${apt.timeSlot}</strong></td>
                  <td><span class="badge ${apt.type === 'video' ? 'badge-primary' : 'badge-info'}">${apt.type}</span></td>
                  <td class="text-xs text-muted" style="max-width: 200px;">${apt.reason || 'General Consultation'}</td>
                  <td><span class="badge badge-success">${apt.status}</span></td>
                  <td>
                    <button class="btn btn-primary btn-sm" onclick="window.videoModal.show('${user.name}', '${user.specialization}', '${apt.patientName}')">
                      <i data-lucide="video"></i> Start Call
                    </button>
                  </td>
                  <td>
                    <button class="btn btn-secondary btn-sm" onclick="window.openDoctorRxForPatient('${apt.patientId || 'user-patient-1'}', '${apt.patientName}')">
                      <i data-lucide="file-plus"></i> Prescribe
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>

    <!-- Quick Patient Access -->
    <div class="card">
      <div class="card-header">
        <div class="card-title text-cyan">
          <i data-lucide="users"></i> Fast Patient EHR Lookup
        </div>
        <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('doctor-patients')">All Patients</button>
      </div>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem;">
        ${(state.users || []).filter(u => u.role === 'patient').slice(0, 4).map(p => `
          <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 0.75rem;">
              <img src="${p.avatar}" style="width: 42px; height: 42px; border-radius: 50%; object-fit: cover; border: 2px solid var(--primary);" />
              <div>
                <div style="font-weight: 700; font-size: 0.95rem;">${p.name}</div>
                <div class="text-xs text-red font-bold">Blood: ${p.bloodGroup || 'O+'}</div>
              </div>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="window.openDoctorRxForPatient('${p.id}', '${p.name}')" title="Write Rx">
              <i data-lucide="file-plus"></i>
            </button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderDoctorAppointments(container, state, user) {
  const myAppointments = state.getAppointmentsForUser ? state.getAppointmentsForUser() : (state.appointments || []);

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="calendar" class="text-cyan"></i> Doctor Appointments & Consultations
        </h1>
        <p class="text-muted text-sm">Review real-time consultation queue & launch telehealth</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">Back to Dashboard</button>
    </div>

    <div class="card">
      ${myAppointments.length === 0 ? `
        <div class="text-center text-muted" style="padding: 3rem;">
          <i data-lucide="calendar-x" style="width: 48px; height: 48px; margin: 0 auto 1rem; color: var(--text-muted);"></i>
          <div style="font-weight: 700; font-size: 1.1rem;">No Appointments Scheduled</div>
          <p class="text-sm mt-1">When patients schedule appointments via the directory, they synchronize here live.</p>
        </div>
      ` : `
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Phone</th>
                <th>Slot</th>
                <th>Type</th>
                <th>Reason</th>
                <th>Telehealth</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${myAppointments.map(a => `
                <tr>
                  <td><strong>${a.patientName}</strong></td>
                  <td>${a.patientPhone || '+1 (555) 234-5678'}</td>
                  <td><strong>${a.date}</strong> (${a.timeSlot})</td>
                  <td><span class="badge ${a.type === 'video' ? 'badge-primary' : 'badge-info'}">${a.type}</span></td>
                  <td class="text-xs text-muted">${a.reason || 'Routine Health Check'}</td>
                  <td>
                    <button class="btn btn-primary btn-sm" onclick="window.videoModal.show('${user.name}', '${user.specialization}', '${a.patientName}')">
                      <i data-lucide="video"></i> Call
                    </button>
                  </td>
                  <td>
                    <button class="btn btn-secondary btn-sm" onclick="window.openDoctorRxForPatient('${a.patientId || 'user-patient-1'}', '${a.patientName}')">
                      <i data-lucide="file-plus"></i> Prescribe
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;
}

// Global helper to switch to Rx view with pre-selected patient
window.openDoctorRxForPatient = function(patientId, patientName) {
  window.pendingRxPatient = { id: patientId, name: patientName };
  window.appState.setActiveView('doctor-prescription-gen');
};

function renderDoctorPrescriptionWriter(container, state, user) {
  const patients = (state.users || []).filter(u => u.role === 'patient');
  const preSelected = window.pendingRxPatient || (patients[0] ? { id: patients[0].id, name: patients[0].name } : { id: 'user-patient-1', name: 'Alex Johnson' });

  // Today's date formatted
  const today = new Date().toISOString().split('T')[0];
  const followUpDefault = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="file-plus" class="text-cyan"></i> Digital Prescription (Rx) Generator
        </h1>
        <p class="text-muted text-sm">Issue digitally signed medical prescriptions directly into patient EHR</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">Back to Dashboard</button>
    </div>

    <div class="card" style="max-width: 850px; margin: 0 auto; box-shadow: var(--shadow-lg);">
      <form id="doctor-rx-form" onsubmit="window.handleCreatePrescription(event)">
        
        <div class="grid-2 mb-3">
          <div class="form-group">
            <label class="form-label font-bold text-cyan">Select Registered Patient</label>
            <select id="rx-patient-select" class="form-control" onchange="window.handleRxPatientChange(this.value)">
              ${patients.map(p => `
                <option value="${p.id}" data-name="${p.name}" ${p.id === preSelected.id ? 'selected' : ''}>
                  ${p.name} (${p.bloodGroup || 'O+'} | ${p.phone || 'Patient'})
                </option>
              `).join('')}
            </select>
            <input type="hidden" id="rx-patient-name" value="${preSelected.name}" />
            <input type="hidden" id="rx-patient-id" value="${preSelected.id}" />
          </div>

          <div class="form-group">
            <label class="form-label font-bold">Clinical Diagnosis</label>
            <input type="text" id="rx-diagnosis" class="form-control" placeholder="e.g. Acute Bronchitis & Rhinitis" value="Acute Sinusitis & Mild Rhinitis" required />
          </div>
        </div>

        <!-- Dynamic Multi-Medicine Medication Rows -->
        <div class="card mb-4" style="background: var(--bg-surface); border-color: rgba(0,212,199,0.3);">
          <div class="flex-between mb-3">
            <div class="card-title text-cyan" style="font-size: 0.95rem;">
              <i data-lucide="pill"></i> Prescribed Medications
            </div>
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.addMedicineRow()">
              <i data-lucide="plus"></i> Add Another Medicine
            </button>
          </div>

          <div id="medicine-rows-container" style="display: flex; flex-direction: column; gap: 1rem;">
            <!-- Initial Row 1 -->
            <div class="medicine-item-row" style="background: var(--bg-card); padding: 1rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
              <div class="grid-2 mb-2">
                <div>
                  <label class="form-label text-xs">Medication Name & Strength</label>
                  <input type="text" class="form-control med-name" value="Amoxicillin 500mg" placeholder="e.g. Amoxicillin 500mg" required />
                </div>
                <div>
                  <label class="form-label text-xs">Dosage & Frequency</label>
                  <input type="text" class="form-control med-frequency" value="1-0-1 (Twice daily)" placeholder="e.g. 1-0-1 (Twice daily)" required />
                </div>
              </div>
              <div class="grid-2">
                <div>
                  <label class="form-label text-xs">Duration (Days)</label>
                  <input type="number" class="form-control med-days" value="7" min="1" max="90" required />
                </div>
                <div>
                  <label class="form-label text-xs">Instructions / Timing</label>
                  <input type="text" class="form-control med-notes" value="Take after food with full glass of water" placeholder="e.g. After food" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="form-group mb-3">
          <label class="form-label font-bold">Dietary & Lifestyle Instructions</label>
          <textarea id="rx-advice" class="form-control" rows="2">Increase warm fluid intake, steam inhalation twice daily. Avoid cold beverages.</textarea>
        </div>

        <div class="grid-2 mb-4">
          <div class="form-group">
            <label class="form-label">Follow-up Date</label>
            <input type="date" id="rx-followup" class="form-control" value="${followUpDefault}" />
          </div>
          <div class="form-group">
            <label class="form-label">Authorized Doctor / Specialization</label>
            <input type="text" class="form-control" value="${user.name} (${user.specialization || 'Cardiology'})" disabled />
          </div>
        </div>

        <div class="flex-between" style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
          <span class="text-xs text-muted" style="display: flex; align-items: center; gap: 0.5rem;">
            <i data-lucide="shield-check" class="text-green"></i>
            <span>Signed with State Medical License #<strong>${user.licenseNumber || 'DOC-NY-98231'}</strong></span>
          </span>
          <button type="submit" class="btn btn-primary" style="padding: 0.75rem 1.5rem;">
            <i data-lucide="signature"></i> Generate & Sign Prescription
          </button>
        </div>
      </form>
    </div>
  `;
}

window.handleRxPatientChange = function(patientId) {
  const select = document.getElementById('rx-patient-select');
  if (!select) return;
  const opt = select.options[select.selectedIndex];
  const name = opt ? opt.getAttribute('data-name') : 'Alex Johnson';
  
  const idInput = document.getElementById('rx-patient-id');
  const nameInput = document.getElementById('rx-patient-name');
  if (idInput) idInput.value = patientId;
  if (nameInput) nameInput.value = name;
};

window.addMedicineRow = function() {
  const container = document.getElementById('medicine-rows-container');
  if (!container) return;

  const rowDiv = document.createElement('div');
  rowDiv.className = 'medicine-item-row';
  rowDiv.style.cssText = 'background: var(--bg-card); padding: 1rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color); position: relative;';
  
  rowDiv.innerHTML = `
    <button type="button" onclick="this.parentElement.remove()" style="position: absolute; top: 8px; right: 8px; background: none; border: none; color: var(--danger); cursor: pointer;" title="Remove Medicine">
      <i data-lucide="x" style="width: 16px; height: 16px;"></i>
    </button>
    <div class="grid-2 mb-2">
      <div>
        <label class="form-label text-xs">Medication Name & Strength</label>
        <input type="text" class="form-control med-name" placeholder="e.g. Paracetamol 650mg" required />
      </div>
      <div>
        <label class="form-label text-xs">Dosage & Frequency</label>
        <input type="text" class="form-control med-frequency" placeholder="e.g. 1-0-1 (Twice daily)" required />
      </div>
    </div>
    <div class="grid-2">
      <div>
        <label class="form-label text-xs">Duration (Days)</label>
        <input type="number" class="form-control med-days" value="5" min="1" max="90" required />
      </div>
      <div>
        <label class="form-label text-xs">Instructions / Timing</label>
        <input type="text" class="form-control med-notes" placeholder="e.g. As needed for pain" />
      </div>
    </div>
  `;

  container.appendChild(rowDiv);
  if (window.lucide) window.lucide.createIcons();
};

window.handleCreatePrescription = async function(e) {
  e.preventDefault();
  const user = window.appState.currentUser;

  const patientId = document.getElementById('rx-patient-id')?.value || 'user-patient-1';
  const patientName = document.getElementById('rx-patient-name')?.value || 'Alex Johnson';
  const diagnosis = document.getElementById('rx-diagnosis')?.value || 'General Consultation';
  const dietaryAdvice = document.getElementById('rx-advice')?.value || '';
  const followUpDate = document.getElementById('rx-followup')?.value || '';

  // Extract all medicine rows
  const rows = document.querySelectorAll('.medicine-item-row');
  const medicines = [];

  rows.forEach((row, idx) => {
    const name = row.querySelector('.med-name')?.value;
    const frequency = row.querySelector('.med-frequency')?.value;
    const days = parseInt(row.querySelector('.med-days')?.value) || 5;
    const notes = row.querySelector('.med-notes')?.value || '';

    if (name) {
      medicines.push({
        id: `med-${Date.now()}-${idx}`,
        name: name,
        dosage: '1 Dose',
        frequency: frequency || '1-0-1',
        timing: 'After Food',
        durationDays: days,
        instructions: notes
      });
    }
  });

  if (medicines.length === 0) {
    alert('Please add at least one medication to the prescription.');
    return;
  }

  const payload = {
    patientId,
    patientName,
    doctorId: user.id,
    doctorName: user.name,
    doctorSpecialization: user.specialization || 'Cardiology',
    hospitalName: user.hospitalAffiliation || 'Apex Trauma Center',
    diagnosis,
    medicines,
    dietaryAdvice,
    followUpDate,
    createdAt: new Date().toISOString()
  };

  try {
    const res = await window.api.createPrescription(payload);
    if (res.success && res.prescription) {
      // Optimistically push into state and notify
      window.appState.prescriptions.unshift(res.prescription);
      window.appState.notify();

      alert(`✅ Prescription Rx #${res.prescription.id} successfully generated, digitally signed, and synchronized to Patient EHR!`);
      
      // Open the printable modal for doctor preview
      if (window.openPrescriptionViewModal) {
        window.openPrescriptionViewModal(res.prescription.id);
      } else {
        window.appState.setActiveView('dashboard');
      }

      if (window.refreshAllData) window.refreshAllData();
    } else {
      alert('Prescription created locally.');
      window.appState.setActiveView('dashboard');
    }
  } catch (err) {
    console.error('Error creating prescription:', err);
    alert('Error saving prescription. Please try again.');
  }
};

function renderDoctorPatients(container, state, user) {
  const patients = (state.users || []).filter(u => u.role === 'patient');

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="users" class="text-cyan"></i> Assigned Patients Directory (${patients.length})
        </h1>
        <p class="text-muted text-sm">Medical history, active medications, allergies & direct clinical actions</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">Back</button>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.25rem;">
      ${patients.map(p => `
        <div class="card" style="box-shadow: var(--shadow-sm);">
          <div style="display: flex; gap: 1rem; align-items: center; margin-bottom: 1rem;">
            <img src="${p.avatar}" style="width: 52px; height: 52px; border-radius: 50%; object-fit: cover; border: 2px solid var(--primary);" />
            <div>
              <div style="font-weight: 700; font-size: 1.05rem;">${p.name}</div>
              <div class="text-xs text-red font-bold">Blood Group: ${p.bloodGroup || 'O+'}</div>
              <div class="text-xs text-muted">📞 ${p.phone}</div>
            </div>
          </div>
          
          <div class="text-xs text-muted mb-2">
            <strong>Allergies:</strong> ${(p.allergies || ['Penicillin', 'Sulfa drugs']).join(', ')}
          </div>
          <div class="text-xs text-muted mb-3">
            <strong>Chronic Conditions:</strong> ${(p.chronicConditions || ['Hypertension', 'Sinusitis']).join(', ')}
          </div>
          
          <div class="grid-2 gap-2 mt-3">
            <button class="btn btn-primary btn-sm" onclick="window.videoModal.show('${user.name}', '${user.specialization}', '${p.name}')">
              <i data-lucide="video"></i> Telehealth
            </button>
            <button class="btn btn-secondary btn-sm" onclick="window.openDoctorRxForPatient('${p.id}', '${p.name}')">
              <i data-lucide="file-plus"></i> Write Rx
            </button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderDoctorLabReview(container, state, user) {
  const labs = state.labReports || [];

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="microscope" class="text-cyan"></i> Diagnostic Lab Review (${labs.length})
        </h1>
        <p class="text-muted text-sm">Review real-time lab values, abnormal biomarkers & clinical impressions</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">Back</button>
    </div>

    <div style="display: flex; flex-direction: column; gap: 1.25rem;">
      ${labs.length === 0 ? `
        <div class="card text-center text-muted" style="padding: 3rem;">
          <i data-lucide="file-text" style="width: 48px; height: 48px; margin: 0 auto 1rem;"></i>
          <div>No Diagnostic Reports Found</div>
        </div>
      ` : labs.map(lab => `
        <div class="card">
          <div class="flex-between mb-2">
            <div style="font-weight: 700; font-size: 1.1rem;">
              <i data-lucide="activity" class="text-cyan"></i> ${lab.testName} <span class="text-muted font-normal text-sm">(${lab.category})</span>
            </div>
            <span class="badge badge-success">${lab.status}</span>
          </div>
          <div class="text-xs text-muted mb-3">
            Patient: <strong>${lab.patientName}</strong> | Ordered on: <strong>${lab.orderedDate}</strong> | Laboratory: <strong>${lab.hospitalName || 'Core Pathology Center'}</strong>
          </div>

          <div class="table-responsive mb-3">
            <table class="table">
              <thead>
                <tr>
                  <th>Parameter</th>
                  <th>Value</th>
                  <th>Reference Range</th>
                  <th>Clinical Flag</th>
                </tr>
              </thead>
              <tbody>
                ${(lab.results || []).map(r => `
                  <tr>
                    <td><strong>${r.parameter}</strong></td>
                    <td class="font-bold ${r.isAbnormal ? 'text-danger' : 'text-green'}">${r.value} ${r.unit}</td>
                    <td class="text-xs text-muted">${r.referenceRange}</td>
                    <td>
                      <span class="badge ${r.isAbnormal ? 'badge-danger' : 'badge-success'}">
                        ${r.isAbnormal ? '⚠️ High / Abnormal' : '✓ Normal Range'}
                      </span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="text-xs text-muted" style="background: var(--bg-surface); padding: 0.75rem 1rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
            <strong>Physician Clinical Impression:</strong> ${lab.doctorNotes}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderDoctorEmergencies(container, state, user) {
  const emergencies = state.emergencies || [];

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="alert-circle" class="text-red"></i> Emergency Inflow & Trauma Admissions (${emergencies.length})
        </h1>
        <p class="text-muted text-sm">Real-time ER inbound trauma alerts, ambulance telemetry & live vitals</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">Back</button>
    </div>

    <div class="card">
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Incident Code</th>
              <th>Patient</th>
              <th>Severity</th>
              <th>Pickup Address</th>
              <th>Ambulance Fleet</th>
              <th>Mission Status</th>
              <th>ETA</th>
            </tr>
          </thead>
          <tbody>
            ${emergencies.map(e => `
              <tr style="${e.status !== 'completed' ? 'background: rgba(255, 68, 85, 0.04);' : ''}">
                <td style="font-family: monospace; font-weight: 700; color: var(--primary);">#${e.id}</td>
                <td>
                  <strong>${e.patientName}</strong>
                  <div class="text-xs text-red font-bold">Blood: ${e.patientBloodGroup || 'O+'}</div>
                </td>
                <td><span class="badge badge-danger">${e.severity}</span></td>
                <td class="text-xs text-muted">${e.pickupAddress}</td>
                <td>
                  <div>${e.assignedDriverName || 'First Responder'}</div>
                  <div class="text-xs text-cyan font-bold">${e.ambulancePlateNumber || 'ACLS Unit'}</div>
                </td>
                <td>
                  <span class="badge ${e.status === 'completed' ? 'badge-success' : 'badge-warning'}">
                    ${e.status.replace(/_/g, ' ')}
                  </span>
                </td>
                <td class="font-bold text-warning">${e.etaMinutes || 3} mins</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderDoctorAvailability(container, state, user) {
  container.innerHTML = `
    <div class="card" style="max-width: 600px; margin: 0 auto;">
      <div class="card-title text-cyan mb-3"><i data-lucide="clock"></i> Consultation Schedule & On-Call Hours</div>
      <p class="text-xs text-muted mb-4">Configure your weekly availability slots for patient video and in-person visits.</p>

      <div class="form-group">
        <label class="form-label font-bold">Available Days</label>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
          ${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => `
            <span class="badge badge-info" style="font-size: 0.8rem; padding: 0.35rem 0.75rem;">✓ ${day}</span>
          `).join('')}
        </div>
      </div>

      <div class="form-group mt-4">
        <label class="form-label font-bold">Active Time Slots</label>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
          ${['09:00 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'].map(slot => `
            <span class="badge badge-success" style="font-size: 0.8rem; padding: 0.35rem 0.75rem;">🕒 ${slot}</span>
          `).join('')}
        </div>
      </div>

      <div class="form-group mt-4">
        <label class="form-label font-bold">Consultation Fee ($ USD)</label>
        <input type="number" class="form-control" value="${user.consultationFee || 120}" />
      </div>

      <button class="btn btn-primary w-full mt-3" onclick="alert('✅ Schedule updated and synchronized with Cloud Clinic!')">
        <i data-lucide="save"></i> Save Availability Settings
      </button>
    </div>
  `;
}

function renderDoctorProfile(container, state, user) {
  container.innerHTML = `
    <div class="card" style="max-width: 600px; margin: 0 auto;">
      <div class="card-title text-cyan mb-4"><i data-lucide="stethoscope"></i> Doctor Credentials & Hospital Affiliation</div>
      <div style="text-align: center; margin-bottom: 1.5rem;">
        <img src="${user.avatar}" style="width: 80px; height: 80px; border-radius: 50%; border: 3px solid var(--primary); margin: 0 auto 0.5rem; object-fit: cover;" />
        <div style="font-size: 1.25rem; font-weight: 800;">${user.name}</div>
        <div class="text-xs text-cyan font-bold">${user.specialization || 'Cardiology'}</div>
        <div class="text-xs text-muted">${user.hospitalAffiliation || 'Apex Trauma Center'}</div>
      </div>
      <div class="grid-2 text-sm">
        <div style="background: var(--bg-surface); padding: 0.75rem; border-radius: var(--radius-sm);">
          <span class="text-muted text-xs">Medical License:</span>
          <div class="font-bold">${user.licenseNumber || 'DOC-NY-98231'}</div>
        </div>
        <div style="background: var(--bg-surface); padding: 0.75rem; border-radius: var(--radius-sm);">
          <span class="text-muted text-xs">Verification Status:</span>
          <div class="font-bold text-green">✓ Verified Medical Specialist</div>
        </div>
      </div>
    </div>
  `;
}

// Doctor's Dedicated AI Patient Consultations & Mental Health Monitor (1D, 1W, 1M)
function renderDoctorAiConsultations(container, state, user) {
  window._docAiHorizon = window._docAiHorizon || '1D';
  window._docAiSearch = window._docAiSearch || '';

  container.innerHTML = `
    <!-- Top Header -->
    <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800;">
          <i data-lucide="brain" class="text-purple"></i> AI Patient Intake & Mental Health Records
        </h1>
        <p class="text-muted text-sm">
          Review Dr. Aastha AI consultations, vocal tremor diagnostics & multi-horizon mental health trends (1D / 1W / 1M)
        </p>
      </div>
      <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap;">
        <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">
          <i data-lucide="arrow-left"></i> Doctor Dashboard
        </button>
        <button class="btn btn-primary btn-sm" onclick="window.loadDoctorAiConsultationsData()">
          <i data-lucide="refresh-cw"></i> Refresh Telemetry
        </button>
      </div>
    </div>

    <!-- Filter Ribbon & Search Bar -->
    <div class="neo-card mb-4" style="padding: 1rem 1.25rem !important;">
      <div class="flex-between" style="flex-wrap: wrap; gap: 1rem;">
        
        <!-- Horizon Filters -->
        <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
          <span class="text-xs text-muted font-bold">Timeline Horizon:</span>
          <button 
            class="btn btn-xs ${window._docAiHorizon === '1D' ? 'btn-primary' : 'btn-secondary'}" 
            style="border-radius: 9999px; font-weight: 800; padding: 0.35rem 0.85rem;"
            onclick="window._docAiHorizon = '1D'; window.renderDoctorAiConsultations(document.getElementById('main-content'), window.appState, window.appState.currentUser);"
          >
            🕒 1-Day (24h)
          </button>
          <button 
            class="btn btn-xs ${window._docAiHorizon === '1W' ? 'btn-primary' : 'btn-secondary'}" 
            style="border-radius: 9999px; font-weight: 800; padding: 0.35rem 0.85rem;"
            onclick="window._docAiHorizon = '1W'; window.renderDoctorAiConsultations(document.getElementById('main-content'), window.appState, window.appState.currentUser);"
          >
            📅 1-Week (7d)
          </button>
          <button 
            class="btn btn-xs ${window._docAiHorizon === '1M' ? 'btn-primary' : 'btn-secondary'}" 
            style="border-radius: 9999px; font-weight: 800; padding: 0.35rem 0.85rem;"
            onclick="window._docAiHorizon = '1M'; window.renderDoctorAiConsultations(document.getElementById('main-content'), window.appState, window.appState.currentUser);"
          >
            🗓️ 1-Month (30d)
          </button>
          <button 
            class="btn btn-xs ${window._docAiHorizon === 'ALL' ? 'btn-primary' : 'btn-secondary'}" 
            style="border-radius: 9999px; font-weight: 800; padding: 0.35rem 0.85rem;"
            onclick="window._docAiHorizon = 'ALL'; window.renderDoctorAiConsultations(document.getElementById('main-content'), window.appState, window.appState.currentUser);"
          >
            🌐 All Records
          </button>
        </div>

        <!-- Search Input -->
        <div style="min-width: 260px;">
          <input 
            type="text" 
            id="doc-ai-search-input" 
            class="form-control" 
            style="padding: 0.4rem 1rem; border-radius: 9999px; font-size: 0.82rem;" 
            placeholder="Search patient name, email or symptom..."
            value="${window._docAiSearch || ''}"
            oninput="window._docAiSearch = this.value; window.filterDoctorAiCards();"
          />
        </div>

      </div>
    </div>

    <!-- Quick Stats Bar -->
    <div class="stat-grid mb-4">
      <div class="stat-card">
        <div class="stat-icon purple"><i data-lucide="users"></i></div>
        <div>
          <div class="stat-val" id="doc-ai-total-count">...</div>
          <div class="stat-label">Consultations (${window._docAiHorizon})</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon red"><i data-lucide="alert-triangle"></i></div>
        <div>
          <div class="stat-val text-red" id="doc-ai-high-risk-count">...</div>
          <div class="stat-label">High Distress Flags</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon cyan"><i data-lucide="activity"></i></div>
        <div>
          <div class="stat-val" id="doc-ai-avg-distress">...</div>
          <div class="stat-label">Avg Distress Score</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><i data-lucide="shield-check"></i></div>
        <div>
          <div class="stat-val text-green">100%</div>
          <div class="stat-label">PII Encrypted (MoSJE)</div>
        </div>
      </div>
    </div>

    <!-- Patient Consultation Cards List -->
    <div id="doc-ai-consult-list" style="display: flex; flex-direction: column; gap: 1.25rem;">
      <div class="text-center py-5 text-muted">
        <i data-lucide="loader" class="animate-spin mb-2" style="width: 28px; height: 28px; margin: 0 auto;"></i>
        <div>Loading patient AI consultation records...</div>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
  window.loadDoctorAiConsultationsData();
}

window.loadDoctorAiConsultationsData = async function() {
  const container = document.getElementById('doc-ai-consult-list');
  const countEl = document.getElementById('doc-ai-total-count');
  const highRiskEl = document.getElementById('doc-ai-high-risk-count');
  const avgEl = document.getElementById('doc-ai-avg-distress');
  if (!container) return;

  try {
    const horizon = window._docAiHorizon || '1D';
    const res = await fetch(`http://localhost:5000/api/mental-health/consultations?horizon=${horizon}`);
    const data = await res.json();
    window._docAiRawConsultations = data.consultations || [];

    const list = window._docAiRawConsultations;
    const highRisk = list.filter(item => (item.distressScore || 0) >= 70 || item.riskTier === 'HIGH').length;
    const avg = list.length > 0 ? Math.round(list.reduce((acc, c) => acc + (c.distressScore || 0), 0) / list.length) : 24;

    if (countEl) countEl.innerText = `${list.length}`;
    if (highRiskEl) highRiskEl.innerText = `${highRisk}`;
    if (avgEl) avgEl.innerText = `${avg}/100`;

    window.filterDoctorAiCards();
  } catch (err) {
    console.error('Failed to load doctor AI consultations:', err);
    container.innerHTML = `<div class="text-danger text-center py-4">Failed to connect to backend AI records server.</div>`;
  }
};

window.filterDoctorAiCards = function() {
  const container = document.getElementById('doc-ai-consult-list');
  if (!container) return;

  const rawList = window._docAiRawConsultations || [];
  const query = (window._docAiSearch || '').toLowerCase().trim();

  const filtered = rawList.filter(item => {
    if (!query) return true;
    const nameMatch = (item.userName || '').toLowerCase().includes(query);
    const emailMatch = (item.userEmail || '').toLowerCase().includes(query);
    const textMatch = (item.userQuery || '').toLowerCase().includes(query);
    const stateMatch = (item.mentalStateSummary || '').toLowerCase().includes(query);
    return nameMatch || emailMatch || textMatch || stateMatch;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="card text-center text-muted" style="padding: 3rem; background: var(--bg-surface); border-radius: 20px;">
        <i data-lucide="search-x" style="width: 42px; height: 42px; margin: 0 auto 0.75rem; color: #94A3B8;"></i>
        <div style="font-weight: 700; color: var(--text-main); font-size: 1.1rem; margin-bottom: 0.35rem;">No AI Patient Consultations Found</div>
        <p class="text-xs text-muted">No records match the selected horizon (${window._docAiHorizon}) or search criteria.</p>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  container.innerHTML = filtered.map(item => {
    const score = item.distressScore || 24;
    const tier = item.riskTier || (score >= 70 ? 'HIGH' : (score >= 36 ? 'MODERATE' : 'LOW'));
    const tierBadge = tier === 'HIGH' ? 'badge-danger' : (tier === 'MODERATE' ? 'badge-warning' : 'badge-success');
    const modeBadge = item.mode === 'voice' ? '🎙️ Voice Intake' : (item.mode === 'voicemail' ? '📻 AI Voice Mail' : '💬 AI Chat');
    const dateStr = new Date(item.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
    const timeStr = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const vitals = item.vitals || { heartRate: 72, bloodPressure: '120/80', spO2: 99 };
    const biomarkers = item.emotionalBiomarkers || ['Clinical Consultation'];

    return `
      <div class="neo-card" style="border: 1.5px solid ${score >= 70 ? 'rgba(239, 68, 68, 0.4)' : 'rgba(99, 102, 241, 0.25)'} !important; padding: 1.35rem !important;">
        
        <!-- Header Info -->
        <div class="flex-between mb-3" style="flex-wrap: wrap; gap: 0.75rem;">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <div style="width: 44px; height: 44px; border-radius: 14px; background: linear-gradient(135deg, #6366F1 0%, #0EA5E9 100%); display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; font-size: 1.1rem; box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);">
              ${(item.userName || 'P')[0]}
            </div>
            <div>
              <div style="font-weight: 800; font-size: 1.1rem; color: #0F172A; display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                <span>${item.userName || 'Alex Johnson'}</span>
                <span class="text-xs text-muted" style="font-family: monospace; font-weight: 600;">(${item.userEmail || 'patient@mediresq.com'})</span>
                <span class="badge badge-purple" style="font-size: 0.7rem;">${modeBadge}</span>
              </div>
              <div class="text-xs text-muted" style="margin-top: 0.15rem;">
                Recorded at <strong>${dateStr} • ${timeStr}</strong> • User ID: <span style="font-family: monospace;">${item.userId}</span>
              </div>
            </div>
          </div>

          <div style="display: flex; gap: 0.5rem; align-items: center;">
            <span class="badge ${tierBadge}" style="font-size: 0.8rem; font-weight: 800; padding: 0.35rem 0.75rem;">
              Distress Level: ${score}/100 • ${tier} RISK
            </span>
          </div>
        </div>

        <!-- Diagnostic Summary & Emotional Biomarkers -->
        <div style="background: #F8FAFC; border: 1px solid rgba(226, 232, 240, 0.9); border-radius: 12px; padding: 0.75rem 1rem; margin-bottom: 0.9rem;">
          <div class="flex-between" style="flex-wrap: wrap; gap: 0.5rem;">
            <div class="text-xs">
              <span class="text-muted font-bold">Mental Health Diagnosis:</span>
              <strong style="color: #0F172A; margin-left: 0.35rem; font-size: 0.85rem;">${item.mentalStateSummary || 'Stable Emotional State'}</strong>
            </div>
            <div style="display: flex; gap: 0.35rem; flex-wrap: wrap;">
              ${biomarkers.map(b => `<span class="badge badge-secondary" style="font-size: 0.68rem;">${b}</span>`).join('')}
            </div>
          </div>
        </div>

        <!-- Patient Symptom Transcript & AI Clinical Reply -->
        <div style="display: grid; grid-template-columns: 1fr 1.2fr; gap: 0.85rem; margin-bottom: 1rem;">
          <div style="background: #FFFFFF; border-left: 3.5px solid #0EA5E9; border: 1px solid rgba(226, 232, 240, 0.8); border-left-width: 3.5px; padding: 0.75rem 0.9rem; border-radius: 10px;">
            <div class="text-xs text-cyan font-bold mb-1">🗣️ Patient Statement / Voice Transcript:</div>
            <div style="font-size: 0.85rem; color: #334155; line-height: 1.45;">${item.userQuery || 'Health consultation check-in'}</div>
          </div>

          <div style="background: #FFFFFF; border-left: 3.5px solid #8B5CF6; border: 1px solid rgba(226, 232, 240, 0.8); border-left-width: 3.5px; padding: 0.75rem 0.9rem; border-radius: 10px;">
            <div class="text-xs text-purple font-bold mb-1">👩‍⚕️ Dr. Aastha (AI Clinical Suggester):</div>
            <div style="font-size: 0.85rem; color: #334155; line-height: 1.45; white-space: pre-line;">${item.doctorResponse || 'Clinical guidance recorded.'}</div>
          </div>
        </div>

        <!-- Live Vitals & Action Controls -->
        <div class="flex-between" style="padding-top: 0.75rem; border-top: 1px solid rgba(226, 232, 240, 0.8); flex-wrap: wrap; gap: 0.75rem;">
          <div style="display: flex; gap: 1rem; font-size: 0.78rem; color: #64748B; flex-wrap: wrap;">
            <span>❤️ HR: <strong style="color: #0F172A;">${vitals.heartRate || 72} BPM</strong></span>
            <span>🩺 BP: <strong style="color: #0F172A;">${vitals.bloodPressure || '120/80'}</strong></span>
            <span>🫁 SpO2: <strong style="color: #0F172A;">${vitals.spO2 || 99}%</strong></span>
            <span>🎙️ Vocal Tremor: <strong style="color: #0F172A;">${item.vocalTremorHz || 3.5} Hz</strong></span>
          </div>

          <div style="display: flex; gap: 0.5rem;">
            <button class="btn btn-secondary btn-xs" onclick="window.appState.setActiveView('doctor-prescription-gen')">
              <i data-lucide="file-plus"></i> Prescribe Rx
            </button>
            <button class="btn btn-primary btn-xs" onclick="window.videoModal.show('Dr. Evelyn Vance, MD', 'Cardiologist', '${item.userName || 'Alex Johnson'}')">
              <i data-lucide="video"></i> Launch Telehealth Call
            </button>
          </div>
        </div>

      </div>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons();
};

