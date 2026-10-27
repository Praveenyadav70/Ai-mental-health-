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
  const myAppointments = (state.appointments || []).filter(a => a.doctorId === user.id) || state.appointments;
  const activeEmergencies = (state.emergencies || []).filter(e => e.status !== 'completed');

  container.innerHTML = `
    <!-- Top Header -->
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800;">
          Doctor Workspace: <span class="text-cyan">${user.name}</span>
        </h1>
        <p class="text-muted text-sm">${user.specialization || 'Cardiology'} | ${user.hospitalAffiliation || 'Apex Trauma Center'}</p>
      </div>
      <div style="display: flex; gap: 0.75rem;">
        <button class="btn btn-primary btn-sm" onclick="window.appState.setActiveView('doctor-prescription-gen')">
          <i data-lucide="file-plus"></i> Write Digital Rx
        </button>
      </div>
    </div>

    <!-- Doctor Metrics Grid -->
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon cyan"><i data-lucide="calendar"></i></div>
        <div>
          <div class="stat-val">${myAppointments.length}</div>
          <div class="stat-label">Total Appointments</div>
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
        <div class="stat-icon green"><i data-lucide="dollar-sign"></i></div>
        <div>
          <div class="stat-val">$${myAppointments.length * (user.consultationFee || 120)}</div>
          <div class="stat-label">Consultation Revenue</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon purple"><i data-lucide="star"></i></div>
        <div>
          <div class="stat-val">${user.rating || 4.9} ★</div>
          <div class="stat-label">Doctor Rating</div>
        </div>
      </div>
    </div>

    <!-- Appointments Queue Table -->
    <div class="card mb-4">
      <div class="card-header">
        <div class="card-title text-cyan">
          <i data-lucide="clock"></i> Today's Patient Consultation Queue
        </div>
        <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('doctor-appointments')">All Appointments</button>
      </div>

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
                <td><strong>${apt.patientName}</strong></td>
                <td>${apt.date} at ${apt.timeSlot}</td>
                <td><span class="badge badge-info">${apt.type}</span></td>
                <td class="text-xs text-muted">${apt.reason}</td>
                <td><span class="badge badge-success">${apt.status}</span></td>
                <td>
                  <button class="btn btn-primary btn-sm" onclick="window.videoModal.show('${user.name}', '${user.specialization}', '${apt.patientName}')">
                    <i data-lucide="video"></i> Start Call
                  </button>
                </td>
                <td>
                  <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('doctor-prescription-gen')">
                    <i data-lucide="file-text"></i> Prescribe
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

function renderDoctorAppointments(container, state, user) {
  const myAppointments = state.appointments || [];

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="calendar" class="text-cyan"></i> Doctor Appointments & Consultations
        </h1>
        <p class="text-muted text-sm">Review consultation queue & launch telehealth</p>
      </div>
    </div>

    <div class="card">
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Phone</th>
              <th>Slot</th>
              <th>Type</th>
              <th>Reason</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${myAppointments.map(a => `
              <tr>
                <td><strong>${a.patientName}</strong></td>
                <td>${a.patientPhone || '+1 (555) 234-5678'}</td>
                <td>${a.date} (${a.timeSlot})</td>
                <td><span class="badge badge-info">${a.type}</span></td>
                <td class="text-xs text-muted">${a.reason}</td>
                <td>
                  <button class="btn btn-primary btn-sm" onclick="window.videoModal.show('${user.name}', '${user.specialization}', '${a.patientName}')">
                    <i data-lucide="video"></i> Call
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

function renderDoctorPrescriptionWriter(container, state, user) {
  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="file-plus" class="text-cyan"></i> Digital Prescription (Rx) Generator
        </h1>
        <p class="text-muted text-sm">Issue digitally signed medical prescriptions directly to EHR</p>
      </div>
    </div>

    <div class="card" style="max-width: 800px; margin: 0 auto;">
      <form onsubmit="window.handleCreatePrescription(event)">
        
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Patient Name</label>
            <input type="text" id="rx-patient-name" class="form-control" value="Alex Johnson" required />
          </div>
          <div class="form-group">
            <label class="form-label">Clinical Diagnosis</label>
            <input type="text" id="rx-diagnosis" class="form-control" value="Acute Sinusitis & Mild Rhinitis" required />
          </div>
        </div>

        <!-- Dynamic Medicine Item Form -->
        <div class="card mb-4" style="background: var(--bg-surface); border-color: rgba(0,212,199,0.2);">
          <div class="card-title text-cyan mb-3" style="font-size: 0.95rem;">
            <i data-lucide="pill"></i> Prescribed Medications
          </div>

          <div class="grid-2 mb-3">
            <div>
              <label class="form-label">Medication Name</label>
              <input type="text" id="med-name" class="form-control" value="Amoxicillin 500mg" />
            </div>
            <div>
              <label class="form-label">Dosage & Frequency</label>
              <input type="text" id="med-frequency" class="form-control" value="1-0-1 (Twice daily after meals)" />
            </div>
          </div>

          <div class="grid-2">
            <div>
              <label class="form-label">Duration (Days)</label>
              <input type="number" id="med-days" class="form-control" value="7" />
            </div>
            <div>
              <label class="form-label">Special Instructions</label>
              <input type="text" id="med-notes" class="form-control" value="Complete full course; stay hydrated." />
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Dietary & Lifestyle Advice</label>
          <textarea id="rx-advice" class="form-control" rows="2">Increase warm fluid intake, steam inhalation twice daily.</textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Follow-up Date</label>
          <input type="date" id="rx-followup" class="form-control" value="2026-09-15" />
        </div>

        <div class="flex-between mt-4">
          <span class="text-xs text-muted">
            <i data-lucide="shield-check" class="text-green" style="display: inline-block;"></i>
            Digitally Signed with Doctor License #${user.licenseNumber || 'DOC-NY-98231'}
          </span>
          <button type="submit" class="btn btn-primary" style="padding: 0.75rem 1.5rem;">
            <i data-lucide="signature"></i> Generate & Sign Prescription
          </button>
        </div>
      </form>
    </div>
  `;
}

window.handleCreatePrescription = async function(e) {
  e.preventDefault();
  const user = window.appState.currentUser;

  const patientName = document.getElementById('rx-patient-name').value;
  const diagnosis = document.getElementById('rx-diagnosis').value;
  const medName = document.getElementById('med-name').value;
  const medFreq = document.getElementById('med-frequency').value;
  const medDays = parseInt(document.getElementById('med-days').value) || 7;
  const medNotes = document.getElementById('med-notes').value;
  const dietaryAdvice = document.getElementById('rx-advice').value;
  const followUpDate = document.getElementById('rx-followup').value;

  const res = await window.api.createPrescription({
    patientId: 'user-patient-1',
    patientName,
    doctorId: user.id,
    doctorName: user.name,
    doctorSpecialization: user.specialization,
    hospitalName: user.hospitalAffiliation,
    diagnosis,
    medicines: [
      {
        id: `med-${Date.now()}`,
        name: medName,
        dosage: '1 Tablet',
        frequency: medFreq,
        timing: 'After Food',
        durationDays: medDays,
        instructions: medNotes
      }
    ],
    dietaryAdvice,
    followUpDate
  });

  if (res.success) {
    alert(`✅ Prescription Rx #${res.prescription.id} successfully generated and digitally signed!`);
    window.appState.setActiveView('dashboard');
    if (window.refreshAllData) window.refreshAllData();
  }
};

function renderDoctorPatients(container, state, user) {
  const patients = (state.users || []).filter(u => u.role === 'patient');

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="users" class="text-cyan"></i> Assigned Patients Directory
        </h1>
        <p class="text-muted text-sm">Medical history, active medications & allergies</p>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.25rem;">
      ${patients.map(p => `
        <div class="card">
          <div style="display: flex; gap: 1rem; align-items: center; margin-bottom: 1rem;">
            <img src="${p.avatar}" style="width: 50px; height: 50px; border-radius: 50%; object-fit: cover; border: 2px solid var(--primary);" />
            <div>
              <div style="font-weight: 700; font-size: 1rem;">${p.name}</div>
              <div class="text-xs text-red font-bold">Blood Group: ${p.bloodGroup || 'O+'}</div>
              <div class="text-xs text-muted">${p.phone}</div>
            </div>
          </div>
          <div class="text-xs text-muted mb-2">
            <strong>Allergies:</strong> ${(p.allergies || ['Penicillin']).join(', ')}
          </div>
          <div class="text-xs text-muted mb-4">
            <strong>Conditions:</strong> ${(p.chronicConditions || ['Hypertension']).join(', ')}
          </div>
          <button class="btn btn-secondary btn-sm w-full" onclick="window.videoModal.show('${user.name}', '${user.specialization}', '${p.name}')">
            <i data-lucide="video"></i> Launch Telehealth
          </button>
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
          <i data-lucide="microscope" class="text-cyan"></i> Diagnostic Lab Review
        </h1>
        <p class="text-muted text-sm">Review lab values and authorize clinical notes</p>
      </div>
    </div>

    <div style="display: flex; flex-direction: column; gap: 1.25rem;">
      ${labs.map(lab => `
        <div class="card">
          <div class="flex-between mb-2">
            <div style="font-weight: 700; font-size: 1.1rem;">${lab.testName} (${lab.category})</div>
            <span class="badge badge-success">${lab.status}</span>
          </div>
          <div class="text-xs text-muted mb-3">Patient: <strong>${lab.patientName}</strong> | Ordered on: ${lab.orderedDate}</div>

          <div class="table-responsive mb-3">
            <table class="table">
              <thead>
                <tr>
                  <th>Parameter</th>
                  <th>Value</th>
                  <th>Reference</th>
                  <th>Flag</th>
                </tr>
              </thead>
              <tbody>
                ${(lab.results || []).map(r => `
                  <tr>
                    <td>${r.parameter}</td>
                    <td class="font-bold">${r.value} ${r.unit}</td>
                    <td class="text-xs text-muted">${r.referenceRange}</td>
                    <td>
                      <span class="badge ${r.isAbnormal ? 'badge-danger' : 'badge-success'}">
                        ${r.isAbnormal ? 'Abnormal' : 'Optimal'}
                      </span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="text-xs text-muted" style="background: var(--bg-surface); padding: 0.75rem; border-radius: var(--radius-sm);">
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
          <i data-lucide="alert-circle" class="text-red"></i> Emergency Inflow & Trauma Admissions
        </h1>
        <p class="text-muted text-sm">Hospital ER incoming critical alerts</p>
      </div>
    </div>

    <div class="card">
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Incident Code</th>
              <th>Patient</th>
              <th>Severity</th>
              <th>Paramedic Ambulance</th>
              <th>Status</th>
              <th>ETA</th>
            </tr>
          </thead>
          <tbody>
            ${emergencies.map(e => `
              <tr>
                <td style="font-family: monospace; color: var(--primary);">#${e.id}</td>
                <td><strong>${e.patientName}</strong> (${e.patientBloodGroup || 'O+'})</td>
                <td><span class="badge badge-danger">${e.severity}</span></td>
                <td>${e.assignedDriverName} (${e.ambulancePlateNumber})</td>
                <td><span class="badge badge-warning">${e.status}</span></td>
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
        <label class="form-label">Available Days</label>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
          ${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => `
            <span class="badge badge-info" style="font-size: 0.8rem; padding: 0.35rem 0.75rem;">✓ ${day}</span>
          `).join('')}
        </div>
      </div>

      <div class="form-group mt-4">
        <label class="form-label">Active Time Slots</label>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
          ${['09:00 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'].map(slot => `
            <span class="badge badge-success" style="font-size: 0.8rem; padding: 0.35rem 0.75rem;">🕒 ${slot}</span>
          `).join('')}
        </div>
      </div>

      <div class="form-group mt-4">
        <label class="form-label">Consultation Fee ($ USD)</label>
        <input type="number" class="form-control" value="${user.consultationFee || 120}" />
      </div>

      <button class="btn btn-primary w-full mt-2" onclick="alert('Schedule updated in Cloud!')">Save Availability</button>
    </div>
  `;
}

function renderDoctorProfile(container, state, user) {
  container.innerHTML = `
    <div class="card" style="max-width: 600px; margin: 0 auto;">
      <div class="card-title text-cyan mb-4"><i data-lucide="stethoscope"></i> Doctor Credentials & Hospital Affiliation</div>
      <div style="text-align: center; margin-bottom: 1.5rem;">
        <img src="${user.avatar}" style="width: 80px; height: 80px; border-radius: 50%; border: 3px solid var(--primary); margin: 0 auto 0.5rem;" />
        <div style="font-size: 1.25rem; font-weight: 800;">${user.name}</div>
        <div class="text-xs text-cyan font-bold">${user.specialization}</div>
        <div class="text-xs text-muted">${user.hospitalAffiliation}</div>
      </div>
      <div class="grid-2 text-sm">
        <div>
          <span class="text-muted">License Number:</span>
          <div class="font-bold">${user.licenseNumber || 'DOC-NY-98231'}</div>
        </div>
        <div>
          <span class="text-muted">Verification Status:</span>
          <div class="font-bold text-green">✓ Verified Specialist</div>
        </div>
      </div>
    </div>
  `;
}
