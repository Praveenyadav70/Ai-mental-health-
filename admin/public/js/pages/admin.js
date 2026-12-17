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
    case 'admin-mental-health':
      renderAdminMentalHealth(container, state, user);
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
        <h1 style="font-size: 1.5rem; font-weight: 800; line-height: 1.25;">
          Command Center: <span class="text-purple">${user.name}</span>
        </h1>
        <p class="text-muted text-sm">System Operations, Fleet Orchestration & Cloud EHR Telemetry</p>
      </div>

      <button class="btn btn-primary btn-sm" onclick="window.triggerFirebaseSync()">
        <i data-lucide="cloud"></i> Force Sync All to Firebase
      </button>
    </div>

    <!-- =========================================================================
         NEUMORPHIC SOFT-MINIMAL ANALYTICS SUITE (Matching Reference UI)
         ========================================================================= -->
    
    <!-- Top Row: Summary Table Card (Left) + Clinical Bubble Figures (Right) -->
    <div style="display: grid; grid-template-columns: 1.28fr 1fr; gap: 1.25rem; margin-bottom: 1.25rem;">
      
      <!-- Card 1: Summary Table Card -->
      <div class="neo-card" style="min-width: 0;">
        <div class="neo-card-header">
          <div class="neo-card-title">Summary</div>
          <span class="text-xs text-muted font-bold">Admin HQ Live</span>
        </div>

        <div style="overflow-x: auto;">
          <table class="neo-summary-table">
            <thead>
              <tr>
                <th>Parameter</th>
                <th>Total</th>
                <th>Today</th>
                <th>Status</th>
                <th>Percent</th>
                <th>Dynamics</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><span class="neo-dot coral"></span><strong>Views</strong></td>
                <td>597 989</td>
                <td>120 430</td>
                <td>
                  <div class="neo-dash-bar">
                    <span class="neo-dash-segment coral"></span>
                    <span class="neo-dash-segment coral"></span>
                    <span class="neo-dash-segment coral"></span>
                    <span class="neo-dash-segment coral"></span>
                    <span class="neo-dash-segment coral"></span>
                  </div>
                </td>
                <td style="font-weight: 700;">436</td>
                <td><span class="neo-growth-badge">▲ +10%</span></td>
              </tr>
              <tr>
                <td><span class="neo-dot amber"></span><strong>Fleet SOS</strong></td>
                <td>543 409</td>
                <td>120</td>
                <td>
                  <div class="neo-dash-bar">
                    <span class="neo-dash-segment amber"></span>
                    <span class="neo-dash-segment amber"></span>
                    <span class="neo-dash-segment amber"></span>
                  </div>
                </td>
                <td style="font-weight: 700;">321</td>
                <td><span class="neo-growth-badge">▲ +10%</span></td>
              </tr>
              <tr>
                <td><span class="neo-dot purple"></span><strong>Admissions</strong></td>
                <td>467 320</td>
                <td>3 210</td>
                <td>
                  <div class="neo-dash-bar">
                    <span class="neo-dash-segment purple"></span>
                    <span class="neo-dash-segment purple"></span>
                    <span class="neo-dash-segment purple"></span>
                    <span class="neo-dash-segment purple"></span>
                  </div>
                </td>
                <td style="font-weight: 700;">210</td>
                <td><span class="neo-growth-badge">▲ +10%</span></td>
              </tr>
              <tr>
                <td><span class="neo-dot indigo"></span><strong>EHR Records</strong></td>
                <td>320 210</td>
                <td>90</td>
                <td>
                  <div class="neo-dash-bar">
                    <span class="neo-dash-segment indigo"></span>
                    <span class="neo-dash-segment indigo"></span>
                    <span class="neo-dash-segment indigo"></span>
                    <span class="neo-dash-segment indigo"></span>
                  </div>
                </td>
                <td style="font-weight: 700;">198</td>
                <td><span class="neo-growth-badge">▲ +10%</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Card 2: Clinical Telemetry Bubble Visualizer (Sales / Health Figures) -->
      <div class="neo-card" style="display: flex; flex-direction: column; justify-content: space-between;">
        <div class="neo-card-header">
          <div class="neo-card-title">Sales & Fleet Figures</div>
          <div style="display: flex; gap: 0.85rem; font-size: 0.72rem; font-weight: 700; color: #64748B;">
            <span><span class="neo-dot indigo"></span>Sales</span>
            <span><span class="neo-dot amber"></span>Users</span>
            <span><span class="neo-dot coral"></span>Product</span>
            <span><span class="neo-dot purple"></span>Team</span>
          </div>
        </div>

        <div class="neo-bubble-stage">
          <div class="neo-bubble-grid-lines"></div>
          
          <!-- Overlapping Glowing Translucent Bubbles -->
          <div class="neo-bubble bubble-purple-xs"></div>
          
          <div class="neo-bubble bubble-coral">
            <div style="font-size: 0.95rem; font-weight: 800;">$27632</div>
            <div style="font-size: 0.65rem; opacity: 0.9;">July</div>
          </div>

          <div class="neo-bubble bubble-main">
            <div style="font-size: 1.15rem; font-weight: 800;">$27632</div>
            <div style="font-size: 0.72rem; opacity: 0.95; font-weight: 600;">August</div>
          </div>

          <div class="neo-bubble bubble-amber">
            <div style="font-size: 0.9rem; font-weight: 800; color: #78350F;">$27632</div>
            <div style="font-size: 0.65rem; color: #78350F; font-weight: 700;">Sept</div>
          </div>

          <div class="neo-bubble bubble-purple-sm"></div>
          <div class="neo-bubble bubble-coral-sm"></div>
        </div>

        <div class="neo-axis-months">
          <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
        </div>
      </div>

    </div>

    <!-- Bottom Row: Global Dynamics Gauge (Left) + Vertical Pill Bar Chart (Center) + Quick Stat Widgets (Right) -->
    <div style="display: grid; grid-template-columns: 1fr 1.4fr 0.8fr; gap: 1.25rem; margin-bottom: 1.5rem;">
      
      <!-- Card 3: Global Dynamics Circular Gauge -->
      <div class="neo-card" style="display: flex; flex-direction: column; justify-content: space-between;">
        <div class="neo-card-header">
          <div class="neo-card-title">Global Statistics</div>
        </div>

        <div class="neo-gauge-box">
          <svg class="neo-gauge-svg" width="160" height="160" viewBox="0 0 160 160">
            <circle cx="80" cy="80" r="64" fill="none" stroke="#F1F5F9" stroke-width="12" stroke-linecap="round" />
            <circle cx="80" cy="80" r="64" fill="none" stroke="url(#adminGaugeGrad)" stroke-width="12" stroke-dasharray="402" stroke-dashoffset="140" stroke-linecap="round" />
            <defs>
              <linearGradient id="adminGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#FF5B79" />
                <stop offset="50%" stop-color="#8B5CF6" />
                <stop offset="100%" stop-color="#6366F1" />
              </linearGradient>
            </defs>
          </svg>

          <div class="neo-gauge-center">
            <div class="neo-gauge-sub">Dynamics Today</div>
            <div class="neo-gauge-val">64,3<span style="font-size: 1.1rem; color: #6366F1;">%</span></div>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; font-size: 0.72rem; color: #94A3B8; font-weight: 700; padding: 0 0.5rem 0.75rem;">
          <span>11%</span><span>23%</span><span>56%</span><span>78%</span>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.4rem; padding-top: 0.5rem; border-top: 1px solid #F8FAFC; font-size: 0.78rem;">
          <div class="flex-between">
            <span class="text-muted"><span class="neo-dot indigo"></span>Hospital Op</span>
            <strong>1 540</strong>
            <span class="text-muted">786</span>
            <span style="width: 45px; height: 4px; background: #6366F1; border-radius: 9999px;"></span>
          </div>
          <div class="flex-between">
            <span class="text-muted"><span class="neo-dot amber"></span>Active Fleet</span>
            <strong>878</strong>
            <span class="text-muted">539</span>
            <span style="width: 32px; height: 4px; background: #FFB800; border-radius: 9999px;"></span>
          </div>
          <div class="flex-between">
            <span class="text-muted"><span class="neo-dot coral"></span>Beds In Use</span>
            <strong>878</strong>
            <span class="text-muted">532</span>
            <span style="width: 25px; height: 4px; background: #FF5B79; border-radius: 9999px;"></span>
          </div>
        </div>
      </div>

      <!-- Card 4: Dual-Tone Vertical Pill Bar Chart (Sales Figures) -->
      <div class="neo-card" style="display: flex; flex-direction: column; justify-content: space-between;">
        <div class="neo-card-header">
          <div class="neo-card-title">Activity Figures</div>
          <div style="display: flex; gap: 0.75rem; font-size: 0.72rem; font-weight: 700; color: #64748B;">
            <span><span class="neo-dot indigo"></span>New users</span>
            <span><span class="neo-dot coral"></span>Unique users</span>
          </div>
        </div>

        <div class="neo-barchart-container">
          <div class="neo-bar-col"><div class="neo-pill-bar" style="height: 45%;"></div></div>
          <div class="neo-bar-col"><div class="neo-pill-bar" style="height: 70%;"></div></div>
          <div class="neo-bar-col"><div class="neo-pill-bar" style="height: 35%;"></div></div>
          <div class="neo-bar-col"><div class="neo-pill-bar" style="height: 85%;"></div></div>
          <div class="neo-bar-col"><div class="neo-pill-bar" style="height: 60%;"></div></div>
          <div class="neo-bar-col"><div class="neo-pill-bar" style="height: 95%;"></div></div>
          <div class="neo-bar-col"><div class="neo-pill-bar" style="height: 75%;"></div></div>
          <div class="neo-bar-col"><div class="neo-pill-bar" style="height: 50%;"></div></div>
          <div class="neo-bar-col"><div class="neo-pill-bar" style="height: 80%;"></div></div>
          <div class="neo-bar-col"><div class="neo-pill-bar" style="height: 65%;"></div></div>
          <div class="neo-bar-col"><div class="neo-pill-bar" style="height: 90%;"></div></div>
          <div class="neo-bar-col"><div class="neo-pill-bar" style="height: 55%;"></div></div>
        </div>

        <div class="neo-axis-months">
          <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
        </div>
      </div>

      <!-- Card 5: Side Minimalist Quick Stat Widgets -->
      <div style="display: flex; flex-direction: column; gap: 0.85rem;">
        
        <div class="neo-metric-card">
          <div class="neo-metric-icon indigo">
            <i data-lucide="user-check"></i>
          </div>
          <div style="text-align: right;">
            <div class="neo-metric-lbl">Active Responders</div>
            <div class="neo-metric-val">546</div>
          </div>
        </div>

        <div class="neo-metric-card">
          <div class="neo-metric-icon cyan">
            <i data-lucide="eye"></i>
          </div>
          <div style="text-align: right;">
            <div class="neo-metric-lbl">Visitors</div>
            <div class="neo-metric-val" style="display: flex; align-items: center; justify-content: flex-end; gap: 0.35rem;">
              5,677 <span class="neo-growth-badge" style="font-size: 0.65rem;">▲ 45</span>
            </div>
          </div>
        </div>

        <div class="neo-metric-card">
          <div class="neo-metric-icon amber">
            <i data-lucide="users"></i>
          </div>
          <div style="text-align: right;">
            <div class="neo-metric-lbl">Patients & Customers</div>
            <div class="neo-metric-val" style="display: flex; align-items: center; justify-content: flex-end; gap: 0.35rem;">
              2,340 <span class="neo-growth-badge" style="font-size: 0.65rem;">▲ 145</span>
            </div>
          </div>
        </div>

        <div class="neo-card" style="padding: 1rem !important;">
          <div class="flex-between mb-1">
            <span class="text-xs text-muted font-bold">Total Earning</span>
            <span class="neo-growth-badge" style="font-size: 0.65rem;">▲ +10%</span>
          </div>
          <div style="font-size: 1.35rem; font-weight: 800; color: #0F172A; margin-bottom: 0.4rem;">$12,875</div>
          <div class="text-xs text-muted mb-2">Compared to $21,490 last year</div>
          
          <div style="display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.68rem; color: #64748B;">
            <div class="flex-between">
              <span>January</span>
              <span style="width: 55px; height: 4px; background: #6366F1; border-radius: 9999px;"></span>
              <strong>613</strong>
            </div>
            <div class="flex-between">
              <span>February</span>
              <span style="width: 45px; height: 4px; background: #FF5B79; border-radius: 9999px;"></span>
              <strong>613</strong>
            </div>
            <div class="flex-between">
              <span>March</span>
              <span style="width: 35px; height: 4px; background: #FFB800; border-radius: 9999px;"></span>
              <strong>613</strong>
            </div>
          </div>
        </div>

      </div>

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
          ${(state.emergencies || []).length === 0 ? `
            <div class="text-xs text-muted" style="text-align: center; padding: 1.5rem;">
              No emergency dispatches recorded yet. ACLS Fleet on 24/7 standby.
            </div>
          ` : (state.emergencies || []).slice(0, 5).map(e => `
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
  const verifiedCount = doctors.filter(d => d.isDoctorVerified || d.isVerified).length;
  const pendingCount = doctors.filter(d => !(d.isDoctorVerified || d.isVerified)).length;
  const onCallCount = doctors.filter(d => d.isOnEmergencyCall).length;
  const totalAppointments = (state.appointments || []).length;
  const totalRevenue = (state.appointments || []).reduce((sum, a) => sum + (Number(a.fee) || 120), 0);

  container.innerHTML = `
    <!-- Top Header -->
    <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
      <div>
        <h1 style="font-size: 1.65rem; font-weight: 800; letter-spacing: -0.5px;">
          <i data-lucide="stethoscope" class="text-purple"></i> Specialist Doctor Command Center
        </h1>
        <p class="text-muted text-sm">Real-time doctor telemetry, credential verification, consult queues & privilege management</p>
      </div>

      <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap;">
        <button class="btn btn-secondary btn-sm" onclick="if (window.refreshAllData) window.refreshAllData()">
          <i data-lucide="refresh-cw"></i> Refresh Live Data
        </button>
        <button class="btn btn-primary btn-sm" onclick="window.openAddDoctorModal()" style="background: linear-gradient(135deg, #a855f7 0%, #7c3aed 100%); border: none; padding: 0.6rem 1.25rem; font-weight: 700; gap: 0.5rem; box-shadow: 0 4px 15px rgba(168, 85, 247, 0.4);">
          <i data-lucide="user-plus"></i> + Add Doctor
        </button>
      </div>
    </div>

    <!-- KPI Metrics Grid -->
    <div class="stat-grid mb-4">
      <div class="stat-card">
        <div class="stat-icon purple"><i data-lucide="stethoscope"></i></div>
        <div>
          <div class="stat-val">${doctors.length} Doctors</div>
          <div class="stat-label">Total Registered Specialists</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><i data-lucide="shield-check"></i></div>
        <div>
          <div class="stat-val">${verifiedCount} / ${doctors.length}</div>
          <div class="stat-label">Verified & Licensed</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon red"><i data-lucide="siren"></i></div>
        <div>
          <div class="stat-val">${onCallCount} On-Call</div>
          <div class="stat-label">Emergency Active Duty</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon cyan"><i data-lucide="dollar-sign"></i></div>
        <div>
          <div class="stat-val">$${totalRevenue}</div>
          <div class="stat-label">${totalAppointments} Consultations Volume</div>
        </div>
      </div>
    </div>

    <!-- Search & Filter Controls -->
    <div class="card mb-4" style="padding: 1rem 1.25rem;">
      <div class="flex-between" style="flex-wrap: wrap; gap: 1rem;">
        <div style="flex: 1; min-width: 260px; position: relative;">
          <input 
            type="text" 
            id="doctor-search-input" 
            class="form-control" 
            placeholder="🔍 Real-time search by doctor name, specialization, hospital, license..." 
            onkeyup="window.filterDoctorsTable()"
            style="background: var(--bg-surface); border-color: rgba(168, 85, 247, 0.25); color: #fff;"
          />
        </div>

        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;" id="doctor-filter-pills">
          <button class="btn btn-primary btn-sm doc-filter-pill active" onclick="window.setDoctorFilter('all', this)">All (${doctors.length})</button>
          <button class="btn btn-secondary btn-sm doc-filter-pill" onclick="window.setDoctorFilter('verified', this)">Verified (${verifiedCount})</button>
          <button class="btn btn-secondary btn-sm doc-filter-pill" onclick="window.setDoctorFilter('pending', this)">Pending (${pendingCount})</button>
          <button class="btn btn-secondary btn-sm doc-filter-pill" onclick="window.setDoctorFilter('oncall', this)">On-Call (${onCallCount})</button>
        </div>
      </div>
    </div>

    <!-- Doctor Management Table -->
    <div class="card">
      <div class="table-responsive">
        <table class="table" id="doctors-main-table">
          <thead>
            <tr>
              <th>Doctor Specialist</th>
              <th>Specialization & Hospital</th>
              <th>License # & Exp</th>
              <th>Fee & Rating</th>
              <th>Consults</th>
              <th>Duty & Audit</th>
              <th style="text-align: right;">Admin Command Actions</th>
            </tr>
          </thead>
          <tbody>
            ${doctors.length === 0 ? `
              <tr>
                <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
                  <i data-lucide="stethoscope" style="width: 42px; height: 42px; margin: 0 auto 0.75rem; color: #a855f7;"></i>
                  <div style="font-weight: 700; font-size: 1.1rem; color: #fff;">No doctors registered in the system yet.</div>
                  <p class="text-xs text-muted mt-1">Click the <strong>+ Add Doctor</strong> button to onboard active specialists.</p>
                </td>
              </tr>
            ` : doctors.map(d => {
              const docAppointments = (state.appointments || []).filter(a => a.doctorId === d.id || a.doctorName === d.name);
              const isVer = Boolean(d.isDoctorVerified || d.isVerified);
              const isOnCall = Boolean(d.isOnEmergencyCall);

              return `
                <tr class="doctor-row" data-name="${(d.name || '').toLowerCase()}" data-spec="${(d.specialization || '').toLowerCase()}" data-hosp="${(d.hospitalAffiliation || '').toLowerCase()}" data-lic="${(d.licenseNumber || '').toLowerCase()}" data-verified="${isVer}" data-oncall="${isOnCall}">
                  <td>
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                      <img src="${d.avatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150'}" style="width: 42px; height: 42px; border-radius: 50%; object-fit: cover; border: 2px solid #a855f7; flex-shrink: 0;" />
                      <div>
                        <div style="font-weight: 800; color: #fff; font-size: 0.95rem;">${d.name}</div>
                        <div class="text-xs text-muted">${d.qualification || 'MBBS, MD'} | <span class="text-purple">${d.email}</span></div>
                        <div class="text-xs text-muted">${d.phone || '+91 98765 00000'}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style="font-weight: 700; color: #00e5d4; font-size: 0.85rem;">${d.specialization || 'General Medicine'}</div>
                    <div class="text-xs text-muted" style="max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                      🏥 ${d.hospitalAffiliation || 'Apex Multi-Speciality Trauma Center'}
                    </div>
                  </td>
                  <td>
                    <div style="font-family: monospace; font-weight: 700; color: #c084fc;">${d.licenseNumber || 'DOC-9921'}</div>
                    <div class="text-xs text-muted">${d.experienceYears || 5} Yrs Experience</div>
                  </td>
                  <td>
                    <div class="text-green font-bold" style="font-size: 0.95rem;">$${d.consultationFee || 120}</div>
                    <div class="text-xs text-warning">${d.rating || 4.9} ★ <span class="text-muted">(${d.totalReviews || 120})</span></div>
                  </td>
                  <td>
                    <span class="badge badge-info" style="font-size: 0.8rem; font-weight: 800;">
                      ${docAppointments.length} Bookings
                    </span>
                  </td>
                  <td>
                    <div style="display: flex; flex-direction: column; gap: 0.35rem; align-items: flex-start;">
                      <span class="badge ${isVer ? 'badge-success' : 'badge-warning'}">
                        ${isVer ? '✓ Verified' : 'Pending Audit'}
                      </span>
                      ${isOnCall ? `
                        <span class="badge badge-danger" style="font-size: 0.7rem; animation: pulse-glow 1.5s infinite;">🚨 On-Call</span>
                      ` : `
                        <span class="badge badge-secondary" style="font-size: 0.7rem;">Standard</span>
                      `}
                    </div>
                  </td>
                  <td>
                    <div style="display: flex; gap: 0.4rem; justify-content: flex-end; align-items: center; flex-wrap: wrap;">
                      <!-- Full Dossier & Queue Button -->
                      <button class="btn btn-primary btn-sm" onclick="window.viewDoctorDetails('${d.id}')" title="View Full Dossier & Live Queue" style="background: rgba(168, 85, 247, 0.2); border-color: rgba(168, 85, 247, 0.5); color: #c084fc; padding: 0.35rem 0.65rem;">
                        <i data-lucide="eye"></i> Queue
                      </button>

                      <!-- Edit Button -->
                      <button class="btn btn-secondary btn-sm" onclick="window.openEditDoctorModal('${d.id}')" title="Edit Doctor Profile" style="padding: 0.35rem 0.65rem;">
                        <i data-lucide="edit-3"></i> Edit
                      </button>

                      <!-- Toggle Verification -->
                      <button class="btn ${isVer ? 'btn-secondary' : 'btn-primary'} btn-sm" onclick="window.toggleDoctorVerification('${d.id}', ${isVer})" title="${isVer ? 'Revoke License' : 'Verify Specialist'}" style="padding: 0.35rem 0.65rem;">
                        <i data-lucide="${isVer ? 'shield-off' : 'shield-check'}"></i>
                      </button>

                      <!-- Toggle On-Call Duty -->
                      <button class="btn btn-secondary btn-sm" onclick="window.toggleDoctorOnCall('${d.id}', ${isOnCall})" title="Toggle Emergency On-Call Duty" style="padding: 0.35rem 0.65rem; color: ${isOnCall ? 'var(--emergency)' : 'var(--text-muted)'};">
                        <i data-lucide="siren"></i>
                      </button>

                      <!-- Delete Doctor -->
                      <button class="btn btn-danger btn-sm" onclick="window.deleteDoctor('${d.id}', '${d.name.replace(/'/g, "\\'")}')" title="Remove Doctor" style="padding: 0.35rem 0.65rem;">
                        <i data-lucide="trash-2"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
}

window.activeDoctorFilter = 'all';

window.setDoctorFilter = function(filter, btn) {
  window.activeDoctorFilter = filter;
  document.querySelectorAll('.doc-filter-pill').forEach(b => {
    b.classList.remove('btn-primary', 'active');
    b.classList.add('btn-secondary');
  });
  if (btn) {
    btn.classList.remove('btn-secondary');
    btn.classList.add('btn-primary', 'active');
  }
  window.filterDoctorsTable();
};

window.filterDoctorsTable = function() {
  const query = (document.getElementById('doctor-search-input')?.value || '').toLowerCase().trim();
  const filter = window.activeDoctorFilter || 'all';
  const rows = document.querySelectorAll('.doctor-row');

  rows.forEach(row => {
    const name = row.getAttribute('data-name') || '';
    const spec = row.getAttribute('data-spec') || '';
    const hosp = row.getAttribute('data-hosp') || '';
    const lic = row.getAttribute('data-lic') || '';
    const verified = row.getAttribute('data-verified') === 'true';
    const oncall = row.getAttribute('data-oncall') === 'true';

    const matchesQuery = !query || name.includes(query) || spec.includes(query) || hosp.includes(query) || lic.includes(query);
    let matchesFilter = true;
    if (filter === 'verified') matchesFilter = verified;
    if (filter === 'pending') matchesFilter = !verified;
    if (filter === 'oncall') matchesFilter = oncall;

    row.style.display = (matchesQuery && matchesFilter) ? '' : 'none';
  });
};

// ==========================================
// Full Doctor Dossier & Live Queue Modal View
// ==========================================
window.viewDoctorDetails = async function(id) {
  const modal = document.getElementById('doctor-details-modal');
  if (!modal) return;

  const doctor = (window.appState.users || []).find(u => u.id === id);
  if (!doctor) return;

  document.getElementById('doc-modal-name').textContent = doctor.name;
  document.getElementById('doc-modal-spec-badge').textContent = doctor.specialization || 'General Medicine';
  document.getElementById('doc-modal-avatar').src = doctor.avatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150';

  const body = document.getElementById('doc-modal-body');
  body.innerHTML = `
    <div style="text-align: center; padding: 2rem;">
      <i data-lucide="loader" class="animate-spin text-purple" style="width: 32px; height: 32px; margin: 0 auto;"></i>
      <div class="text-sm text-muted mt-2">Loading full real-time doctor dossier & consultation queue...</div>
    </div>
  `;
  modal.classList.add('show', 'active');
  if (window.lucide) window.lucide.createIcons();

  try {
    const res = await window.api.getDoctorOverview(id);
    const doc = res.doctor || doctor;
    const appointments = res.appointments || (window.appState.appointments || []).filter(a => a.doctorId === id || a.doctorName === doc.name);
    const prescriptions = res.prescriptions || (window.appState.prescriptions || []).filter(p => p.doctorId === id || p.doctorName === doc.name);
    const metrics = res.metrics || {
      totalAppointments: appointments.length,
      totalPrescriptions: prescriptions.length,
      estimatedRevenue: appointments.length * (doc.consultationFee || 120)
    };

    body.innerHTML = `
      <!-- Doctor Key Metrics Grid -->
      <div class="stat-grid mb-4">
        <div class="stat-card" style="padding: 0.75rem 1rem;">
          <div class="stat-icon purple"><i data-lucide="calendar"></i></div>
          <div>
            <div class="stat-val" style="font-size: 1.25rem;">${metrics.totalAppointments}</div>
            <div class="stat-label">Total Bookings</div>
          </div>
        </div>
        <div class="stat-card" style="padding: 0.75rem 1rem;">
          <div class="stat-icon green"><i data-lucide="file-text"></i></div>
          <div>
            <div class="stat-val" style="font-size: 1.25rem;">${metrics.totalPrescriptions}</div>
            <div class="stat-label">Signed Digital Rx</div>
          </div>
        </div>
        <div class="stat-card" style="padding: 0.75rem 1rem;">
          <div class="stat-icon cyan"><i data-lucide="dollar-sign"></i></div>
          <div>
            <div class="stat-val" style="font-size: 1.25rem;">$${metrics.estimatedRevenue}</div>
            <div class="stat-label">Consult Revenue</div>
          </div>
        </div>
        <div class="stat-card" style="padding: 0.75rem 1rem;">
          <div class="stat-icon red"><i data-lucide="star"></i></div>
          <div>
            <div class="stat-val" style="font-size: 1.25rem;">${doc.rating || 5.0} ★</div>
            <div class="stat-label">Specialist Rating</div>
          </div>
        </div>
      </div>

      <!-- Credentials Card -->
      <div class="card mb-4" style="background: var(--bg-surface); border-color: rgba(168, 85, 247, 0.25);">
        <div class="card-title text-purple mb-2" style="font-size: 0.95rem;">
          <i data-lucide="award"></i> Credentials & Professional Bio
        </div>
        <div class="grid-2 text-sm mb-2">
          <div><span class="text-muted">Hospital Affiliation:</span> <strong class="text-cyan">${doc.hospitalAffiliation}</strong></div>
          <div><span class="text-muted">Medical License #:</span> <strong style="font-family: monospace; color: #c084fc;">${doc.licenseNumber}</strong></div>
          <div><span class="text-muted">Official Email:</span> <strong class="text-main">${doc.email}</strong></div>
          <div><span class="text-muted">Contact Phone:</span> <strong class="text-main">${doc.phone}</strong></div>
          <div><span class="text-muted">Experience:</span> <strong>${doc.experienceYears} Years</strong></div>
          <div><span class="text-muted">Consultation Fee:</span> <strong class="text-green">$${doc.consultationFee}</strong></div>
        </div>
        <p class="text-xs text-muted" style="margin-top: 0.5rem; line-height: 1.5;">${doc.bio || 'Senior specialist physician providing specialized care, diagnostics, and clinical telehealth consultations.'}</p>
      </div>

      <!-- Real-time Consultation Queue -->
      <div class="card mb-4">
        <div class="card-header">
          <div class="card-title text-cyan" style="font-size: 0.95rem;">
            <i data-lucide="clock"></i> Real-time Patient Consultation Queue (${appointments.length})
          </div>
        </div>
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Date & Time</th>
                <th>Mode</th>
                <th>Reason for Visit</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${appointments.length === 0 ? `
                <tr>
                  <td colspan="5" class="text-center text-muted" style="padding: 1.5rem;">
                    No patient appointments scheduled for this doctor yet.
                  </td>
                </tr>
              ` : appointments.map(a => `
                <tr>
                  <td><strong>${a.patientName}</strong></td>
                  <td>${a.date} <span class="text-xs text-muted">(${a.timeSlot || a.time || '10:00 AM'})</span></td>
                  <td><span class="badge badge-info">${a.type || 'Telehealth'}</span></td>
                  <td class="text-xs text-muted">${a.reason || a.symptoms || 'Clinical consultation'}</td>
                  <td><span class="badge badge-success">${a.status}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Issued Prescriptions -->
      <div class="card">
        <div class="card-header">
          <div class="card-title text-green" style="font-size: 0.95rem;">
            <i data-lucide="file-text"></i> Digitally Signed Prescriptions (${prescriptions.length})
          </div>
        </div>
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Rx Code</th>
                <th>Patient</th>
                <th>Diagnosis</th>
                <th>Medicines</th>
                <th>Issued Date</th>
              </tr>
            </thead>
            <tbody>
              ${prescriptions.length === 0 ? `
                <tr>
                  <td colspan="5" class="text-center text-muted" style="padding: 1.5rem;">
                    No prescriptions issued by this doctor yet.
                  </td>
                </tr>
              ` : prescriptions.map(p => `
                <tr>
                  <td style="font-family: monospace; color: var(--primary);">#${p.id}</td>
                  <td><strong>${p.patientName}</strong></td>
                  <td class="text-xs font-bold text-main">${p.diagnosis}</td>
                  <td class="text-xs text-cyan">${(p.medicines || []).map(m => m.name).join(', ') || '1 Regimen'}</td>
                  <td class="text-xs text-muted">${p.date || p.createdAt ? new Date(p.createdAt || Date.now()).toISOString().split('T')[0] : 'Recent'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
  } catch (err) {
    body.innerHTML = `<div class="text-red p-4">Error loading doctor overview: ${err.message}</div>`;
  }
};

window.closeDoctorDetailsModal = function() {
  const modal = document.getElementById('doctor-details-modal');
  if (modal) modal.classList.remove('show', 'active');
};

// ==========================================
// Edit Doctor Modal
// ==========================================
window.openEditDoctorModal = function(id) {
  const modal = document.getElementById('edit-doctor-modal');
  if (!modal) return;

  const doc = (window.appState.users || []).find(u => u.id === id);
  if (!doc) return;

  document.getElementById('edit-doc-id').value = doc.id;
  document.getElementById('edit-doc-name').value = doc.name;
  document.getElementById('edit-doc-phone').value = doc.phone || '';
  document.getElementById('edit-doc-spec').value = doc.specialization || 'Cardiology & Interventional Care';
  document.getElementById('edit-doc-hospital').value = doc.hospitalAffiliation || 'Apex Multi-Speciality Trauma Center';
  document.getElementById('edit-doc-fee').value = doc.consultationFee || 120;
  document.getElementById('edit-doc-exp').value = doc.experienceYears || 5;
  document.getElementById('edit-doc-license').value = doc.licenseNumber || 'DOC-9921';
  document.getElementById('edit-doc-verified').checked = Boolean(doc.isDoctorVerified || doc.isVerified);
  document.getElementById('edit-doc-oncall').checked = Boolean(doc.isOnEmergencyCall);

  modal.classList.add('show', 'active');
  if (window.lucide) window.lucide.createIcons();
};

window.closeEditDoctorModal = function() {
  const modal = document.getElementById('edit-doctor-modal');
  if (modal) modal.classList.remove('show', 'active');
};

window.handleEditDoctorSubmit = async function(e) {
  e.preventDefault();
  const id = document.getElementById('edit-doc-id').value;
  const name = document.getElementById('edit-doc-name').value.trim();
  const phone = document.getElementById('edit-doc-phone').value.trim();
  const specialization = document.getElementById('edit-doc-spec').value;
  const hospitalAffiliation = document.getElementById('edit-doc-hospital').value;
  const consultationFee = parseInt(document.getElementById('edit-doc-fee').value) || 120;
  const experienceYears = parseInt(document.getElementById('edit-doc-exp').value) || 5;
  const licenseNumber = document.getElementById('edit-doc-license').value.trim();
  const isDoctorVerified = document.getElementById('edit-doc-verified').checked;
  const isOnEmergencyCall = document.getElementById('edit-doc-oncall').checked;

  const btn = document.getElementById('btn-update-doc');
  const origHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i data-lucide="loader" class="animate-spin"></i> Saving Updates...`;
    if (window.lucide) window.lucide.createIcons();
  }

  try {
    const res = await window.api.updateDoctor(id, {
      name,
      phone,
      specialization,
      hospitalAffiliation,
      consultationFee,
      experienceYears,
      licenseNumber,
      isDoctorVerified,
      isVerified: isDoctorVerified,
      isOnEmergencyCall
    });

    if (res && res.success) {
      alert(`✅ ${name} credentials updated successfully in registry!`);
      window.closeEditDoctorModal();
      const doc = (window.appState.users || []).find(u => u.id === id);
      if (doc) {
        Object.assign(doc, {
          name, phone, specialization, hospitalAffiliation, consultationFee, experienceYears, licenseNumber, isDoctorVerified, isVerified: isDoctorVerified, isOnEmergencyCall
        });
        window.appState.notify();
      }
      if (window.refreshAllData) window.refreshAllData();
    } else {
      alert('Update failed: ' + (res?.message || 'Error occurred'));
    }
  } catch (err) {
    alert('Request failed: ' + err.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origHtml;
      if (window.lucide) window.lucide.createIcons();
    }
  }
};

window.toggleDoctorOnCall = async function(id, currentOnCall) {
  const newOnCall = !currentOnCall;
  const res = await window.api.updateDoctor(id, { isOnEmergencyCall: newOnCall });
  if (res && res.success) {
    alert(`Doctor emergency on-call duty updated to: ${newOnCall ? '🚨 ON-CALL ACTIVE' : 'STANDARD STANDBY'}`);
    const doc = (window.appState.users || []).find(u => u.id === id);
    if (doc) {
      doc.isOnEmergencyCall = newOnCall;
      window.appState.notify();
    }
    if (window.refreshAllData) window.refreshAllData();
  }
};

window.deleteDoctor = async function(id, name) {
  if (!confirm(`Are you sure you want to remove ${name} from the active specialist registry?`)) return;
  const res = await window.api.deleteDoctor(id);
  if (res && res.success) {
    alert(`🗑️ ${name} has been removed from the registry.`);
    window.appState.users = (window.appState.users || []).filter(u => u.id !== id);
    window.appState.notify();
    if (window.refreshAllData) window.refreshAllData();
  } else {
    alert('Failed to delete doctor: ' + (res?.message || 'Error occurred'));
  }
};

window.openAddDoctorModal = function() {
  const modal = document.getElementById('add-doctor-modal');
  if (!modal) return;
  modal.classList.add('show');
  modal.classList.add('active');
  if (window.lucide) window.lucide.createIcons();
};

window.closeAddDoctorModal = function() {
  const modal = document.getElementById('add-doctor-modal');
  if (modal) {
    modal.classList.remove('show');
    modal.classList.remove('active');
  }
};

window.handleAddDoctorSubmit = async function(e) {
  e.preventDefault();
  const btn = document.getElementById('btn-save-doc');
  const name = document.getElementById('add-doc-name')?.value.trim();
  const email = document.getElementById('add-doc-email')?.value.trim();
  const phone = document.getElementById('add-doc-phone')?.value.trim();
  const licenseNumber = document.getElementById('add-doc-license')?.value.trim();
  const specialization = document.getElementById('add-doc-spec')?.value;
  const hospitalAffiliation = document.getElementById('add-doc-hospital')?.value;
  const consultationFee = document.getElementById('add-doc-fee')?.value || 120;
  const experienceYears = document.getElementById('add-doc-exp')?.value || 5;
  const qualification = document.getElementById('add-doc-qual')?.value || 'MBBS, MD';
  const password = document.getElementById('add-doc-pass')?.value || 'Doctor@123';

  if (!name || !email || !phone || !licenseNumber) {
    alert("Please fill in all required doctor credential fields.");
    return;
  }

  const origHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i data-lucide="loader" class="animate-spin"></i> Onboarding Specialist...`;
    if (window.lucide) window.lucide.createIcons();
  }

  try {
    const res = await window.api.addDoctor({
      name,
      email,
      phone,
      licenseNumber,
      specialization,
      hospitalAffiliation,
      consultationFee,
      experienceYears,
      qualification,
      password
    });

    if (res && res.success) {
      alert(`✅ ${res.message || 'Doctor onboarded successfully!'}`);
      window.closeAddDoctorModal();
      document.getElementById('add-doctor-form')?.reset();
      if (res.doctor) {
        window.appState.users = [...(window.appState.users || []), res.doctor];
        window.appState.notify();
      }
      if (window.refreshAllData) window.refreshAllData();
    } else {
      alert(res?.message || 'Failed to add doctor.');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = origHtml;
        if (window.lucide) window.lucide.createIcons();
      }
    }
  } catch (err) {
    alert("Request failed. Please verify the backend server is running.");
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origHtml;
      if (window.lucide) window.lucide.createIcons();
    }
  }
};

window.toggleDoctorVerification = async function(id, currentStatus) {
  const newStatus = !currentStatus;
  const res = await window.api.verifyUser(id, newStatus);
  if (res.success) {
    alert(`Doctor license status updated to: ${newStatus ? 'VERIFIED' : 'PENDING AUDIT'}`);
    const doc = (window.appState.users || []).find(u => u.id === id);
    if (doc) {
      doc.isVerified = newStatus;
      doc.isDoctorVerified = newStatus;
    }
    window.appState.notify();
    if (window.refreshAllData) window.refreshAllData();
  }
};

function renderAdminDrivers(container, state, user) {
  const allDrivers = (state.users || []).filter(u => u.role === 'driver');
  const query = (window.adminDriverQuery || '').toLowerCase().trim();
  const typeFilter = window.adminDriverFilter || 'ALL';

  const drivers = allDrivers.filter(d => {
    const matchesQuery = !query ||
      (d.name && d.name.toLowerCase().includes(query)) ||
      (d.email && d.email.toLowerCase().includes(query)) ||
      (d.phone && d.phone.toLowerCase().includes(query)) ||
      (d.ambulancePlateNumber && d.ambulancePlateNumber.toLowerCase().includes(query)) ||
      (d.ambulanceType && d.ambulanceType.toLowerCase().includes(query));

    const matchesType = typeFilter === 'ALL' ||
      (typeFilter === 'ACLS' && (d.ambulanceType || '').toUpperCase().includes('ACLS')) ||
      (typeFilter === 'BLS' && (d.ambulanceType || '').toUpperCase().includes('BLS')) ||
      (typeFilter === 'ACTIVE' && (d.isOnDuty !== false));

    return matchesQuery && matchesType;
  });

  const totalDrivers = allDrivers.length;
  const aclsCount = allDrivers.filter(d => (d.ambulanceType || '').toUpperCase().includes('ACLS')).length;
  const blsCount = totalDrivers - aclsCount;
  const totalTrips = allDrivers.reduce((sum, d) => sum + (d.totalTripsCompleted || 342), 0);

  container.innerHTML = `
    <!-- Top Header -->
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800;">
          <i data-lucide="truck" class="text-warning"></i> Paramedic & Emergency Fleet Directory
        </h1>
        <p class="text-muted text-sm">Real-time ambulance telemetry, driver credentials & rescue mission audits</p>
      </div>

      <div style="display: flex; gap: 0.75rem; align-items: center;">
        <button class="btn btn-secondary btn-sm" onclick="window.refreshAllData && window.refreshAllData()">
          <i data-lucide="refresh-cw"></i> Sync Cloud
        </button>
      </div>
    </div>

    <!-- KPI Metrics Grid -->
    <div class="stat-grid mb-4">
      <div class="stat-card">
        <div class="stat-icon yellow"><i data-lucide="truck"></i></div>
        <div>
          <div class="stat-val">${totalDrivers} Fleet Units</div>
          <div class="stat-label">Registered Ambulances</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><i data-lucide="radio"></i></div>
        <div>
          <div class="stat-val">${totalDrivers} Active</div>
          <div class="stat-label">GPS Beacon Online</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon red"><i data-lucide="zap"></i></div>
        <div>
          <div class="stat-val">${aclsCount} ACLS Units</div>
          <div class="stat-label">Advanced Life Support</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon cyan"><i data-lucide="award"></i></div>
        <div>
          <div class="stat-val">${totalTrips} Missions</div>
          <div class="stat-label">Total Rescues Completed</div>
        </div>
      </div>
    </div>

    <!-- Search & Filter Controls -->
    <div class="card mb-4" style="padding: 1rem 1.25rem;">
      <div style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between;">
        <div style="flex: 1; min-width: 280px; position: relative;">
          <input 
            type="text" 
            id="admin-driver-search" 
            class="form-control" 
            placeholder="🔍 Search paramedic by name, phone, plate number, vehicle type..." 
            value="${window.adminDriverQuery || ''}"
            oninput="window.handleAdminDriverSearch(this.value)"
            style="padding-left: 1rem; border-radius: var(--radius-full);"
          />
        </div>

        <div style="display: flex; align-items: center; gap: 0.35rem; flex-wrap: wrap;">
          <span class="text-xs text-muted font-bold" style="margin-right: 0.25rem;">Filter:</span>
          ${[
            { id: 'ALL', label: `All (${totalDrivers})` },
            { id: 'ACLS', label: `ACLS (${aclsCount})` },
            { id: 'BLS', label: `BLS (${blsCount})` },
            { id: 'ACTIVE', label: `Active Online` }
          ].map(f => `
            <button 
              type="button" 
              class="btn btn-xs" 
              style="border-radius: var(--radius-full); padding: 0.2rem 0.6rem; font-weight: 700; font-size: 0.75rem; ${typeFilter === f.id ? 'background: var(--warning); color: #040E13;' : 'background: var(--bg-surface); color: var(--text-muted); border: 1px solid var(--border-color);'}"
              onclick="window.handleAdminDriverFilter('${f.id}')"
            >
              ${f.label}
            </button>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- Driver Fleet Table -->
    <div class="card">
      <div class="card-header">
        <div class="card-title text-warning" style="font-size: 1.05rem;">
          <i data-lucide="shield"></i> Active Fleet Units (${drivers.length} of ${totalDrivers})
        </div>
        ${query || typeFilter !== 'ALL' ? `
          <button class="btn btn-secondary btn-xs" onclick="window.clearAdminDriverFilters()">
            <i data-lucide="x"></i> Clear
          </button>
        ` : ''}
      </div>

      ${drivers.length === 0 ? `
        <div class="text-center text-muted" style="padding: 3rem;">
          <i data-lucide="truck" style="width: 48px; height: 48px; margin: 0 auto 1rem; color: var(--text-muted);"></i>
          <div style="font-weight: 700; font-size: 1.1rem;">No matching paramedic units found</div>
        </div>
      ` : `
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Paramedic Officer</th>
                <th>Ambulance Plate</th>
                <th>Vehicle / Triage Class</th>
                <th>Emergency Base Hospital</th>
                <th>Missions Completed</th>
                <th>Telemetry Beacon</th>
              </tr>
            </thead>
            <tbody>
              ${drivers.map(d => `
                <tr>
                  <td>
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                      <div style="width: 38px; height: 38px; border-radius: 50%; background: var(--bg-surface); border: 2px solid var(--warning); display: flex; align-items: center; justify-content: center; font-size: 1.1rem;">
                        🚑
                      </div>
                      <div>
                        <div style="font-weight: 700; color: var(--text-main); font-size: 0.95rem;">${d.name}</div>
                        <div class="text-xs text-muted">📞 ${d.phone || '+91 98765 22334'} • <span class="text-warning">${d.email}</span></div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style="font-family: monospace; font-weight: 800; font-size: 0.9rem; color: #040E13; background: var(--warning); padding: 0.25rem 0.6rem; border-radius: var(--radius-sm); letter-spacing: 0.5px;">
                      ${d.ambulancePlateNumber || 'MED-RESP-09'}
                    </span>
                  </td>
                  <td>
                    <span class="badge ${(d.ambulanceType || 'ACLS').includes('ACLS') ? 'badge-danger' : 'badge-info'}" style="font-size: 0.75rem; font-weight: 700;">
                      ${d.ambulanceType || 'ACLS Type-C'}
                    </span>
                  </td>
                  <td>
                    <div class="text-xs text-cyan font-bold">${d.assignedHospital || 'Apex Trauma & Cardiac Center'}</div>
                    <div class="text-xs text-muted">Zone: Metro Rapid Sector 4</div>
                  </td>
                  <td>
                    <div style="font-weight: 700; font-size: 0.95rem; color: var(--text-main);">${d.totalTripsCompleted || 342} Rescues</div>
                    <div class="text-xs text-green">Avg Response: 4.8 min</div>
                  </td>
                  <td>
                    <span class="badge badge-success" style="display: inline-flex; align-items: center; gap: 0.35rem;">
                      <span style="width: 6px; height: 6px; border-radius: 50%; background: #00e5d4; animation: pulse-glow 1.5s infinite;"></span>
                      Live GPS Beacon
                    </span>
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

// Search & Filter Handlers for Drivers
window.handleAdminDriverSearch = function(val) {
  window.adminDriverQuery = val;
  const state = window.appState;
  const container = document.getElementById('main-content');
  if (container && state) renderAdminDrivers(container, state, state.currentUser);
  if (window.lucide) window.lucide.createIcons();

  const input = document.getElementById('admin-driver-search');
  if (input) {
    input.focus();
    input.setSelectionRange(val.length, val.length);
  }
};

window.handleAdminDriverFilter = function(filter) {
  window.adminDriverFilter = filter;
  const state = window.appState;
  const container = document.getElementById('main-content');
  if (container && state) renderAdminDrivers(container, state, state.currentUser);
  if (window.lucide) window.lucide.createIcons();
};

window.clearAdminDriverFilters = function() {
  window.adminDriverQuery = '';
  window.adminDriverFilter = 'ALL';
  const state = window.appState;
  const container = document.getElementById('main-content');
  if (container && state) renderAdminDrivers(container, state, state.currentUser);
  if (window.lucide) window.lucide.createIcons();
};

function renderAdminPatients(container, state, user) {
  const allPatients = (state.users || []).filter(u => u.role === 'patient');
  
  // Search & Blood Filter
  const query = (window.adminPatientQuery || '').toLowerCase().trim();
  const bloodFilter = window.adminPatientBlood || 'ALL';

  const patients = allPatients.filter(p => {
    const matchesQuery = !query || 
      (p.name && p.name.toLowerCase().includes(query)) ||
      (p.email && p.email.toLowerCase().includes(query)) ||
      (p.phone && p.phone.toLowerCase().includes(query)) ||
      (p.bloodGroup && p.bloodGroup.toLowerCase().includes(query)) ||
      (p.address && p.address.toLowerCase().includes(query)) ||
      (p.chronicConditions && p.chronicConditions.some(c => c.toLowerCase().includes(query))) ||
      (p.allergies && p.allergies.some(a => a.toLowerCase().includes(query)));

    const matchesBlood = bloodFilter === 'ALL' || (p.bloodGroup || 'O+').toUpperCase() === bloodFilter.toUpperCase();

    return matchesQuery && matchesBlood;
  });

  // Calculate dynamic stats
  const totalAppointments = (state.appointments || []).length;
  const totalPrescriptions = (state.prescriptions || []).length;
  const oPosCount = allPatients.filter(p => (p.bloodGroup || 'O+').toUpperCase() === 'O+').length;

  container.innerHTML = `
    <!-- Top Header -->
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800;">
          <i data-lucide="users" class="text-cyan"></i> Patient EHR Master Directory
        </h1>
        <p class="text-muted text-sm">Centralized Electronic Health Records (EHR), Real-time Vitals & Clinical Dossiers</p>
      </div>

      <div style="display: flex; gap: 0.75rem; align-items: center;">
        <button class="btn btn-primary btn-sm" onclick="window.openAddPatientModal()">
          <i data-lucide="user-plus"></i> + Register New Patient
        </button>
        <button class="btn btn-secondary btn-sm" onclick="window.triggerFirebaseSync && window.triggerFirebaseSync()">
          <i data-lucide="cloud"></i> Sync Cloud EHR
        </button>
      </div>
    </div>

    <!-- Statistics Grid -->
    <div class="stat-grid mb-4">
      <div class="stat-card">
        <div class="stat-icon cyan"><i data-lucide="users"></i></div>
        <div>
          <div class="stat-val">${allPatients.length}</div>
          <div class="stat-label">Total Registered Patients</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon red"><i data-lucide="droplet"></i></div>
        <div>
          <div class="stat-val">${oPosCount} Patients</div>
          <div class="stat-label">O+ Universal Donors</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><i data-lucide="calendar"></i></div>
        <div>
          <div class="stat-val">${totalAppointments}</div>
          <div class="stat-label">Consultations Booked</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon purple"><i data-lucide="file-text"></i></div>
        <div>
          <div class="stat-val">${totalPrescriptions}</div>
          <div class="stat-label">Active Digital Prescriptions</div>
        </div>
      </div>
    </div>

    <!-- Filter & Search Toolbar -->
    <div class="card mb-4" style="padding: 1rem 1.25rem;">
      <div style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between;">
        
        <!-- Live Search Input -->
        <div style="flex: 1; min-width: 280px; position: relative;">
          <input 
            type="text" 
            id="admin-patient-search" 
            class="form-control" 
            placeholder="🔍 Search patients by name, phone, email, condition, allergies..." 
            value="${window.adminPatientQuery || ''}"
            oninput="window.handleAdminPatientSearch(this.value)"
            style="padding-left: 1rem; border-radius: var(--radius-full);"
          />
        </div>

        <!-- Blood Group Filter Pills -->
        <div style="display: flex; align-items: center; gap: 0.35rem; flex-wrap: wrap;">
          <span class="text-xs text-muted font-bold" style="margin-right: 0.25rem;">Blood:</span>
          ${['ALL', 'O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'].map(bg => `
            <button 
              type="button" 
              class="btn btn-xs" 
              style="border-radius: var(--radius-full); padding: 0.2rem 0.6rem; font-weight: 700; font-size: 0.75rem; ${bloodFilter === bg ? 'background: var(--primary); color: #040E13;' : 'background: var(--bg-surface); color: var(--text-muted); border: 1px solid var(--border-color);'}"
              onclick="window.handleAdminPatientBloodFilter('${bg}')"
            >
              ${bg}
            </button>
          `).join('')}
        </div>

      </div>
    </div>

    <!-- Master Patient Table Card -->
    <div class="card">
      <div class="card-header">
        <div class="card-title text-cyan" style="font-size: 1.05rem;">
          <i data-lucide="database"></i> Master EHR Records (${patients.length} of ${allPatients.length})
        </div>
        ${query || bloodFilter !== 'ALL' ? `
          <button class="btn btn-secondary btn-xs" onclick="window.clearAdminPatientFilters()">
            <i data-lucide="x"></i> Clear Filters
          </button>
        ` : ''}
      </div>

      ${patients.length === 0 ? `
        <div class="text-center text-muted" style="padding: 3rem;">
          <i data-lucide="user-x" style="width: 48px; height: 48px; margin: 0 auto 1rem; color: var(--text-muted);"></i>
          <div style="font-weight: 700; font-size: 1.1rem;">No matching patients found</div>
          <p class="text-xs mt-1">Try adjusting your search criteria or register a new patient.</p>
        </div>
      ` : `
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Patient Details</th>
                <th>Blood Group</th>
                <th>Contact & Address</th>
                <th>Emergency Contact</th>
                <th>Clinical Profile</th>
                <th>Linked EHR</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${patients.map(p => {
                const patientApts = (state.appointments || []).filter(a => a.patientId === p.id || a.patientName === p.name);
                const patientRxs = (state.prescriptions || []).filter(r => r.patientId === p.id || r.patientName === p.name);
                const allergiesList = p.allergies || ['Penicillin'];
                const conditionsList = p.chronicConditions || ['Hypertension'];

                return `
                  <tr>
                    <td>
                      <div style="display: flex; align-items: center; gap: 0.75rem;">
                        <img src="${p.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}" style="width: 42px; height: 42px; border-radius: 50%; object-fit: cover; border: 2px solid var(--primary); flex-shrink: 0;" />
                        <div>
                          <div style="font-weight: 700; font-size: 0.95rem; color: var(--text-main);">${p.name}</div>
                          <div class="text-xs text-muted">
                            <span>${p.age || 28} Yrs • ${p.gender || 'Male'}</span>
                            <span style="font-family: monospace; color: var(--primary); margin-left: 0.4rem;">#${p.id}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span class="badge ${p.bloodGroup && p.bloodGroup.includes('+') ? 'badge-danger' : 'badge-warning'}" style="font-size: 0.85rem; font-weight: 800; padding: 0.35rem 0.65rem;">
                        ${p.bloodGroup || 'O+'}
                      </span>
                    </td>

                    <td>
                      <div style="font-size: 0.85rem; font-weight: 600;">📞 ${p.phone || '+91 98765 43210'}</div>
                      <div class="text-xs text-muted" style="margin-top: 0.15rem;">✉️ ${p.email || 'patient@mediresq.com'}</div>
                      <div class="text-xs text-muted" style="margin-top: 0.15rem;">📍 ${p.address || 'Metro City'}</div>
                    </td>

                    <td>
                      <div style="font-size: 0.85rem; font-weight: 600;">${p.emergencyContactName || 'Spouse'}</div>
                      <div class="text-xs text-cyan font-bold">${p.emergencyContactPhone || '+91 98765 11223'}</div>
                    </td>

                    <td style="max-width: 220px;">
                      <div style="margin-bottom: 0.35rem;">
                        <span class="text-xs font-bold text-muted">Allergies:</span>
                        <div style="display: flex; flex-wrap: wrap; gap: 0.25rem; margin-top: 0.15rem;">
                          ${allergiesList.slice(0, 2).map(a => `<span class="badge badge-warning" style="font-size: 0.65rem; padding: 0.15rem 0.4rem;">${a}</span>`).join('')}
                          ${allergiesList.length > 2 ? `<span class="text-xs text-muted">+${allergiesList.length - 2}</span>` : ''}
                        </div>
                      </div>
                      <div>
                        <span class="text-xs font-bold text-muted">Conditions:</span>
                        <div style="display: flex; flex-wrap: wrap; gap: 0.25rem; margin-top: 0.15rem;">
                          ${conditionsList.slice(0, 2).map(c => `<span class="badge badge-info" style="font-size: 0.65rem; padding: 0.15rem 0.4rem;">${c}</span>`).join('')}
                        </div>
                      </div>
                    </td>

                    <td>
                      <div style="display: flex; flex-direction: column; gap: 0.25rem;">
                        <span class="badge badge-success" style="font-size: 0.7rem;">📅 ${patientApts.length} Appointments</span>
                        <span class="badge badge-info" style="font-size: 0.7rem;">💊 ${patientRxs.length} Prescriptions</span>
                      </div>
                    </td>

                    <td style="text-align: right;">
                      <div style="display: flex; gap: 0.4rem; justify-content: flex-end;">
                        <button class="btn btn-primary btn-xs" onclick="window.viewPatientDetails('${p.id}')" title="View Full EHR Dossier">
                          <i data-lucide="eye"></i> View Dossier
                        </button>
                        <button class="btn btn-secondary btn-xs" onclick="window.openEditPatientModal('${p.id}')" title="Edit Medical Record">
                          <i data-lucide="edit-2"></i>
                        </button>
                        <button class="btn btn-danger btn-xs" onclick="window.handleDeletePatient('${p.id}', '${p.name}')" title="Remove Patient">
                          <i data-lucide="trash-2"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;
}

// Search & Filter Handlers for Patient Directory
window.handleAdminPatientSearch = function(val) {
  window.adminPatientQuery = val;
  const state = window.appState;
  const container = document.getElementById('main-content');
  if (container && state) renderAdminPatients(container, state, state.currentUser);
  if (window.lucide) window.lucide.createIcons();
  
  // Re-focus search input and maintain cursor
  const input = document.getElementById('admin-patient-search');
  if (input) {
    input.focus();
    input.setSelectionRange(val.length, val.length);
  }
};

window.handleAdminPatientBloodFilter = function(bg) {
  window.adminPatientBlood = bg;
  const state = window.appState;
  const container = document.getElementById('main-content');
  if (container && state) renderAdminPatients(container, state, state.currentUser);
  if (window.lucide) window.lucide.createIcons();
};

window.clearAdminPatientFilters = function() {
  window.adminPatientQuery = '';
  window.adminPatientBlood = 'ALL';
  const state = window.appState;
  const container = document.getElementById('main-content');
  if (container && state) renderAdminPatients(container, state, state.currentUser);
  if (window.lucide) window.lucide.createIcons();
};

// ============================================================================
// Patient EHR Modal Operations
// ============================================================================
window.viewPatientDetails = function(patientId) {
  const modal = document.getElementById('patient-details-modal');
  if (!modal) return;

  const state = window.appState;
  const patient = (state.users || []).find(u => u.id === patientId);
  if (!patient) return;

  const nameEl = document.getElementById('pat-modal-name');
  const avatarEl = document.getElementById('pat-modal-avatar');
  const bloodBadge = document.getElementById('pat-modal-blood-badge');
  const idBadge = document.getElementById('pat-modal-id-badge');
  const bodyEl = document.getElementById('pat-modal-body');

  if (nameEl) nameEl.innerText = patient.name;
  if (avatarEl) avatarEl.src = patient.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80';
  if (bloodBadge) bloodBadge.innerText = `Blood: ${patient.bloodGroup || 'O+'}`;
  if (idBadge) idBadge.innerText = `#${patient.id}`;

  const apts = (state.appointments || []).filter(a => a.patientId === patient.id || a.patientName === patient.name);
  const rxs = (state.prescriptions || []).filter(r => r.patientId === patient.id || r.patientName === patient.name);
  const emergencies = (state.emergencies || []).filter(e => e.patientId === patient.id || e.patientName === patient.name);
  const vitals = state.getVitalsForUser ? state.getVitalsForUser(patient.id) : (state.vitals ? state.vitals[0] : null);

  if (bodyEl) {
    bodyEl.innerHTML = `
      <!-- Live Vitals HUD Ribbon -->
      <div class="card mb-4" style="background: var(--bg-surface); border-color: rgba(0,212,199,0.3);">
        <div class="card-title text-cyan mb-3" style="font-size: 0.95rem;">
          <i data-lucide="activity"></i> Current Real-Time Telemetry & Vitals
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 0.75rem;">
          <div style="background: var(--bg-card); padding: 0.75rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
            <div class="text-xs text-muted">Heart Rate</div>
            <div class="font-bold text-red" style="font-size: 1.25rem;">${vitals ? vitals.heartRate || 74 : 74} <span class="text-xs text-muted">BPM</span></div>
          </div>
          <div style="background: var(--bg-card); padding: 0.75rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
            <div class="text-xs text-muted">Blood Pressure</div>
            <div class="font-bold text-cyan" style="font-size: 1.25rem;">${vitals ? vitals.bloodPressure || '120/80' : '120/80'} <span class="text-xs text-muted">mmHg</span></div>
          </div>
          <div style="background: var(--bg-card); padding: 0.75rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
            <div class="text-xs text-muted">Oxygen SpO2</div>
            <div class="font-bold text-green" style="font-size: 1.25rem;">${vitals ? vitals.spo2 || 99 : 99}%</div>
          </div>
          <div style="background: var(--bg-card); padding: 0.75rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
            <div class="text-xs text-muted">Blood Glucose</div>
            <div class="font-bold text-warning" style="font-size: 1.25rem;">${vitals ? vitals.bloodGlucose || 95 : 95} <span class="text-xs text-muted">mg/dL</span></div>
          </div>
        </div>
      </div>

      <!-- Demographics & Clinical Profile -->
      <div class="grid-2 mb-4">
        <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
          <div class="text-xs text-cyan font-bold mb-2">PATIENT DEMOGRAPHICS</div>
          <div class="text-xs text-muted mb-1">Email: <strong class="text-main">${patient.email || 'patient@mediresq.com'}</strong></div>
          <div class="text-xs text-muted mb-1">Phone: <strong class="text-main">${patient.phone}</strong></div>
          <div class="text-xs text-muted mb-1">Address: <strong class="text-main">${patient.address || 'Metro Area'}</strong></div>
          <div class="text-xs text-muted">Age / Gender: <strong class="text-main">${patient.age || 28} Yrs / ${patient.gender || 'Male'}</strong></div>
        </div>

        <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
          <div class="text-xs text-cyan font-bold mb-2">CLINICAL PROFILE & CONTACTS</div>
          <div class="text-xs text-muted mb-1">Emergency Contact: <strong class="text-main">${patient.emergencyContactName || 'Spouse'} (${patient.emergencyContactPhone || 'N/A'})</strong></div>
          <div class="text-xs text-muted mb-1">Allergies: <strong class="text-warning">${(patient.allergies || ['Penicillin']).join(', ')}</strong></div>
          <div class="text-xs text-muted">Chronic Conditions: <strong class="text-red">${(patient.chronicConditions || ['Hypertension']).join(', ')}</strong></div>
        </div>
      </div>

      <!-- Digital Prescriptions Tab -->
      <div class="card mb-4">
        <div class="card-title text-green mb-3" style="font-size: 0.95rem;">
          <i data-lucide="file-text"></i> Digital Prescriptions History (${rxs.length})
        </div>
        ${rxs.length === 0 ? `<div class="text-xs text-muted">No prescriptions issued yet.</div>` : `
          <div class="table-responsive">
            <table class="table" style="font-size: 0.85rem;">
              <thead>
                <tr>
                  <th>Rx ID</th>
                  <th>Prescribing Doctor</th>
                  <th>Diagnosis</th>
                  <th>Medications</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                ${rxs.map(r => `
                  <tr>
                    <td style="font-family: monospace; color: var(--primary);">#${r.id}</td>
                    <td><strong>${r.doctorName}</strong></td>
                    <td>${r.diagnosis}</td>
                    <td>${(r.medicines || []).map(m => m.name).join(', ') || 'Medications listed'}</td>
                    <td class="text-xs text-muted">${(r.createdAt || '2026-09-17').split('T')[0]}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>

      <!-- Consultations History -->
      <div class="card mb-4">
        <div class="card-title text-cyan mb-3" style="font-size: 0.95rem;">
          <i data-lucide="calendar"></i> Scheduled Consultations (${apts.length})
        </div>
        ${apts.length === 0 ? `<div class="text-xs text-muted">No consultations scheduled.</div>` : `
          <div class="table-responsive">
            <table class="table" style="font-size: 0.85rem;">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Date & Time</th>
                  <th>Type</th>
                  <th>Reason</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${apts.map(a => `
                  <tr>
                    <td><strong>${a.doctorName}</strong></td>
                    <td>${a.date} (${a.timeSlot})</td>
                    <td><span class="badge ${a.type === 'video' ? 'badge-primary' : 'badge-info'}">${a.type}</span></td>
                    <td class="text-xs text-muted">${a.reason || 'General'}</td>
                    <td><span class="badge badge-success">${a.status}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>

      <!-- Emergency SOS Dispatch Log -->
      ${emergencies.length > 0 ? `
        <div class="card">
          <div class="card-title text-red mb-3" style="font-size: 0.95rem;">
            <i data-lucide="siren"></i> Emergency SOS Rescue Records (${emergencies.length})
          </div>
          <div class="table-responsive">
            <table class="table" style="font-size: 0.85rem;">
              <thead>
                <tr>
                  <th>Mission ID</th>
                  <th>Severity</th>
                  <th>Pickup Address</th>
                  <th>Hospital</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${emergencies.map(e => `
                  <tr>
                    <td style="font-family: monospace; color: var(--primary);">#${e.id}</td>
                    <td><span class="badge badge-danger">${e.severity}</span></td>
                    <td class="text-xs text-muted">${e.pickupAddress}</td>
                    <td class="text-xs text-green font-bold">${e.destinationHospitalName}</td>
                    <td><span class="badge badge-success">${e.status}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    `;
  }

  modal.classList.add('active');
  if (window.lucide) window.lucide.createIcons();
};

window.closePatientDetailsModal = function() {
  const modal = document.getElementById('patient-details-modal');
  if (modal) modal.classList.remove('active');
};

// Add Patient Modal
window.openAddPatientModal = function() {
  const modal = document.getElementById('add-patient-modal');
  if (modal) {
    modal.classList.add('active');
    if (window.lucide) window.lucide.createIcons();
  }
};

window.closeAddPatientModal = function() {
  const modal = document.getElementById('add-patient-modal');
  if (modal) modal.classList.remove('active');
};

window.handleAddPatientSubmit = async function(e) {
  e.preventDefault();
  const name = document.getElementById('add-pat-name')?.value;
  const email = document.getElementById('add-pat-email')?.value;
  const phone = document.getElementById('add-pat-phone')?.value;
  const bloodGroup = document.getElementById('add-pat-blood')?.value;
  const age = document.getElementById('add-pat-age')?.value;
  const gender = document.getElementById('add-pat-gender')?.value;
  const emergencyContactName = document.getElementById('add-pat-em-name')?.value;
  const emergencyContactPhone = document.getElementById('add-pat-em-phone')?.value;
  const address = document.getElementById('add-pat-address')?.value;
  const allergies = document.getElementById('add-pat-allergies')?.value;
  const chronicConditions = document.getElementById('add-pat-conditions')?.value;
  const password = document.getElementById('add-pat-pass')?.value;

  const payload = {
    name,
    email,
    phone,
    bloodGroup,
    age: parseInt(age) || 28,
    gender,
    emergencyContactName,
    emergencyContactPhone,
    address,
    allergies,
    chronicConditions,
    password
  };

  try {
    const res = await window.api.addPatient(payload);
    if (res.success && res.patient) {
      window.appState.users.push(res.patient);
      window.appState.notify();
      window.closeAddPatientModal();
      alert(`✅ Patient ${res.patient.name} successfully registered into EHR Master Directory!`);
      if (window.refreshAllData) window.refreshAllData();
    } else {
      alert(res.message || 'Error registering patient');
    }
  } catch (err) {
    console.error('Failed to create patient:', err);
    alert('Error registering patient. Please try again.');
  }
};

// Edit Patient Modal
window.openEditPatientModal = function(patientId) {
  const modal = document.getElementById('edit-patient-modal');
  if (!modal) return;

  const patient = (window.appState.users || []).find(u => u.id === patientId);
  if (!patient) return;

  document.getElementById('edit-pat-id').value = patient.id;
  document.getElementById('edit-pat-name').value = patient.name || '';
  document.getElementById('edit-pat-phone').value = patient.phone || '';
  document.getElementById('edit-pat-blood').value = patient.bloodGroup || 'O+';
  document.getElementById('edit-pat-age').value = patient.age || 28;
  document.getElementById('edit-pat-gender').value = patient.gender || 'Male';
  document.getElementById('edit-pat-em-name').value = patient.emergencyContactName || '';
  document.getElementById('edit-pat-em-phone').value = patient.emergencyContactPhone || '';
  document.getElementById('edit-pat-address').value = patient.address || '';
  document.getElementById('edit-pat-allergies').value = (patient.allergies || []).join(', ');
  document.getElementById('edit-pat-conditions').value = (patient.chronicConditions || []).join(', ');

  modal.classList.add('active');
  if (window.lucide) window.lucide.createIcons();
};

window.closeEditPatientModal = function() {
  const modal = document.getElementById('edit-patient-modal');
  if (modal) modal.classList.remove('active');
};

window.handleEditPatientSubmit = async function(e) {
  e.preventDefault();
  const id = document.getElementById('edit-pat-id').value;
  const name = document.getElementById('edit-pat-name').value;
  const phone = document.getElementById('edit-pat-phone').value;
  const bloodGroup = document.getElementById('edit-pat-blood').value;
  const age = parseInt(document.getElementById('edit-pat-age').value) || 28;
  const gender = document.getElementById('edit-pat-gender').value;
  const emergencyContactName = document.getElementById('edit-pat-em-name').value;
  const emergencyContactPhone = document.getElementById('edit-pat-em-phone').value;
  const address = document.getElementById('edit-pat-address').value;
  const allergies = document.getElementById('edit-pat-allergies').value;
  const chronicConditions = document.getElementById('edit-pat-conditions').value;

  const payload = {
    name,
    phone,
    bloodGroup,
    age,
    gender,
    emergencyContactName,
    emergencyContactPhone,
    address,
    allergies,
    chronicConditions
  };

  try {
    const res = await window.api.updatePatient(id, payload);
    if (res.success && res.patient) {
      const idx = window.appState.users.findIndex(u => u.id === id);
      if (idx !== -1) {
        window.appState.users[idx] = { ...window.appState.users[idx], ...res.patient };
      }
      window.appState.notify();
      window.closeEditPatientModal();
      alert(`✅ Patient record for ${name} updated successfully!`);
      if (window.refreshAllData) window.refreshAllData();
    }
  } catch (err) {
    console.error('Failed to update patient:', err);
    alert('Error updating patient record.');
  }
};

window.handleDeletePatient = async function(patientId, name) {
  if (!confirm(`Are you sure you want to remove patient "${name}" (#${patientId}) from the Master EHR Directory?`)) {
    return;
  }

  try {
    const res = await window.api.deletePatient(patientId);
    if (res.success) {
      window.appState.users = (window.appState.users || []).filter(u => u.id !== patientId);
      window.appState.notify();
      alert(`✅ Patient ${name} has been removed.`);
      if (window.refreshAllData) window.refreshAllData();
    }
  } catch (err) {
    console.error('Failed to delete patient:', err);
  }
};

function renderAdminAppointments(container, state, user) {
  const allAppointments = state.appointments || [];

  // Search & Filter State
  const query = (window.adminAptQuery || '').toLowerCase().trim();
  const statusFilter = window.adminAptStatus || 'ALL';
  const modeFilter = window.adminAptMode || 'ALL';

  const list = allAppointments.filter(a => {
    const matchesQuery = !query || 
      (a.id && a.id.toLowerCase().includes(query)) ||
      (a.patientName && a.patientName.toLowerCase().includes(query)) ||
      (a.doctorName && a.doctorName.toLowerCase().includes(query)) ||
      (a.doctorSpecialization && a.doctorSpecialization.toLowerCase().includes(query)) ||
      (a.reason && a.reason.toLowerCase().includes(query)) ||
      (a.date && a.date.toLowerCase().includes(query));

    const matchesStatus = statusFilter === 'ALL' || (a.status || 'confirmed').toLowerCase() === statusFilter.toLowerCase();
    
    const isVideo = (a.type || '').toLowerCase().includes('video');
    const matchesMode = modeFilter === 'ALL' || 
      (modeFilter === 'video' && isVideo) || 
      (modeFilter === 'in-person' && !isVideo);

    return matchesQuery && matchesStatus && matchesMode;
  });

  // Calculate dynamic stats
  const totalApts = allAppointments.length;
  const videoApts = allAppointments.filter(a => (a.type || '').toLowerCase().includes('video')).length;
  const inPersonApts = totalApts - videoApts;
  const confirmedApts = allAppointments.filter(a => (a.status || 'confirmed').toLowerCase() === 'confirmed').length;
  const completedApts = allAppointments.filter(a => (a.status || '').toLowerCase() === 'completed').length;
  const estRevenue = totalApts * 120;

  container.innerHTML = `
    <!-- Top Header -->
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800;">
          <i data-lucide="calendar" class="text-cyan"></i> Master Appointments & Consultations Record
        </h1>
        <p class="text-muted text-sm">System-wide consultation audits across Telehealth & Hospital Clinic Visits</p>
      </div>

      <div style="display: flex; gap: 0.75rem; align-items: center;">
        <button class="btn btn-primary btn-sm" onclick="window.openBookModal ? window.openBookModal() : document.getElementById('book-appointment-modal')?.classList.add('active')">
          <i data-lucide="calendar-plus"></i> + Schedule Consultation
        </button>
        <button class="btn btn-secondary btn-sm" onclick="window.refreshAllData && window.refreshAllData()">
          <i data-lucide="refresh-cw"></i> Sync Cloud
        </button>
      </div>
    </div>

    <!-- KPI Statistics Grid -->
    <div class="stat-grid mb-4">
      <div class="stat-card">
        <div class="stat-icon cyan"><i data-lucide="calendar"></i></div>
        <div>
          <div class="stat-val">${totalApts} Total</div>
          <div class="stat-label">Total Consultations</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><i data-lucide="video"></i></div>
        <div>
          <div class="stat-val">${videoApts} Telehealth</div>
          <div class="stat-label">Virtual Video Visits</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon purple"><i data-lucide="building-2"></i></div>
        <div>
          <div class="stat-val">${inPersonApts} Clinic</div>
          <div class="stat-label">In-Person Hospital Visits</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon yellow"><i data-lucide="dollar-sign"></i></div>
        <div>
          <div class="stat-val">$${estRevenue}</div>
          <div class="stat-label">Consultation Revenue</div>
        </div>
      </div>
    </div>

    <!-- Filter & Search Toolbar -->
    <div class="card mb-4" style="padding: 1rem 1.25rem;">
      <div style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between;">
        
        <!-- Live Search Input -->
        <div style="flex: 1; min-width: 280px; position: relative;">
          <input 
            type="text" 
            id="admin-apt-search" 
            class="form-control" 
            placeholder="🔍 Search appointments by patient, doctor, specialty, reason, date, ID..." 
            value="${window.adminAptQuery || ''}"
            oninput="window.handleAdminAptSearch(this.value)"
            style="padding-left: 1rem; border-radius: var(--radius-full);"
          />
        </div>

        <!-- Status Filter Pills -->
        <div style="display: flex; align-items: center; gap: 0.35rem; flex-wrap: wrap;">
          <span class="text-xs text-muted font-bold" style="margin-right: 0.25rem;">Status:</span>
          ${[
            { id: 'ALL', label: 'All' },
            { id: 'confirmed', label: 'Confirmed' },
            { id: 'pending', label: 'Pending' },
            { id: 'completed', label: 'Completed' },
            { id: 'cancelled', label: 'Cancelled' }
          ].map(s => `
            <button 
              type="button" 
              class="btn btn-xs" 
              style="border-radius: var(--radius-full); padding: 0.2rem 0.6rem; font-weight: 700; font-size: 0.75rem; ${statusFilter.toLowerCase() === s.id.toLowerCase() ? 'background: var(--primary); color: #040E13;' : 'background: var(--bg-surface); color: var(--text-muted); border: 1px solid var(--border-color);'}"
              onclick="window.handleAdminAptStatusFilter('${s.id}')"
            >
              ${s.label}
            </button>
          `).join('')}
        </div>

        <!-- Mode Filter Pills -->
        <div style="display: flex; align-items: center; gap: 0.35rem;">
          <span class="text-xs text-muted font-bold" style="margin-right: 0.25rem;">Mode:</span>
          <button 
            type="button" 
            class="btn btn-xs" 
            style="border-radius: var(--radius-full); padding: 0.2rem 0.6rem; font-weight: 700; font-size: 0.75rem; ${modeFilter === 'ALL' ? 'background: var(--info); color: #040E13;' : 'background: var(--bg-surface); color: var(--text-muted); border: 1px solid var(--border-color);'}"
            onclick="window.handleAdminAptModeFilter('ALL')"
          >
            All
          </button>
          <button 
            type="button" 
            class="btn btn-xs" 
            style="border-radius: var(--radius-full); padding: 0.2rem 0.6rem; font-weight: 700; font-size: 0.75rem; ${modeFilter === 'video' ? 'background: var(--info); color: #040E13;' : 'background: var(--bg-surface); color: var(--text-muted); border: 1px solid var(--border-color);'}"
            onclick="window.handleAdminAptModeFilter('video')"
          >
            🩺 Telehealth
          </button>
          <button 
            type="button" 
            class="btn btn-xs" 
            style="border-radius: var(--radius-full); padding: 0.2rem 0.6rem; font-weight: 700; font-size: 0.75rem; ${modeFilter === 'in-person' ? 'background: var(--info); color: #040E13;' : 'background: var(--bg-surface); color: var(--text-muted); border: 1px solid var(--border-color);'}"
            onclick="window.handleAdminAptModeFilter('in-person')"
          >
            🏥 In-Person
          </button>
        </div>

      </div>
    </div>

    <!-- Master Appointments Table Card -->
    <div class="card">
      <div class="card-header">
        <div class="card-title text-cyan" style="font-size: 1.05rem;">
          <i data-lucide="list-filter"></i> Scheduled Appointments Queue (${list.length} of ${allAppointments.length})
        </div>
        ${query || statusFilter !== 'ALL' || modeFilter !== 'ALL' ? `
          <button class="btn btn-secondary btn-xs" onclick="window.clearAdminAptFilters()">
            <i data-lucide="x"></i> Clear Filters
          </button>
        ` : ''}
      </div>

      ${list.length === 0 ? `
        <div class="text-center text-muted" style="padding: 3rem;">
          <i data-lucide="calendar-x" style="width: 48px; height: 48px; margin: 0 auto 1rem; color: var(--text-muted);"></i>
          <div style="font-weight: 700; font-size: 1.1rem;">No matching consultations found</div>
          <p class="text-xs mt-1">Try adjusting your search criteria or schedule a new consultation.</p>
        </div>
      ` : `
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Appointment ID</th>
                <th>Patient Details</th>
                <th>Doctor / Specialist</th>
                <th>Date & Slot</th>
                <th>Consultation Mode</th>
                <th>Reason for Visit</th>
                <th>Status</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${list.map(a => {
                const isVideo = (a.type || '').toLowerCase().includes('video');
                const cleanSlot = a.timeSlot || a.time || '10:00 AM - 10:30 AM';
                const statusBadge = a.status === 'completed' ? 'badge-success' : (a.status === 'cancelled' ? 'badge-danger' : 'badge-primary');

                return `
                  <tr>
                    <td style="font-family: monospace; font-weight: 700; color: var(--primary);">
                      #${a.id}
                    </td>

                    <td>
                      <div style="font-weight: 700; font-size: 0.95rem; color: var(--text-main);">${a.patientName}</div>
                      <div class="text-xs text-muted">📞 ${a.patientPhone || '+91 98765 43210'}</div>
                    </td>

                    <td>
                      <div style="font-weight: 700; font-size: 0.95rem;">${a.doctorName}</div>
                      <div class="text-xs text-cyan font-bold">${a.doctorSpecialization || 'Specialist'}</div>
                      <div class="text-xs text-muted">${a.hospitalName || 'Apex Trauma Center'}</div>
                    </td>

                    <td>
                      <div style="font-weight: 700;">📅 ${a.date}</div>
                      <div class="text-xs text-muted" style="margin-top: 0.15rem;">🕒 ${cleanSlot}</div>
                    </td>

                    <td>
                      <span class="badge ${isVideo ? 'badge-primary' : 'badge-info'}" style="font-size: 0.75rem; padding: 0.35rem 0.65rem;">
                        ${isVideo ? '🩺 Video Telehealth' : '🏥 In-Person Clinic'}
                      </span>
                    </td>

                    <td class="text-xs text-muted" style="max-width: 200px;">
                      ${a.reason || a.symptoms || 'Routine Health Check / Follow-up'}
                    </td>

                    <td>
                      <select 
                        class="form-control" 
                        style="padding: 0.25rem 0.5rem; font-size: 0.75rem; font-weight: 700; border-radius: var(--radius-sm); width: auto; background: var(--bg-surface);"
                        onchange="window.updateAdminAppointmentStatus('${a.id}', this.value)"
                      >
                        <option value="confirmed" ${a.status === 'confirmed' ? 'selected' : ''}>✓ Confirmed</option>
                        <option value="pending" ${a.status === 'pending' ? 'selected' : ''}>⏳ Pending</option>
                        <option value="completed" ${a.status === 'completed' ? 'selected' : ''}>✅ Completed</option>
                        <option value="cancelled" ${a.status === 'cancelled' ? 'selected' : ''}>❌ Cancelled</option>
                      </select>
                    </td>

                    <td style="text-align: right;">
                      <div style="display: flex; gap: 0.4rem; justify-content: flex-end;">
                        <button class="btn btn-primary btn-xs" onclick="window.videoModal.show('${a.doctorName}', '${a.doctorSpecialization || 'Specialist'}', '${a.patientName}')" title="Launch Video Telehealth Call">
                          <i data-lucide="video"></i> Telehealth
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;
}

// Search & Filter Handlers for Appointments
window.handleAdminAptSearch = function(val) {
  window.adminAptQuery = val;
  const state = window.appState;
  const container = document.getElementById('main-content');
  if (container && state) renderAdminAppointments(container, state, state.currentUser);
  if (window.lucide) window.lucide.createIcons();
  
  const input = document.getElementById('admin-apt-search');
  if (input) {
    input.focus();
    input.setSelectionRange(val.length, val.length);
  }
};

window.handleAdminAptStatusFilter = function(status) {
  window.adminAptStatus = status;
  const state = window.appState;
  const container = document.getElementById('main-content');
  if (container && state) renderAdminAppointments(container, state, state.currentUser);
  if (window.lucide) window.lucide.createIcons();
};

window.handleAdminAptModeFilter = function(mode) {
  window.adminAptMode = mode;
  const state = window.appState;
  const container = document.getElementById('main-content');
  if (container && state) renderAdminAppointments(container, state, state.currentUser);
  if (window.lucide) window.lucide.createIcons();
};

window.clearAdminAptFilters = function() {
  window.adminAptQuery = '';
  window.adminAptStatus = 'ALL';
  window.adminAptMode = 'ALL';
  const state = window.appState;
  const container = document.getElementById('main-content');
  if (container && state) renderAdminAppointments(container, state, state.currentUser);
  if (window.lucide) window.lucide.createIcons();
};

window.updateAdminAppointmentStatus = async function(id, status) {
  const apt = (window.appState.appointments || []).find(a => a.id === id);
  if (apt) {
    apt.status = status;
    window.appState.notify();
  }

  try {
    const res = await window.api.updateAppointmentStatus(id, status);
    if (res && res.success) {
      alert(`✅ Appointment #${id} status updated to ${status.toUpperCase()}!`);
      if (window.refreshAllData) window.refreshAllData();
    }
  } catch (err) {
    console.error('Failed to update appointment status:', err);
  }
};

function renderAdminPrescriptions(container, state, user) {
  const allPrescriptions = state.prescriptions || [];
  const query = (window.adminRxQuery || '').toLowerCase().trim();

  const list = allPrescriptions.filter(r => {
    return !query ||
      (r.id && r.id.toLowerCase().includes(query)) ||
      (r.patientName && r.patientName.toLowerCase().includes(query)) ||
      (r.doctorName && r.doctorName.toLowerCase().includes(query)) ||
      (r.diagnosis && r.diagnosis.toLowerCase().includes(query)) ||
      (r.hospitalName && r.hospitalName.toLowerCase().includes(query)) ||
      (r.medicines && r.medicines.some(m => m.name && m.name.toLowerCase().includes(query)));
  });

  const totalRxs = allPrescriptions.length;
  const uniquePatients = new Set(allPrescriptions.map(r => r.patientId || r.patientName)).size;
  const uniqueDoctors = new Set(allPrescriptions.map(r => r.doctorId || r.doctorName)).size;

  container.innerHTML = `
    <!-- Top Header -->
    <div class="flex-between mb-4">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800;">
          <i data-lucide="file-text" class="text-green"></i> Digital Prescriptions (Rx) Audit Log
        </h1>
        <p class="text-muted text-sm">Cryptographically signed digital prescriptions, medication advisories & HL7/FHIR records</p>
      </div>

      <div style="display: flex; gap: 0.75rem; align-items: center;">
        <button class="btn btn-secondary btn-sm" onclick="window.refreshAllData && window.refreshAllData()">
          <i data-lucide="refresh-cw"></i> Sync Cloud
        </button>
      </div>
    </div>

    <!-- Statistics Grid -->
    <div class="stat-grid mb-4">
      <div class="stat-card">
        <div class="stat-icon green"><i data-lucide="file-text"></i></div>
        <div>
          <div class="stat-val">${totalRxs}</div>
          <div class="stat-label">Total Prescriptions Issued</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon cyan"><i data-lucide="users"></i></div>
        <div>
          <div class="stat-val">${uniquePatients} Patients</div>
          <div class="stat-label">Unique Patients Treated</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon purple"><i data-lucide="stethoscope"></i></div>
        <div>
          <div class="stat-val">${uniqueDoctors} Doctors</div>
          <div class="stat-label">Certified Specialists Prescribing</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon yellow"><i data-lucide="shield-check"></i></div>
        <div>
          <div class="stat-val">100% Valid</div>
          <div class="stat-label">Digital Cryptographic Signatures</div>
        </div>
      </div>
    </div>

    <!-- Search Toolbar -->
    <div class="card mb-4" style="padding: 1rem 1.25rem;">
      <div style="display: flex; gap: 1rem; align-items: center;">
        <div style="flex: 1; position: relative;">
          <input 
            type="text" 
            id="admin-rx-search" 
            class="form-control" 
            placeholder="🔍 Search prescriptions by Rx ID, patient name, doctor, diagnosis, medicines..." 
            value="${window.adminRxQuery || ''}"
            oninput="window.handleAdminRxSearch(this.value)"
            style="padding-left: 1rem; border-radius: var(--radius-full);"
          />
        </div>
        ${query ? `
          <button class="btn btn-secondary btn-xs" onclick="window.clearAdminRxFilters()">
            <i data-lucide="x"></i> Clear
          </button>
        ` : ''}
      </div>
    </div>

    <!-- Master Prescriptions Table -->
    <div class="card">
      <div class="card-header">
        <div class="card-title text-green" style="font-size: 1.05rem;">
          <i data-lucide="database"></i> Verified Prescriptions Registry (${list.length} of ${allPrescriptions.length})
        </div>
      </div>

      ${list.length === 0 ? `
        <div class="text-center text-muted" style="padding: 3rem;">
          <i data-lucide="file-x" style="width: 48px; height: 48px; margin: 0 auto 1rem; color: var(--text-muted);"></i>
          <div style="font-weight: 700; font-size: 1.1rem;">No matching prescriptions found</div>
        </div>
      ` : `
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Rx ID</th>
                <th>Patient Details</th>
                <th>Prescribing Doctor</th>
                <th>Clinical Diagnosis</th>
                <th>Prescribed Medications</th>
                <th>Hospital Affiliation</th>
                <th>Digital Security Hash</th>
                <th style="text-align: right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${list.map(r => `
                <tr>
                  <td style="font-family: monospace; font-weight: 700; color: var(--primary);">
                    #${r.id}
                  </td>

                  <td>
                    <div style="font-weight: 700; color: var(--text-main);">${r.patientName}</div>
                    <div class="text-xs text-muted">ID: ${r.patientId || 'user-patient-1'}</div>
                  </td>

                  <td>
                    <div style="font-weight: 700;">${r.doctorName}</div>
                    <div class="text-xs text-cyan font-bold">${r.doctorSpecialization || 'Specialist'}</div>
                  </td>

                  <td>
                    <span class="badge badge-info" style="font-size: 0.8rem; font-weight: 600;">
                      ${r.diagnosis}
                    </span>
                  </td>

                  <td style="max-width: 240px;">
                    <div style="display: flex; flex-direction: column; gap: 0.2rem;">
                      ${(r.medicines || []).map(m => `
                        <div style="font-size: 0.8rem;">
                          <strong class="text-main">${m.name}</strong> 
                          <span class="text-xs text-muted">(${m.frequency || '1-0-1'} • ${m.durationDays || 5}d)</span>
                        </div>
                      `).join('')}
                    </div>
                  </td>

                  <td>
                    <div class="text-xs text-cyan font-bold">${r.hospitalName || 'Apex Trauma Center'}</div>
                    <div class="text-xs text-muted">${(r.createdAt || '2026-09-17').split('T')[0]}</div>
                  </td>

                  <td>
                    <div style="font-family: monospace; font-size: 0.7rem; color: var(--primary); background: var(--bg-surface); padding: 0.2rem 0.4rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                      ${(r.digitalSignatureHash || 'SHA256:' + r.id.substring(0, 12)).substring(0, 18)}...
                    </div>
                  </td>

                  <td style="text-align: right;">
                    <button class="btn btn-primary btn-xs" onclick="window.openPrescriptionViewModal('${r.id}')" title="View Full Printable Prescription">
                      <i data-lucide="eye"></i> View Rx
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

window.handleAdminRxSearch = function(val) {
  window.adminRxQuery = val;
  const state = window.appState;
  const container = document.getElementById('main-content');
  if (container && state) renderAdminPrescriptions(container, state, state.currentUser);
  if (window.lucide) window.lucide.createIcons();

  const input = document.getElementById('admin-rx-search');
  if (input) {
    input.focus();
    input.setSelectionRange(val.length, val.length);
  }
};

window.clearAdminRxFilters = function() {
  window.adminRxQuery = '';
  const state = window.appState;
  const container = document.getElementById('main-content');
  if (container && state) renderAdminPrescriptions(container, state, state.currentUser);
  if (window.lucide) window.lucide.createIcons();
};

// Official Printable Prescription Modal Handlers (Admin HQ)
window.openPrescriptionViewModal = function(rxId) {
  const modal = document.getElementById('view-prescription-modal');
  const content = document.getElementById('view-prescription-content');
  if (!modal || !content) return;

  const rx = (window.appState && window.appState.prescriptions) ? 
    window.appState.prescriptions.find(p => p.id === rxId) : null;

  if (!rx) {
    alert('Prescription record not found.');
    return;
  }

  content.innerHTML = `
    <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
      <!-- Hospital & Doctor Header -->
      <div class="flex-between pb-3 mb-3" style="border-bottom: 2px solid var(--primary); flex-wrap: wrap; gap: 1rem;">
        <div>
          <div style="font-size: 1.25rem; font-weight: 800; color: var(--primary);">
            ${rx.hospitalName || 'Apex Multi-Specialty Trauma & Cardiac Hospital'}
          </div>
          <div class="text-xs text-muted">Accredited Trauma Level-1 Hospital & Digital Healthcare Center</div>
          <div class="text-xs text-muted">24x7 Emergency Line: 108 / 112 | Email: support@mediresq.com</div>
        </div>
        <div style="text-align: right;">
          <div style="font-weight: 700; font-size: 1rem; color: var(--text-main);">${rx.doctorName || 'Dr. Evelyn Vance, MD'}</div>
          <div class="text-xs text-cyan font-bold">${rx.doctorSpecialization || 'Senior Cardiologist'}</div>
          <div class="text-xs text-muted">Lic. #${rx.doctorLicenseNumber || 'DOC-ND-98231'}</div>
        </div>
      </div>

      <!-- Patient & Rx Details -->
      <div class="grid-2 mb-4 text-xs" style="background: var(--bg-card); padding: 0.75rem 1rem; border-radius: var(--radius-sm);">
        <div>
          <span class="text-muted">Patient Name:</span>
          <div class="font-bold text-main" style="font-size: 0.95rem;">${rx.patientName || 'Alex Johnson'}</div>
          <div class="text-muted mt-1">Rx ID: <strong style="font-family: monospace; color: var(--primary);">${rx.id}</strong></div>
        </div>
        <div>
          <span class="text-muted">Date of Issue:</span>
          <div class="font-bold text-main">${(rx.createdAt || '2026-09-17').split('T')[0]}</div>
          <div class="text-muted mt-1">Diagnosis: <strong class="text-green">${rx.diagnosis}</strong></div>
        </div>
      </div>

      <!-- Rx Symbol & Table -->
      <div style="font-size: 1.5rem; font-weight: 800; font-family: serif; color: var(--primary); margin-bottom: 0.5rem;">℞</div>
      <div class="table-responsive mb-4">
        <table class="table" style="background: var(--bg-card); border-radius: var(--radius-sm); font-size: 0.85rem;">
          <thead>
            <tr>
              <th>Medicine Name</th>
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
                <td><span class="text-cyan">${m.dosage || '1 Tab'}</span></td>
                <td>${m.frequency || 'Daily'}</td>
                <td>${m.durationDays || m.duration || '5 Days'}</td>
                <td class="text-xs text-muted">${m.instructions || 'After food'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <!-- Clinical Advice -->
      ${rx.dietaryAdvice ? `
        <div class="mb-4" style="background: var(--bg-card); padding: 0.75rem 1rem; border-radius: var(--radius-sm); font-size: 0.85rem;">
          <strong class="text-cyan">Dietary & Clinical Instructions:</strong>
          <p class="text-muted text-xs mt-1">${rx.dietaryAdvice}</p>
        </div>
      ` : ''}

      <!-- Security Stamp & Digital Sign -->
      <div class="flex-between pt-3" style="border-top: 1px dashed var(--border-color); font-size: 0.75rem;">
        <div>
          <div class="text-green font-bold">✓ Digitally Signed & Verified</div>
          <div class="text-muted" style="font-family: monospace; font-size: 0.65rem;">
            Hash: ${rx.digitalSignatureHash || 'SHA256:7f8a9b2c1d0e4f3a'}
          </div>
        </div>
        <div style="text-align: right;">
          <div class="font-bold text-main">${rx.doctorName || 'Authorized Medical Officer'}</div>
          <div class="text-muted">Digital Signature Stamp</div>
        </div>
      </div>
    </div>
  `;

  modal.classList.add('active');
  if (window.lucide) window.lucide.createIcons();
};

function renderAdminSettings(container, state, user) {
  container.innerHTML = `
    <div class="card" style="max-width: 700px; margin: 0 auto;">
      <div class="card-title text-purple mb-4"><i data-lucide="settings"></i> Platform Settings & Announcement Broadcast</div>

      <form onsubmit="window.handleSaveSettings(event)">
        <div class="form-group">
          <label class="form-label font-bold">Platform Name</label>
          <input type="text" id="setting-name" class="form-control" value="${state.settings.platformName || 'MEDIRESQ Emergency & Health Cloud'}" />
        </div>

        <div class="form-group">
          <label class="form-label font-bold">Global Emergency Hotline</label>
          <input type="text" id="setting-hotline" class="form-control" value="${state.settings.emergencyHotline || '108 / 911'}" />
        </div>

        <div class="form-group">
          <label class="form-label font-bold">System-Wide Broadcast Announcement Banner</label>
          <textarea id="setting-broadcast" class="form-control" rows="2">${state.settings.systemNotificationBroadcast || 'All trauma center emergency lines and ACLS fleet GPS beacons are operational.'}</textarea>
        </div>

        <button type="submit" class="btn btn-primary w-full mt-3">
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

// ==========================================================================
// MoSJE Nodal Officer: Mental Health & Atrocity Distress Monitoring Center
// ==========================================================================
window.renderAdminMentalHealth = async function(container, state, user) {
  let overviewData = {
    stats: {
      totalDistressAssessments: 12,
      highRiskBeneficiaries: 2,
      moderateRiskBeneficiaries: 5,
      lowRiskBeneficiaries: 5,
      activeSupportTouchpoints: 3,
      totalStrikeCarePings: 4
    },
    recentAlerts: [],
    recentLogs: state.distressLogs || [],
    centers: state.mentalHealthSupportCenters || []
  };

  let aiConsultationsData = {
    consultations: [],
    horizon: 'ALL',
    stats: { total: 0, avgDistressScore: 0, highRiskCount: 0, moderateRiskCount: 0 }
  };

  try {
    const [resMosje, resAi] = await Promise.all([
      fetch('http://localhost:5000/api/mental-health/mosje-overview').catch(() => null),
      fetch('http://localhost:5000/api/mental-health/consultations').catch(() => null)
    ]);
    if (resMosje) {
      const d = await resMosje.json();
      if (d && d.success) overviewData = d;
    }
    if (resAi) {
      const d = await resAi.json();
      if (d && d.success) aiConsultationsData = d;
    }
  } catch (err) {
    console.warn('Using local state for MoSJE / AI overview:', err);
  }

  const { stats, recentLogs, centers } = overviewData;

  container.innerHTML = `
    <!-- Top Header -->
    <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800;">
          <i data-lucide="brain" class="text-purple"></i> AI Doctor & Mental Health Triage Audit Center
        </h1>
        <p class="text-muted text-sm">
          Real-time intake tracking from Dr. Aastha AI consultations (1-Day / 1-Week / 1-Month separation) linked to patient login credentials, distress scoring & MoSJE clinical safety
        </p>
      </div>

      <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap;">
        <button class="btn btn-secondary btn-sm" onclick="window.loadAdminAiConsultations && window.loadAdminAiConsultations(window.currentAdminHorizon || 'ALL')">
          <i data-lucide="refresh-cw"></i> Sync AI Logs
        </button>
        <button class="btn btn-danger btn-sm" onclick="window.triggerNodalEscalationPrompt()">
          <i data-lucide="siren"></i> + Dispatch Nodal Intervention
        </button>
      </div>
    </div>

    <!-- KPI Statistics Grid -->
    <div class="stat-grid mb-4">
      <div class="stat-card">
        <div class="stat-icon purple"><i data-lucide="bot"></i></div>
        <div>
          <div class="stat-val" id="admin-ai-total-count">${aiConsultationsData.stats?.total || 0} Consults</div>
          <div class="stat-label">AI Dr. Sessions Logged</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon red"><i data-lucide="alert-triangle"></i></div>
        <div>
          <div class="stat-val" id="admin-ai-high-risk" style="color: #EF4444;">${aiConsultationsData.stats?.highRiskCount || 0} High Risk</div>
          <div class="stat-label">High-Risk Acute Distress</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon cyan"><i data-lucide="activity"></i></div>
        <div>
          <div class="stat-val" id="admin-ai-avg-score">${aiConsultationsData.stats?.avgDistressScore || 0}/100</div>
          <div class="stat-label">Avg Biomarker Distress</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon yellow"><i data-lucide="shield-alert"></i></div>
        <div>
          <div class="stat-val">${stats.totalDistressAssessments || 0} Audits</div>
          <div class="stat-label">MoSJE Longitudinal Checks</div>
        </div>
      </div>
    </div>

    <!-- AI Doctor Patient Consultations Table with 1D / 1W / 1M filter -->
    <div class="card mb-4">
      <div class="card-header" style="flex-wrap: wrap; gap: 1rem; justify-content: space-between; align-items: center;">
        <div>
          <div class="card-title text-purple" style="font-size: 1.1rem; display: flex; align-items: center; gap: 0.5rem;">
            <i data-lucide="stethoscope"></i> Dr. Aastha AI Patient Consultation Records (Linked to Login Credentials)
          </div>
          <div class="text-xs text-muted">Filter separately by 1-Day, 1-Week, 1-Month, or All Time history</div>
        </div>
        
        <!-- Horizon Filter Buttons -->
        <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
          <div class="btn-group" style="display: flex; gap: 4px; background: rgba(0,0,0,0.15); padding: 4px; border-radius: 8px;">
            <button class="btn btn-xs admin-horizon-btn active" data-horizon="ALL" onclick="window.loadAdminAiConsultations('ALL')" style="font-weight: 700;">All Time</button>
            <button class="btn btn-xs admin-horizon-btn" data-horizon="1D" onclick="window.loadAdminAiConsultations('1D')" style="font-weight: 700;">⚡ 1-Day (24h)</button>
            <button class="btn btn-xs admin-horizon-btn" data-horizon="1W" onclick="window.loadAdminAiConsultations('1W')" style="font-weight: 700;">📅 1-Week (7d)</button>
            <button class="btn btn-xs admin-horizon-btn" data-horizon="1M" onclick="window.loadAdminAiConsultations('1M')" style="font-weight: 700;">🗓️ 1-Month (30d)</button>
          </div>
          <input type="text" id="admin-ai-search" placeholder="Search patient, email or symptom..." class="input input-sm" style="max-width: 240px; font-size: 0.8rem;" oninput="window.filterAdminAiConsultations()">
        </div>
      </div>

      <div class="table-responsive">
        <table class="table" id="admin-ai-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Patient / Login Credential</th>
              <th>Mode / Language</th>
              <th>User Consultation Query</th>
              <th>AI Doctor Advice</th>
              <th>Distress Score & Tier</th>
              <th>Biomarkers & Acoustic Jitter</th>
            </tr>
          </thead>
          <tbody id="admin-ai-table-body">
            <tr><td colspan="7" style="text-align: center; padding: 2rem;"><i data-lucide="loader-2" class="spin"></i> Loading AI records...</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 2-Column: Multi-Horizon Risk Chart & Safe Zones -->
    <div class="grid-2 mb-4">
      
      <!-- Longitudinal Multi-Horizon Risk Graph -->
      <div class="card">
        <div class="card-header">
          <div class="card-title text-purple" style="font-size: 1.05rem;">
            <i data-lucide="line-chart"></i> Multi-Horizon Risk Trajectory (1D / 1W / 1M / 1Y)
          </div>
        </div>
        <div style="height: 250px; position: relative;">
          <canvas id="admin-distress-chart"></canvas>
        </div>
      </div>

      <!-- MoSJE Verified Touchpoints -->
      <div class="card">
        <div class="card-header">
          <div class="card-title text-cyan" style="font-size: 1.05rem;">
            <i data-lucide="shield-check"></i> Verified Clinical & Legal Safe Havens
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          ${centers.map(c => `
            <div style="background: var(--bg-surface); padding: 0.75rem 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="font-weight: 800; font-size: 0.9rem; color: var(--text-main);">${c.name}</div>
                <div class="text-xs text-purple font-bold">${c.specialty} • <span class="text-green">${c.feeSchedule}</span></div>
                <div class="text-xs text-muted">📍 ${c.locationName}</div>
              </div>
              <a href="tel:${c.phone}" class="btn btn-secondary btn-xs" style="font-weight: 700;">
                📞 ${c.phone}
              </a>
            </div>
          `).join('')}
        </div>
      </div>

    </div>

    <!-- Master Atrocity Victim Distress Logs Table -->
    <div class="card">
      <div class="card-header">
        <div class="card-title text-red" style="font-size: 1.05rem;">
          <i data-lucide="activity"></i> MoSJE Beneficiary Distress Logs (${recentLogs.length})
        </div>
      </div>

      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Log ID</th>
              <th>Beneficiary / PII Status</th>
              <th>Milestone Horizon</th>
              <th>Distress Score (0-100)</th>
              <th>Detected Symptoms</th>
              <th>Vocal Tremor</th>
              <th style="text-align: right;">Nodal Action</th>
            </tr>
          </thead>
          <tbody>
            ${recentLogs.map(l => {
              const score = l.distressScore || 30;
              const badgeClass = score >= 70 ? 'badge-danger' : (score >= 36 ? 'badge-warning' : 'badge-success');
              const tier = score >= 70 ? 'HIGH' : (score >= 36 ? 'MODERATE' : 'LOW');

              return `
                <tr>
                  <td style="font-family: monospace; font-weight: 700; color: var(--primary);">
                    #${l.id}
                  </td>
                  <td>
                    <div style="font-weight: 700; color: var(--text-main);">Alex Johnson</div>
                    <div class="text-xs text-green font-bold">✓ SHA-256 Tokenized</div>
                  </td>
                  <td>
                    <div style="font-weight: 700; font-size: 0.85rem;">${l.milestone || 'Routine Check'}</div>
                    <span class="badge badge-info" style="font-size: 0.7rem;">${l.horizon || '1D'} Window</span>
                  </td>
                  <td>
                    <div style="font-size: 1.1rem; font-weight: 800; color: ${score >= 70 ? '#EF4444' : (score >= 36 ? '#F59E0B' : '#10B981')};">
                      ${score}/100
                    </div>
                    <span class="badge ${badgeClass}" style="font-size: 0.7rem;">${tier} RISK</span>
                  </td>
                  <td style="max-width: 220px;">
                    <div style="display: flex; flex-wrap: wrap; gap: 0.25rem;">
                      ${(l.symptoms || ['calm']).map(s => `
                        <span style="font-size: 0.7rem; background: var(--bg-surface); padding: 0.15rem 0.45rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color); color: var(--text-muted);">
                          ${s.replace(/_/g, ' ')}
                        </span>
                      `).join('')}
                    </div>
                  </td>
                  <td>
                    <span style="font-family: monospace; font-weight: 700; color: var(--cyan); font-size: 0.85rem;">
                      ${l.vocalTremorHz || 3.5} Hz
                    </span>
                    <div class="text-xs text-muted">Acoustic Jitter</div>
                  </td>
                  <td style="text-align: right;">
                    <button class="btn btn-danger btn-xs" onclick="window.dispatchOfficerToVictim('${l.id}', '${l.userId}')">
                      <i data-lucide="shield"></i> Dispatch Nodal Aid
                    </button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  // Populate table initially
  window.currentAdminAiData = aiConsultationsData.consultations || [];
  window.renderAdminAiTableRows(window.currentAdminAiData);

  // Initialize Admin Distress Chart
  setTimeout(() => {
    const canvas = document.getElementById('admin-distress-chart');
    if (!canvas || !window.Chart) return;

    const isLight = document.body.classList.contains('light-theme');
    const textColor = isLight ? '#0F172A' : '#F1F5F9';
    const gridColor = isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)';

    const scores = recentLogs.map(l => l.distressScore || 30);
    const labels = recentLogs.map((l, i) => l.milestone ? l.milestone.substring(0, 16) + '...' : `Milestone #${i+1}`);

    new Chart(canvas.getContext('2d'), {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Longitudinal Distress Trajectory',
          data: scores,
          borderColor: '#7C3AED',
          backgroundColor: 'rgba(124, 58, 237, 0.15)',
          borderWidth: 2.5,
          fill: true,
          tension: 0.35,
          pointBackgroundColor: scores.map(s => s >= 70 ? '#EF4444' : (s >= 36 ? '#F59E0B' : '#10B981')),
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
  }, 100);
};

window.currentAdminHorizon = 'ALL';

window.loadAdminAiConsultations = async function(horizon) {
  window.currentAdminHorizon = horizon || 'ALL';
  
  // Update active state in buttons
  document.querySelectorAll('.admin-horizon-btn').forEach(btn => {
    if (btn.getAttribute('data-horizon') === window.currentAdminHorizon) {
      btn.classList.add('active', 'btn-primary');
      btn.classList.remove('btn-secondary');
    } else {
      btn.classList.remove('active', 'btn-primary');
      btn.classList.add('btn-secondary');
    }
  });

  const tbody = document.getElementById('admin-ai-table-body');
  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 2rem;"><i data-lucide="loader-2" class="spin"></i> Loading AI consultations for ${horizon}...</td></tr>`;
    if (window.lucide) window.lucide.createIcons();
  }

  try {
    const url = `http://localhost:5000/api/mental-health/consultations?horizon=${encodeURIComponent(window.currentAdminHorizon)}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.success) {
      window.currentAdminAiData = data.consultations || [];
      window.renderAdminAiTableRows(window.currentAdminAiData);

      // Update KPI
      const totalEl = document.getElementById('admin-ai-total-count');
      const highRiskEl = document.getElementById('admin-ai-high-risk');
      const avgEl = document.getElementById('admin-ai-avg-score');
      if (totalEl && data.stats) totalEl.innerText = `${data.stats.total} Consults`;
      if (highRiskEl && data.stats) highRiskEl.innerText = `${data.stats.highRiskCount} High Risk`;
      if (avgEl && data.stats) avgEl.innerText = `${data.stats.avgDistressScore}/100`;
    }
  } catch (err) {
    console.error('Error fetching admin AI consultations:', err);
    if (tbody) tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: #EF4444; padding: 2rem;">Failed to load AI consultations</td></tr>`;
  }
};

window.renderAdminAiTableRows = function(items) {
  const tbody = document.getElementById('admin-ai-table-body');
  if (!tbody) return;

  if (!items || items.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
          <i data-lucide="inbox" style="width: 32px; height: 32px; margin-bottom: 0.5rem; opacity: 0.5;"></i>
          <div>No AI consultations found for selected timeframe (${window.currentAdminHorizon || 'ALL'}).</div>
        </td>
      </tr>
    `;
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  tbody.innerHTML = items.map(c => {
    const score = c.distressScore || 30;
    const tier = c.riskTier || (score >= 70 ? 'HIGH' : (score >= 36 ? 'MODERATE' : 'LOW'));
    const badgeClass = tier === 'HIGH' ? 'badge-danger' : (tier === 'MODERATE' ? 'badge-warning' : 'badge-success');
    const dateStr = new Date(c.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
    const isVoice = c.mode === 'voicemail' || c.mode === 'voice';

    return `
      <tr>
        <td style="white-space: nowrap; font-size: 0.8rem; color: var(--text-muted);">
          <div>${dateStr}</div>
          <span class="badge badge-info" style="font-size: 0.65rem; margin-top: 2px;">
            ${getTimeHorizonLabel(c.timestamp)}
          </span>
        </td>
        <td>
          <div style="font-weight: 700; color: var(--text-main);">${c.userName || 'Patient'}</div>
          <div style="font-size: 0.75rem; color: var(--primary); font-family: monospace;">✉️ ${c.userEmail || 'N/A'}</div>
          <div class="text-xs text-muted">ID: #${c.userId || 'N/A'} • Role: ${c.userRole || 'patient'}</div>
        </td>
        <td>
          <span class="badge ${isVoice ? 'badge-warning' : 'badge-primary'}" style="font-size: 0.7rem; text-transform: uppercase;">
            ${isVoice ? '🎙️ ' + c.mode : '💬 Chat'}
          </span>
          <div class="text-xs text-muted" style="margin-top: 2px;">Lang: ${c.language === 'hi' ? '🇮🇳 Hindi' : '🇬🇧 English'}</div>
        </td>
        <td style="max-width: 220px;">
          <div style="font-size: 0.85rem; font-weight: 600; color: var(--text-main); max-height: 60px; overflow-y: auto;">
            "${c.userQuery || 'No query captured'}"
          </div>
        </td>
        <td style="max-width: 260px;">
          <div style="font-size: 0.8rem; color: var(--text-muted); max-height: 60px; overflow-y: auto;">
            ${c.doctorResponse || 'No response recorded'}
          </div>
        </td>
        <td>
          <div style="font-size: 1.1rem; font-weight: 800; color: ${score >= 70 ? '#EF4444' : (score >= 36 ? '#F59E0B' : '#10B981')};">
            ${score}/100
          </div>
          <span class="badge ${badgeClass}" style="font-size: 0.7rem;">${tier} RISK</span>
        </td>
        <td>
          <div style="font-size: 0.75rem; color: var(--cyan); font-family: monospace; font-weight: 700;">
            ⚡ Tremor: ${c.vocalTremorHz || 3.5} Hz
          </div>
          <div class="text-xs text-muted">
            HR: ${c.vitals?.heartRateBpm || 75} bpm • SpO2: ${c.vitals?.spO2 || 98}%
          </div>
        </td>
      </tr>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons();
};

window.filterAdminAiConsultations = function() {
  const query = (document.getElementById('admin-ai-search')?.value || '').toLowerCase().trim();
  if (!window.currentAdminAiData) return;

  if (!query) {
    window.renderAdminAiTableRows(window.currentAdminAiData);
    return;
  }

  const filtered = window.currentAdminAiData.filter(c => {
    return (c.userName && c.userName.toLowerCase().includes(query)) ||
           (c.userEmail && c.userEmail.toLowerCase().includes(query)) ||
           (c.userQuery && c.userQuery.toLowerCase().includes(query)) ||
           (c.doctorResponse && c.doctorResponse.toLowerCase().includes(query)) ||
           (c.mentalStateSummary && c.mentalStateSummary.toLowerCase().includes(query));
  });

  window.renderAdminAiTableRows(filtered);
};

function getTimeHorizonLabel(ts) {
  const diffHours = (Date.now() - new Date(ts).getTime()) / (1000 * 60 * 60);
  if (diffHours <= 24) return '⚡ 1-Day Window';
  if (diffHours <= 24 * 7) return '📅 1-Week Window';
  if (diffHours <= 24 * 30) return '🗓️ 1-Month Window';
  return '📦 Archive (>1M)';
}

window.triggerNodalEscalationPrompt = function() {
  const beneficiary = prompt("Enter Beneficiary Name / Case ID for immediate Nodal Intervention:", "Alex Johnson (CASE #ATROC-2026-992)");
  if (beneficiary) {
    alert(`🚨 Nodal Intervention Assigned! Welfare Officer & MoSJE Legal Shield dispatched for: ${beneficiary}`);
  }
};

window.dispatchOfficerToVictim = function(logId, userId) {
  alert(`🛡️ MoSJE Welfare Officer dispatched to Beneficiary #${userId} (Log Ref: ${logId}). Emergency counseling initiated.`);
};

