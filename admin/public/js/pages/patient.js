// Patient Portal Views (Pure Vanilla JavaScript)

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
    default:
      renderPatientDashboard(container, state, user);
  }

  if (window.lucide) window.lucide.createIcons();
};

function renderPatientDashboard(container, state, user) {
  const activeSos = (state.emergencies || []).find(e => e.patientId === user.id && e.status !== 'completed' && e.status !== 'cancelled') || state.emergencies[0];
  const upcomingApt = (state.appointments || []).find(a => a.status === 'confirmed');
  const recentRx = (state.prescriptions || [])[0];

  container.innerHTML = `
    <!-- Top Welcome Header -->
    <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px;">
          Welcome back, <span class="text-cyan">${user.name || 'Alex'}</span>
        </h1>
        <p class="text-muted text-sm">Patient ID: <span style="font-family: monospace; color: var(--text-main);">${user.id}</span> | Blood Group: <strong class="text-red">${user.bloodGroup || 'O+'}</strong></p>
      </div>
      <div style="display: flex; gap: 0.75rem;">
        <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('book-appointment')">
          <i data-lucide="calendar-plus"></i> Book Consultation
        </button>
        <button class="btn-sos btn-sm" onclick="window.openSosModal()">
          <i data-lucide="siren"></i> Request Ambulance
        </button>
      </div>
    </div>

    <!-- Active Emergency Banner (If active) -->
    ${activeSos && activeSos.status !== 'completed' ? `
      <div class="card mb-4" style="background: rgba(255, 59, 48, 0.12); border-color: rgba(255, 59, 48, 0.4); box-shadow: var(--shadow-emergency);">
        <div class="flex-between">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <div style="width: 48px; height: 48px; border-radius: 50%; background: var(--emergency); display: flex; align-items: center; justify-content: center; animation: pulse-glow 1s infinite;">
              <i data-lucide="siren" style="color: #fff; width: 24px; height: 24px;"></i>
            </div>
            <div>
              <div style="font-weight: 800; font-size: 1.1rem; color: var(--emergency);">
                🚨 ACTIVE AMBULANCE DISPATCH - ETA ${activeSos.etaMinutes || 4} MINS
              </div>
              <div class="text-sm" style="color: #FFA19B;">
                Driver: <strong>${activeSos.assignedDriverName}</strong> (${activeSos.ambulancePlateNumber}) is en route to your location.
              </div>
            </div>
          </div>
          <button class="btn btn-danger btn-sm" onclick="window.appState.setActiveView('ambulance-request')">
            <i data-lucide="navigation"></i> Open Live Radar Map
          </button>
        </div>
      </div>
    ` : ''}

    <!-- Health Vitals Grid -->
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon red"><i data-lucide="heart"></i></div>
        <div>
          <div class="stat-val">72 <span class="text-xs text-muted">BPM</span></div>
          <div class="stat-label">Resting Heart Rate</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon cyan"><i data-lucide="activity"></i></div>
        <div>
          <div class="stat-val">122/80 <span class="text-xs text-muted">mmHg</span></div>
          <div class="stat-label">Blood Pressure</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><i data-lucide="droplet"></i></div>
        <div>
          <div class="stat-val">98 <span class="text-xs text-muted">mg/dL</span></div>
          <div class="stat-label">Fasting Blood Sugar</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon purple"><i data-lucide="wind"></i></div>
        <div>
          <div class="stat-val">99% <span class="text-xs text-muted">SpO2</span></div>
          <div class="stat-label">Oxygen Saturation</div>
        </div>
      </div>
    </div>

    <!-- 2-Column Content Grid -->
    <div class="grid-2">
      
      <!-- Upcoming Appointment Card -->
      <div class="card">
        <div class="card-header">
          <div class="card-title text-cyan">
            <i data-lucide="calendar"></i> Next Appointment
          </div>
          <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('appointment-history')">View All</button>
        </div>
        ${upcomingApt ? `
          <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
            <div class="flex-between mb-2">
              <span class="badge badge-success">${upcomingApt.type}</span>
              <span class="text-xs text-muted">${upcomingApt.date} at ${upcomingApt.timeSlot}</span>
            </div>
            <div style="font-weight: 700; font-size: 1rem; color: var(--text-main); margin-bottom: 0.25rem;">
              ${upcomingApt.doctorName}
            </div>
            <div class="text-xs text-cyan mb-2">${upcomingApt.doctorSpecialization}</div>
            <div class="text-xs text-muted mb-4">Reason: ${upcomingApt.reason}</div>
            <div style="display: flex; gap: 0.5rem;">
              <button class="btn btn-primary btn-sm w-full" onclick="window.videoModal.show('${upcomingApt.doctorName}', '${upcomingApt.doctorSpecialization}', '${user.name}')">
                <i data-lucide="video"></i> Launch Telehealth Room
              </button>
            </div>
          </div>
        ` : `
          <div class="text-muted text-sm" style="text-align: center; padding: 2rem;">No appointments scheduled.</div>
        `}
      </div>

      <!-- Active Prescriptions Preview -->
      <div class="card">
        <div class="card-header">
          <div class="card-title text-green">
            <i data-lucide="file-text"></i> Active Prescription (Rx)
          </div>
          <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('prescriptions')">Full Record</button>
        </div>
        ${recentRx ? `
          <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
            <div class="flex-between mb-2">
              <span class="badge badge-info">Rx #${recentRx.id}</span>
              <span class="text-xs text-muted">${recentRx.date}</span>
            </div>
            <div class="text-sm font-bold text-main mb-1">Diagnosis: ${recentRx.diagnosis}</div>
            <div class="text-xs text-muted mb-3">Prescribed by ${recentRx.doctorName}</div>
            <div style="display: flex; flex-direction: column; gap: 0.4rem;">
              ${(recentRx.medicines || []).map(m => `
                <div style="background: var(--bg-card); padding: 0.4rem 0.6rem; border-radius: var(--radius-sm); font-size: 0.8rem; display: flex; justify-content: space-between;">
                  <span style="font-weight: 600; color: var(--text-main);">${m.name}</span>
                  <span class="text-cyan">${m.dosage} (${m.frequency})</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : `
          <div class="text-muted text-sm" style="text-align: center; padding: 2rem;">No active prescriptions.</div>
        `}
      </div>

    </div>
  `;
}

function renderPatientAmbulanceTracker(container, state, user) {
  const sos = (state.emergencies || []).find(e => e.patientId === user.id) || state.emergencies[0];

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="siren" class="text-red"></i> Live Ambulance Telemetry & GPS Radar
        </h1>
        <p class="text-muted text-sm">Real-time Advanced Cardiac Life Support (ACLS) dispatch link</p>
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
            <div style="width: 12px; height: 12px; border-radius: 50%; background: var(--emergency); animation: pulse-glow 1s infinite;"></div>
            <span style="font-weight: 800; font-size: 0.95rem; color: var(--emergency); text-transform: uppercase;">
              ${sos.status.replace(/_/g, ' ')}
            </span>
          </div>
          <div style="background: rgba(10,31,37,0.85); padding: 0.35rem 0.75rem; border-radius: var(--radius-full); border: 1px solid var(--border-color); font-size: 0.8rem; font-weight: 700; color: var(--warning);">
            ⏱️ Estimated Arrival: ${sos.etaMinutes || 3} Minutes
          </div>
        </div>

        <!-- Simulation Graphic Center -->
        <div style="position: relative; z-index: 5; text-align: center; margin: 2rem 0;">
          <div style="display: inline-flex; align-items: center; gap: 2rem; background: rgba(13,38,44,0.9); padding: 1rem 2rem; border-radius: var(--radius-xl); border: 1px solid var(--border-color);">
            <div style="text-align: center;">
              <div style="font-size: 1.5rem;">📍</div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">Pickup</div>
              <div style="font-size: 0.85rem; font-weight: 700;">Your Location</div>
            </div>
            <div style="color: var(--primary); font-size: 1.5rem; animation: pulse-glow 1s infinite;">➔➔➔</div>
            <div style="text-align: center;">
              <div style="font-size: 1.5rem;">🚑</div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">ACLS Fleet</div>
              <div style="font-size: 0.85rem; font-weight: 700; color: var(--primary);">${sos.ambulancePlateNumber}</div>
            </div>
            <div style="color: var(--primary); font-size: 1.5rem;">➔➔➔</div>
            <div style="text-align: center;">
              <div style="font-size: 1.5rem;">🏥</div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">Trauma Center</div>
              <div style="font-size: 0.85rem; font-weight: 700; color: var(--success);">${sos.destinationHospitalName}</div>
            </div>
          </div>
        </div>

        <!-- Stepper Lifecycle -->
        <div class="route-step-tracker" style="position: relative; z-index: 5;">
          <div class="step-node completed">
            <div class="step-circle">✓</div>
            <div class="step-label">SOS Dispatched</div>
          </div>
          <div class="step-node ${sos.status === 'en_route_to_patient' ? 'active' : 'completed'}">
            <div class="step-circle">2</div>
            <div class="step-label">En Route to Patient</div>
          </div>
          <div class="step-node ${sos.status === 'patient_picked_up' ? 'active' : (sos.status === 'arrived_hospital' || sos.status === 'completed' ? 'completed' : '')}">
            <div class="step-circle">3</div>
            <div class="step-label">Patient Picked Up</div>
          </div>
          <div class="step-node ${sos.status === 'arrived_hospital' ? 'active' : (sos.status === 'completed' ? 'completed' : '')}">
            <div class="step-circle">4</div>
            <div class="step-label">Arrived at ER</div>
          </div>
        </div>
      </div>

      <!-- Detail Card -->
      <div class="card">
        <div class="card-header">
          <div class="card-title text-cyan"><i data-lucide="info"></i> Emergency Incident Details</div>
          <span class="badge badge-danger">${sos.severity}</span>
        </div>
        <div class="grid-2">
          <div>
            <div class="text-xs text-muted">Assigned Paramedic Captain</div>
            <div class="text-sm font-bold text-main mb-2">${sos.assignedDriverName} (${sos.assignedDriverPhone})</div>

            <div class="text-xs text-muted">Ambulance Vehicle</div>
            <div class="text-sm font-bold text-main mb-2">${sos.ambulanceType} - Plate #${sos.ambulancePlateNumber}</div>
          </div>
          <div>
            <div class="text-xs text-muted">Destination Trauma Hospital</div>
            <div class="text-sm font-bold text-cyan mb-2">${sos.destinationHospitalName}</div>

            <div class="text-xs text-muted">Paramedic Telemetry Triage Notes</div>
            <div class="text-sm text-muted">${sos.triageNotes || 'Telemetry operational.'}</div>
          </div>
        </div>
      </div>
    ` : `
      <div class="card text-center" style="padding: 3rem;">
        <i data-lucide="check-circle" class="text-green" style="width: 48px; height: 48px; margin: 0 auto 1rem;"></i>
        <div style="font-size: 1.1rem; font-weight: 700;">No Active Emergency Dispatch</div>
        <p class="text-muted text-sm mt-2 mb-4">You have no active emergency ambulance requests at this moment.</p>
        <button class="btn-sos" onclick="window.openSosModal()">
          <i data-lucide="siren"></i> Trigger New SOS Ambulance
        </button>
      </div>
    `}
  `;
}

function renderPatientBookDoctor(container, state, user) {
  const doctors = (state.users || []).filter(u => u.role === 'doctor');

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="stethoscope" class="text-cyan"></i> Find Specialist & Book Consultation
        </h1>
        <p class="text-muted text-sm">Verified Doctors, Cardiologists, Neurologists & Pediatricians</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('appointment-history')">
        My Bookings
      </button>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.25rem;">
      ${doctors.map(doc => `
        <div class="card" style="display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; gap: 1rem; align-items: flex-start; margin-bottom: 1rem;">
              <img src="${doc.avatar}" style="width: 60px; height: 60px; border-radius: var(--radius-md); object-fit: cover; border: 2px solid var(--primary);" />
              <div>
                <div style="font-weight: 700; font-size: 1rem; color: var(--text-main);">${doc.name}</div>
                <div class="text-xs text-cyan font-bold">${doc.specialization}</div>
                <div class="text-xs text-muted">${doc.qualification || 'MD, MBBS'}</div>
                <div style="display: flex; align-items: center; gap: 0.3rem; margin-top: 0.3rem; font-size: 0.75rem; color: var(--warning);">
                  ★ <strong>${doc.rating || 4.9}</strong> (${doc.totalReviews || 120} reviews)
                </div>
              </div>
            </div>
            
            <p class="text-xs text-muted mb-3" style="line-height: 1.4;">${doc.bio || 'Specialist physician with acute care expertise.'}</p>
            
            <div class="flex-between mb-3 text-xs" style="background: var(--bg-surface); padding: 0.5rem 0.75rem; border-radius: var(--radius-sm);">
              <span class="text-muted">Consultation Fee:</span>
              <strong class="text-green" style="font-size: 0.9rem;">$${doc.consultationFee || 100}</strong>
            </div>
          </div>

          <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
            <button class="btn btn-primary btn-sm w-full" onclick="window.promptBookAppointment('${doc.id}', '${doc.name}', '${doc.specialization}')">
              <i data-lucide="calendar-check"></i> Book Appointment
            </button>
            <button class="btn btn-secondary btn-sm" onclick="window.videoModal.show('${doc.name}', '${doc.specialization}', '${user.name}')" title="Instant Video Call">
              <i data-lucide="video"></i>
            </button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

window.promptBookAppointment = async function(doctorId, docName, specialization) {
  const date = prompt(`Enter Consultation Date for ${docName} (YYYY-MM-DD):`, new Date().toISOString().split('T')[0]);
  if (!date) return;
  const timeSlot = prompt('Enter Preferred Time Slot (e.g. 10:00 AM, 02:30 PM):', '10:00 AM');
  if (!timeSlot) return;
  const reason = prompt('Reason for Visit:', 'Routine check-up and blood pressure review');

  const user = window.appState.currentUser;
  const res = await window.api.bookAppointment({
    patientId: user.id,
    patientName: user.name,
    doctorId,
    date,
    timeSlot,
    type: 'In-person',
    reason
  });

  if (res.success) {
    alert(`Appointment Confirmed with ${docName} on ${date} at ${timeSlot}!`);
    window.appState.setActiveView('appointment-history');
    if (window.refreshAllData) window.refreshAllData();
  }
};

function renderPatientAppointments(container, state, user) {
  const list = (state.appointments || []).filter(a => a.patientId === user.id) || state.appointments;

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="calendar" class="text-cyan"></i> My Consultation Appointments
        </h1>
        <p class="text-muted text-sm">Scheduled visits, video consults & history</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="window.appState.setActiveView('book-appointment')">
        <i data-lucide="plus"></i> New Appointment
      </button>
    </div>

    <div class="card">
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Doctor</th>
              <th>Specialization</th>
              <th>Date & Time</th>
              <th>Type</th>
              <th>Status</th>
              <th>Fee</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(apt => `
              <tr>
                <td><strong>${apt.doctorName}</strong></td>
                <td><span class="text-cyan text-xs">${apt.doctorSpecialization}</span></td>
                <td>${apt.date} <span class="text-xs text-muted">(${apt.timeSlot})</span></td>
                <td><span class="badge badge-info">${apt.type}</span></td>
                <td><span class="badge badge-success">${apt.status}</span></td>
                <td class="text-green font-bold">$${apt.fee || 100}</td>
                <td>
                  <button class="btn btn-primary btn-sm" onclick="window.videoModal.show('${apt.doctorName}', '${apt.doctorSpecialization}', '${user.name}')">
                    <i data-lucide="video"></i> Join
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

function renderPatientPrescriptions(container, state, user) {
  const list = state.prescriptions || [];

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="file-text" class="text-green"></i> Digital Prescriptions (Rx)
        </h1>
        <p class="text-muted text-sm">EHR digitally signed prescriptions & dosage regimens</p>
      </div>
    </div>

    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      ${list.map(rx => `
        <div class="card" style="border-left: 4px solid var(--success);">
          <div class="flex-between mb-3">
            <div>
              <div style="font-weight: 800; font-size: 1.1rem; color: var(--text-main);">
                Rx: ${rx.diagnosis}
              </div>
              <div class="text-xs text-muted">Prescribed by <strong>${rx.doctorName}</strong> (${rx.doctorSpecialization}) on ${rx.date}</div>
            </div>
            <span class="badge badge-success">Digital Verified</span>
          </div>

          <div class="table-responsive mb-3">
            <table class="table" style="background: var(--bg-surface); border-radius: var(--radius-md);">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Timing</th>
                  <th>Duration</th>
                  <th>Instructions</th>
                </tr>
              </thead>
              <tbody>
                ${(rx.medicines || []).map(m => `
                  <tr>
                    <td><strong>${m.name}</strong></td>
                    <td><span class="text-cyan">${m.dosage}</span></td>
                    <td>${m.frequency}</td>
                    <td>${m.timing}</td>
                    <td>${m.durationDays} Days</td>
                    <td class="text-xs text-muted">${m.instructions || 'As prescribed'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="flex-between text-xs text-muted" style="border-top: 1px solid var(--border-color); padding-top: 0.75rem;">
            <span>Digital Signature: <strong style="font-family: monospace; color: var(--primary);">${rx.digitalSignatureHash}</strong></span>
            <button class="btn btn-secondary btn-sm" onclick="alert('Digital Rx PDF downloaded!')">
              <i data-lucide="download"></i> Download PDF
            </button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderPatientLabReports(container, state, user) {
  const list = state.labReports || [];

  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="activity" class="text-cyan"></i> Diagnostic Lab Reports
        </h1>
        <p class="text-muted text-sm">Biochemistry, Hematology & Pathology results</p>
      </div>
    </div>

    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      ${list.map(lab => `
        <div class="card">
          <div class="flex-between mb-3">
            <div>
              <div style="font-weight: 800; font-size: 1.1rem; color: var(--text-main);">${lab.testName}</div>
              <div class="text-xs text-muted">Category: <strong class="text-cyan">${lab.category}</strong> | Ordered on: ${lab.orderedDate}</div>
            </div>
            <span class="badge badge-success">${lab.status}</span>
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
                ${(lab.results || []).map(r => `
                  <tr>
                    <td><strong>${r.parameter}</strong></td>
                    <td style="font-weight: 700; color: ${r.isAbnormal ? 'var(--emergency)' : 'var(--text-main)'};">
                      ${r.value} ${r.unit}
                    </td>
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
            <strong>Physician Notes:</strong> ${lab.doctorNotes}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderPatientHealthRecords(container, state, user) {
  container.innerHTML = `
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.5rem; font-weight: 800;">
          <i data-lucide="shield-check" class="text-cyan"></i> Electronic Health Records (EHR)
        </h1>
        <p class="text-muted text-sm">Allergies, chronic conditions & emergency medical ID</p>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title text-red mb-3"><i data-lucide="alert-triangle"></i> Known Allergies</div>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
          ${(user.allergies || ['Penicillin', 'Peanuts', 'Sulfa Drugs']).map(a => `
            <span class="badge badge-danger" style="font-size: 0.85rem; padding: 0.35rem 0.75rem;">${a}</span>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-title text-warning mb-3"><i data-lucide="heart-pulse"></i> Chronic Conditions</div>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
          ${(user.chronicConditions || ['Hypertension (Stage 1)', 'Mild Asthma']).map(c => `
            <span class="badge badge-warning" style="font-size: 0.85rem; padding: 0.35rem 0.75rem;">${c}</span>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderPatientProfile(container, state, user) {
  container.innerHTML = `
    <div class="card" style="max-width: 600px; margin: 0 auto;">
      <div class="card-header">
        <div class="card-title text-cyan"><i data-lucide="user"></i> Patient Profile & Medical ID</div>
      </div>
      <div style="text-align: center; margin-bottom: 1.5rem;">
        <img src="${user.avatar}" style="width: 80px; height: 80px; border-radius: 50%; border: 3px solid var(--primary); margin: 0 auto 0.5rem;" />
        <div style="font-size: 1.25rem; font-weight: 800;">${user.name}</div>
        <div class="text-xs text-muted">${user.email} | ${user.phone}</div>
      </div>
      <div class="grid-2 text-sm">
        <div>
          <span class="text-muted">Blood Group:</span>
          <div class="font-bold text-red">${user.bloodGroup || 'O+'}</div>
        </div>
        <div>
          <span class="text-muted">Age / Gender:</span>
          <div class="font-bold">${user.age || 34} / ${user.gender || 'Male'}</div>
        </div>
        <div>
          <span class="text-muted">Emergency Contact:</span>
          <div class="font-bold">${user.emergencyContactName || 'Sarah Johnson'}</div>
        </div>
        <div>
          <span class="text-muted">Emergency Phone:</span>
          <div class="font-bold text-cyan">${user.emergencyContactPhone || '+1 (555) 876-5432'}</div>
        </div>
      </div>
    </div>
  `;
}
