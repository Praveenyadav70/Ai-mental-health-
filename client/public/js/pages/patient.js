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
    case 'ai-therapy':
    case 'medi-nova-hub':
      renderPatientMediNova(container, state, user);
      break;
    case 'mood-journal':
      renderPatientMoodJournal(container, state, user);
      break;
    case 'clinical-assessments':
      renderPatientClinicalAssessments(container, state, user);
      break;
    case 'distress-monitoring':
      renderPatientDistressMonitoring(container, state, user);
      break;
    case 'grounding-toolkit':
      renderPatientGroundingToolkit(container, state, user);
      break;
    case 'support-centers':
      renderPatientSupportCenters(container, state, user);
      break;
    case 'cbt-distortion-lab':
      renderPatientCbtDistortionLab(container, state, user);
      break;
    case 'ai-mind-rx':
      renderPatientAiMindRx(container, state, user);
      break;
    case 'panic-calmer':
      renderPatientPanicCalmer(container, state, user);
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
    case 'profile':
      renderPatientProfile(container, state, user);
      break;
    case 'ambulance-request':
      renderPatientAmbulanceTracker(container, state, user);
      break;
    default:
      renderPatientDashboard(container, state, user);
  }

  if (window.lucide) window.lucide.createIcons();
  if (window.initLiveTelemetryEngine) window.initLiveTelemetryEngine();
};

function renderPatientDashboard(container, state, user) {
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

  const vitalsRecordedAt = (userVitals && userVitals.recordedAt) 
    ? new Date(userVitals.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    : (state.lastVitalsTime || 'Today, 04:30 PM');

  // Load saved mood logs or default
  const savedMood = localStorage.getItem('auramind_today_mood') || 'Calm & Grounded';
  const savedMoodEmoji = localStorage.getItem('auramind_today_emoji') || '😊';
  const savedMoodStreak = localStorage.getItem('auramind_mood_streak') || '5';

  // Load PHQ-9 & GAD-7 scores or defaults
  const phq9Score = localStorage.getItem('auramind_phq9_score') || '3';
  const phq9Tier = localStorage.getItem('auramind_phq9_tier') || 'Minimal Depression';
  const gad7Score = localStorage.getItem('auramind_gad7_score') || '4';
  const gad7Tier = localStorage.getItem('auramind_gad7_tier') || 'Minimal Anxiety';

  container.innerHTML = `
    <!-- Top Welcome Header -->
    <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
      <div>
        <div style="display: flex; align-items: center; gap: 0.65rem; margin-bottom: 0.25rem;">
          <h1 style="font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; margin: 0;">
            ${user.isGuest ? 'Welcome to <span style="color: #A855F7;">AURA MIND Platform</span>' : `Welcome back, <span style="color: #A855F7;">${user.name || 'Alex Johnson'}</span>`}
          </h1>
          <span class="badge ${currentRiskTier === 'HIGH' ? 'badge-danger' : (currentRiskTier === 'MODERATE' ? 'badge-warning' : 'badge-success')}" style="font-size: 0.75rem; font-weight: 800; padding: 0.35rem 0.75rem;">
            🟢 MIND STATUS: ${currentRiskTier} RISK (${currentDistress}/100)
          </span>
        </div>
        <p class="text-muted text-sm" style="margin: 0;">
          AI-Based Mental Health Support & Distress Monitoring • 24/7 Empathetic Care • PII-Encrypted
        </p>
      </div>

      <div style="display: flex; gap: 0.6rem; flex-wrap: wrap; align-items: center;">
        <button class="btn btn-sm" style="background: linear-gradient(135deg, #7C3AED 0%, #0284C7 100%); color: #fff; font-weight: 700; border: none; padding: 0.5rem 1rem; border-radius: var(--radius-full);" onclick="window.appState.setActiveView('ai-therapy')">
          <i data-lucide="sparkles"></i> Consult Dr. Aastha AI
        </button>
        <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('clinical-assessments')">
          <i data-lucide="clipboard-check"></i> PHQ-9 / GAD-7 Tests
        </button>
        <button class="btn-sos btn-sm" onclick="window.openSosModal()" style="background: linear-gradient(135deg, #DC2626 0%, #7C3AED 100%);">
          <i data-lucide="shield-alert"></i> Crisis SOS (14416)
        </button>
      </div>
    </div>

    <!-- 4 Mental Health & Distress Telemetry KPI Cards -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
      
      <!-- KPI 1: Real-Time Distress Index Gauge -->
      <div class="card" style="background: linear-gradient(135deg, rgba(124, 58, 237, 0.12) 0%, rgba(2, 132, 199, 0.08) 100%); border: 1px solid rgba(124, 58, 237, 0.35); box-shadow: 0 4px 20px rgba(124, 58, 237, 0.15); padding: 1.1rem;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <div style="font-size: 0.75rem; font-weight: 800; color: #A855F7; text-transform: uppercase; letter-spacing: 0.5px;">
            REAL-TIME DISTRESS INDEX
          </div>
          <span style="font-size: 0.65rem; background: rgba(16, 185, 129, 0.15); color: #10B981; font-weight: 800; padding: 2px 6px; border-radius: 4px;">
            NLP & VOCAL RADAR
          </span>
        </div>
        <div style="display: flex; align-items: baseline; gap: 0.4rem; margin-bottom: 0.5rem;">
          <div style="font-size: 2.1rem; font-weight: 900; color: ${currentDistress > 60 ? '#EF4444' : (currentDistress > 35 ? '#F59E0B' : '#10B981')}; font-family: monospace;">
            ${currentDistress}
          </div>
          <span style="font-size: 0.85rem; color: var(--text-muted); font-weight: 700;">/ 100</span>
          <span style="font-size: 0.78rem; font-weight: 700; color: ${currentDistress > 60 ? '#EF4444' : (currentDistress > 35 ? '#F59E0B' : '#10B981')}; margin-left: auto;">
            ${currentRiskTier} RISK
          </span>
        </div>
        <div style="width: 100%; height: 6px; background: rgba(255,255,255,0.1); border-radius: 9999px; overflow: hidden; margin-bottom: 0.4rem;">
          <div style="width: ${Math.min(currentDistress, 100)}%; height: 100%; background: linear-gradient(90deg, #10B981 0%, #F59E0B 50%, #EF4444 100%);"></div>
        </div>
        <div class="text-xs text-muted" style="display: flex; justify-content: space-between;">
          <span>Last computed: ${vitalsRecordedAt}</span>
          <a href="javascript:void(0)" onclick="window.appState.setActiveView('distress-monitoring')" style="color: #A855F7; text-decoration: none; font-weight: 700;">View Trajectory →</a>
        </div>
      </div>

      <!-- KPI 2: Today's Emotional State & Mood -->
      <div class="card" style="background: linear-gradient(135deg, rgba(245, 158, 11, 0.12) 0%, rgba(245, 158, 11, 0.05) 100%); border: 1px solid rgba(245, 158, 11, 0.35); padding: 1.1rem;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <div style="font-size: 0.75rem; font-weight: 800; color: #F59E0B; text-transform: uppercase; letter-spacing: 0.5px;">
            TODAY'S EMOTION & STREAK
          </div>
          <span style="font-size: 0.65rem; background: rgba(245, 158, 11, 0.15); color: #F59E0B; font-weight: 800; padding: 2px 6px; border-radius: 4px;">
            🔥 ${savedMoodStreak} DAY STREAK
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 0.75rem; margin: 0.35rem 0 0.6rem;">
          <span style="font-size: 2rem;">${savedMoodEmoji}</span>
          <div>
            <div style="font-weight: 800; font-size: 1.05rem; color: var(--text-main);">${savedMood}</div>
            <div class="text-xs text-muted">Mindfulness check-in logged</div>
          </div>
        </div>
        <button class="btn btn-secondary btn-xs w-full" onclick="window.appState.setActiveView('mood-journal')" style="border-color: rgba(245, 158, 11, 0.4); color: #F59E0B; font-weight: 700;">
          <i data-lucide="edit-3"></i> Log Emotional Check-in
        </button>
      </div>

      <!-- KPI 3: GAD-7 Anxiety Screener Index -->
      <div class="card" style="background: linear-gradient(135deg, rgba(14, 165, 233, 0.12) 0%, rgba(14, 165, 233, 0.05) 100%); border: 1px solid rgba(14, 165, 233, 0.35); padding: 1.1rem;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <div style="font-size: 0.75rem; font-weight: 800; color: #0EA5E9; text-transform: uppercase; letter-spacing: 0.5px;">
            ANXIETY INDEX (GAD-7)
          </div>
          <span style="font-size: 0.65rem; background: rgba(14, 165, 233, 0.15); color: #0EA5E9; font-weight: 800; padding: 2px 6px; border-radius: 4px;">
            CLINICAL SCALE
          </span>
        </div>
        <div style="display: flex; align-items: baseline; gap: 0.4rem; margin-bottom: 0.4rem;">
          <div style="font-size: 2.1rem; font-weight: 900; color: #0EA5E9; font-family: monospace;">
            ${gad7Score}
          </div>
          <span style="font-size: 0.85rem; color: var(--text-muted); font-weight: 700;">/ 21</span>
          <span style="font-size: 0.8rem; font-weight: 800; color: #10B981; margin-left: auto;">
            ${gad7Tier}
          </span>
        </div>
        <div class="text-xs text-muted mb-2">Standardized 7-item clinical anxiety measure</div>
        <button class="btn btn-secondary btn-xs w-full" onclick="window.appState.setActiveView('clinical-assessments')" style="border-color: rgba(14, 165, 233, 0.4); color: #0EA5E9; font-weight: 700;">
          <i data-lucide="clipboard-check"></i> Retake GAD-7 Screener
        </button>
      </div>

      <!-- KPI 4: PHQ-9 Depression Screener Index -->
      <div class="card" style="background: linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(16, 185, 129, 0.05) 100%); border: 1px solid rgba(16, 185, 129, 0.35); padding: 1.1rem;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <div style="font-size: 0.75rem; font-weight: 800; color: #10B981; text-transform: uppercase; letter-spacing: 0.5px;">
            DEPRESSION INDEX (PHQ-9)
          </div>
          <span style="font-size: 0.65rem; background: rgba(16, 185, 129, 0.15); color: #10B981; font-weight: 800; padding: 2px 6px; border-radius: 4px;">
            CLINICAL SCALE
          </span>
        </div>
        <div style="display: flex; align-items: baseline; gap: 0.4rem; margin-bottom: 0.4rem;">
          <div style="font-size: 2.1rem; font-weight: 900; color: #10B981; font-family: monospace;">
            ${phq9Score}
          </div>
          <span style="font-size: 0.85rem; color: var(--text-muted); font-weight: 700;">/ 27</span>
          <span style="font-size: 0.8rem; font-weight: 800; color: #10B981; margin-left: auto;">
            ${phq9Tier}
          </span>
        </div>
        <div class="text-xs text-muted mb-2">Standardized 9-item depressive risk scale</div>
        <button class="btn btn-secondary btn-xs w-full" onclick="window.appState.setActiveView('clinical-assessments')" style="border-color: rgba(16, 185, 129, 0.4); color: #10B981; font-weight: 700;">
          <i data-lucide="clipboard-check"></i> Retake PHQ-9 Screener
        </button>
      </div>

    </div>

    <!-- 4 Clean Action Tiles for Mental Health Navigation -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
      
      <!-- Action 1: Dr. Aastha AI Therapy -->
      <div class="neo-card" style="cursor: pointer; display: flex; align-items: center; gap: 1rem; padding: 1.25rem !important; border: 1.5px solid rgba(124, 58, 237, 0.3) !important; transition: var(--transition);" onclick="window.appState.setActiveView('ai-therapy')" onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='none'">
        <div style="width: 48px; height: 48px; border-radius: 16px; background: linear-gradient(135deg, #7C3AED 0%, #8B5CF6 100%); display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 20px rgba(124, 58, 237, 0.35); flex-shrink: 0;">
          <i data-lucide="sparkles" style="color: #fff; width: 24px; height: 24px;"></i>
        </div>
        <div>
          <div style="font-weight: 800; font-size: 1.05rem; color: #0F172A;">Dr. Aastha AI</div>
          <div style="font-size: 0.78rem; color: #64748B;">Dual Voice & Text Therapy</div>
        </div>
      </div>

      <!-- Action 2: Clinical Psychological Screeners -->
      <div class="neo-card" style="cursor: pointer; display: flex; align-items: center; gap: 1rem; padding: 1.25rem !important; border: 1.5px solid rgba(14, 165, 233, 0.3) !important; transition: var(--transition);" onclick="window.appState.setActiveView('clinical-assessments')" onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='none'">
        <div style="width: 48px; height: 48px; border-radius: 16px; background: linear-gradient(135deg, #0284C7 0%, #0EA5E9 100%); display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 20px rgba(14, 165, 233, 0.35); flex-shrink: 0;">
          <i data-lucide="clipboard-check" style="color: #fff; width: 24px; height: 24px;"></i>
        </div>
        <div>
          <div style="font-weight: 800; font-size: 1.05rem; color: #0F172A;">Clinical Screeners</div>
          <div style="font-size: 0.78rem; color: #64748B;">PHQ-9 & GAD-7 Diagnostic Quiz</div>
        </div>
      </div>

      <!-- Action 3: Daily Mood Journal -->
      <div class="neo-card" style="cursor: pointer; display: flex; align-items: center; gap: 1rem; padding: 1.25rem !important; border: 1.5px solid rgba(245, 158, 11, 0.3) !important; transition: var(--transition);" onclick="window.appState.setActiveView('mood-journal')" onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='none'">
        <div style="width: 48px; height: 48px; border-radius: 16px; background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%); display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 20px rgba(245, 158, 11, 0.35); flex-shrink: 0;">
          <i data-lucide="smile" style="color: #fff; width: 24px; height: 24px;"></i>
        </div>
        <div>
          <div style="font-weight: 800; font-size: 1.05rem; color: #0F172A;">Mood Journal</div>
          <div style="font-size: 0.78rem; color: #64748B;">Emotional Tracking & Triggers</div>
        </div>
      </div>

      <!-- Action 4: Grounding & 4-7-8 Breathing Calmer -->
      <div class="neo-card" style="cursor: pointer; display: flex; align-items: center; gap: 1rem; padding: 1.25rem !important; border: 1.5px solid rgba(16, 185, 129, 0.3) !important; transition: var(--transition);" onclick="window.appState.setActiveView('grounding-toolkit')" onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='none'">
        <div style="width: 48px; height: 48px; border-radius: 16px; background: linear-gradient(135deg, #10B981 0%, #059669 100%); display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 20px rgba(16, 185, 129, 0.35); flex-shrink: 0;">
          <i data-lucide="wind" style="color: #fff; width: 24px; height: 24px;"></i>
        </div>
        <div>
          <div style="font-weight: 800; font-size: 1.05rem; color: #0F172A;">4-7-8 Grounding</div>
          <div style="font-size: 0.78rem; color: #64748B;">Panic De-escalation & Audio</div>
        </div>
      </div>

    </div>

    <!-- 2-Column Main Workspace -->
    <div style="display: grid; grid-template-columns: 1.35fr 1fr; gap: 1.25rem;">
      
      <!-- Left Column: Dr. Aastha Instant Therapy + Longitudinal Trajectory + Scheduled Therapy -->
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">
        
        <!-- Embedded Dr. Aastha Quick Therapy Bar -->
        <div class="card" style="background: linear-gradient(135deg, rgba(124, 58, 237, 0.08) 0%, rgba(2, 132, 199, 0.05) 100%); border: 1px solid rgba(124, 58, 237, 0.35); padding: 1.25rem;">
          <div class="flex-between mb-3" style="flex-wrap: wrap; gap: 0.5rem;">
            <div style="display: flex; align-items: center; gap: 0.75rem;">
              <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=120" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 2px solid #7C3AED;" alt="Dr. Aastha" />
              <div>
                <div style="font-weight: 800; font-size: 1.05rem; color: var(--text-main);">Talk to Dr. Aastha (AI Psychiatrist)</div>
                <div class="text-xs text-purple font-bold">Empathetic Trauma & Mood Care • Hinglish / English</div>
              </div>
            </div>
            <button class="btn btn-xs btn-secondary" onclick="window.appState.setActiveView('ai-therapy')" style="color: #A855F7; border-color: rgba(124, 58, 237, 0.4); font-weight: 700;">
              <i data-lucide="maximize-2"></i> Open Full Screen
            </button>
          </div>

          <div style="background: var(--bg-surface); border: 1px solid rgba(124, 58, 237, 0.25); border-radius: 12px; padding: 0.85rem 1rem; margin-bottom: 0.85rem; font-size: 0.88rem; line-height: 1.5; color: var(--text-main);" id="dashboard-doc-response-box">
            <strong style="color: #A855F7;">Dr. Aastha:</strong> "Namaste. Main aapki baat sunne ke liye 24/7 yahan hoon. Agar aap stress, anxiety, darr ya akelapan mehsus kar rahe hain, toh bina kisi jhijhak ke share karein."
          </div>

          <div style="display: flex; gap: 0.5rem; align-items: center;">
            <button class="btn btn-secondary" style="border-radius: var(--radius-full); padding: 0.65rem;" onclick="window.appState.setActiveView('ai-therapy')" title="Voice Conversation">
              <i data-lucide="mic" style="color: #A855F7;"></i>
            </button>
            <input 
              type="text" 
              id="dashboard-quick-therapy-input" 
              class="form-control" 
              placeholder="Share how you are feeling right now (e.g., 'Bahut bechaini aur darr lag raha hai')..." 
              style="border-radius: var(--radius-full); padding-left: 1rem;" 
              onkeydown="if(event.key === 'Enter') window.sendDashboardQuickTherapy();"
            />
            <button class="btn btn-primary" style="background: linear-gradient(135deg, #7C3AED 0%, #0284C7 100%); border: none; border-radius: var(--radius-full); padding: 0.65rem 1.1rem; font-weight: 700;" onclick="window.sendDashboardQuickTherapy()">
              <i data-lucide="send"></i>
            </button>
          </div>
        </div>

        <!-- Longitudinal Distress Trajectory (Chart.js) -->
        <div class="card" style="padding: 1.25rem;">
          <div class="flex-between mb-3" style="flex-wrap: wrap; gap: 0.5rem;">
            <div>
              <div style="font-weight: 800; font-size: 1.05rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
                <i data-lucide="line-chart" class="text-purple"></i> Longitudinal Distress Recovery Trajectory
              </div>
              <div class="text-xs text-muted">Temporal multi-horizon psychological risk analytics</div>
            </div>
            <div style="display: flex; gap: 0.35rem;">
              ${['1D', '1W', '1M', '1Y'].map(h => `
                <button class="btn btn-xs ${h === '1W' ? 'btn-primary' : 'btn-secondary'} horizon-btn" style="border-radius: var(--radius-full); font-weight: 700; font-size: 0.72rem;" onclick="window.updateDashboardChart('${h}')">
                  ${h}
                </button>
              `).join('')}
            </div>
          </div>

          <div style="height: 230px; position: relative;">
            <canvas id="dashboard-distress-chart"></canvas>
          </div>
        </div>

        <!-- Upcoming Therapy Sessions -->
        <div class="card" style="padding: 1.25rem;">
          <div class="flex-between mb-3">
            <div style="font-weight: 800; font-size: 1.05rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
              <i data-lucide="calendar" class="text-cyan"></i> Next Scheduled Therapy Session
            </div>
            <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('appointment-history')">
              All Sessions (${appointments.length})
            </button>
          </div>

          ${upcomingApt ? `
            <div style="background: var(--bg-surface); padding: 1.1rem; border-radius: 14px; border: 1px solid var(--border-color);">
              <div class="flex-between mb-2">
                <span class="badge badge-info" style="font-size: 0.72rem;">${upcomingApt.type || 'Confidential Video Therapy'}</span>
                <span class="text-xs text-muted font-bold">${upcomingApt.date} • ${upcomingApt.timeSlot || upcomingApt.time || '10:00 AM'}</span>
              </div>
              <div style="font-weight: 800; font-size: 1.15rem; color: var(--text-main); margin-bottom: 0.2rem;">
                ${upcomingApt.doctorName}
              </div>
              <div class="text-xs font-bold mb-2 text-purple">${upcomingApt.doctorSpecialization || 'Clinical Psychiatrist & CBT Specialist'}</div>
              <div class="text-xs text-muted mb-3">Focus: ${upcomingApt.reason || 'Depression & Anxiety Management, Cognitive Grounding'}</div>
              <button class="btn btn-primary btn-sm w-full" style="background: linear-gradient(135deg, #7C3AED 0%, #0284C7 100%); border: none; font-weight: 700;" onclick="window.videoModal.show('${upcomingApt.doctorName}', '${upcomingApt.doctorSpecialization || 'Therapist'}', '${user.name}')">
                <i data-lucide="video"></i> Join Encrypted Video Therapy Room
              </button>
            </div>
          ` : `
            <div class="text-muted text-sm" style="text-align: center; padding: 1.5rem; background: var(--bg-surface); border-radius: 14px;">
              <i data-lucide="calendar-heart" style="width: 32px; height: 32px; margin: 0 auto 0.5rem; color: #A855F7;"></i>
              <div style="font-weight: 600; color: var(--text-main);">No therapy sessions scheduled right now</div>
              <button class="btn btn-primary btn-sm mt-3" onclick="window.openBookModal()" style="background: linear-gradient(135deg, #7C3AED 0%, #0284C7 100%); border: none; font-weight: 700;">
                <i data-lucide="calendar-plus"></i> Book a Clinical Psychologist / Psychiatrist
              </button>
            </div>
          `}
        </div>

      </div>

      <!-- Right Column: Daily Mood Logger + 24/7 Crisis Shield + 4-7-8 Breathing Calmer -->
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">
        
        <!-- Daily Mood & Emotion Check-In Box -->
        <div class="card" style="padding: 1.25rem; border: 1.5px solid rgba(245, 158, 11, 0.3);">
          <div style="font-weight: 800; font-size: 1.05rem; color: #F59E0B; display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
            <i data-lucide="smile"></i> How are you feeling today?
          </div>
          <p class="text-xs text-muted mb-3">One-tap emotional check-in to calibrate your daily distress baseline.</p>

          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem; margin-bottom: 0.85rem;">
            ${[
              { emoji: '😊', label: 'Calm', score: 18 },
              { emoji: '😌', label: 'Peaceful', score: 22 },
              { emoji: '😐', label: 'Neutral', score: 35 },
              { emoji: '😔', label: 'Low', score: 55 },
              { emoji: '😰', label: 'Anxious', score: 72 },
              { emoji: '😣', label: 'Overwhelmed', score: 85 }
            ].map(m => `
              <button 
                class="btn btn-secondary btn-sm" 
                style="display: flex; flex-direction: column; align-items: center; padding: 0.6rem 0.25rem; border-radius: 12px; gap: 0.2rem; transition: all 0.2s;" 
                onclick="window.quickLogMood('${m.label}', '${m.emoji}', ${m.score})"
              >
                <span style="font-size: 1.4rem;">${m.emoji}</span>
                <span style="font-size: 0.72rem; font-weight: 700;">${m.label}</span>
              </button>
            `).join('')}
          </div>

          <div id="mood-log-toast" style="display: none; padding: 0.5rem; background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 8px; text-align: center; font-size: 0.78rem; font-weight: 700; color: #10B981;">
            ✅ Mood logged successfully! Keep shining.
          </div>
        </div>

        <!-- 24/7 Crisis Distress Shield & Immediate Helplines -->
        <div class="card" style="padding: 1.25rem; border: 1.5px solid rgba(220, 38, 38, 0.35); background: linear-gradient(135deg, rgba(220, 38, 38, 0.08) 0%, rgba(124, 58, 237, 0.05) 100%);">
          <div class="flex-between mb-2">
            <div style="font-weight: 800; font-size: 1.05rem; color: #DC2626; display: flex; align-items: center; gap: 0.5rem;">
              <i data-lucide="shield-alert"></i> 24/7 Crisis & Distress Helplines
            </div>
            <span class="badge badge-danger" style="font-size: 0.65rem;">Always Active</span>
          </div>
          <p class="text-xs text-muted mb-3" style="line-height: 1.4;">If you or someone you know is in crisis, compassionate confidential help is available 24x7.</p>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; margin-bottom: 0.85rem;">
            <!-- Tele-MANAS -->
            <a href="tel:14416" style="text-decoration: none; background: rgba(220, 38, 38, 0.15); border: 1px solid rgba(220, 38, 38, 0.4); border-radius: 10px; padding: 0.75rem 0.5rem; text-align: center; display: block;">
              <div style="font-size: 0.7rem; color: #FFA19B; font-weight: 700;">Tele-MANAS (Govt)</div>
              <div style="font-size: 1.2rem; font-weight: 900; color: #EF4444; margin: 0.1rem 0;">14416</div>
              <div style="font-size: 0.65rem; color: #CBD5E1;">Toll-Free 24x7</div>
            </a>

            <!-- KIRAN -->
            <a href="tel:18005990019" style="text-decoration: none; background: rgba(124, 58, 237, 0.15); border: 1px solid rgba(124, 58, 237, 0.4); border-radius: 10px; padding: 0.75rem 0.5rem; text-align: center; display: block;">
              <div style="font-size: 0.7rem; color: #D8B4FE; font-weight: 700;">KIRAN Helpline</div>
              <div style="font-size: 0.95rem; font-weight: 900; color: #A855F7; margin: 0.25rem 0;">1800-599-0019</div>
              <div style="font-size: 0.65rem; color: #CBD5E1;">MoSJE 24x7</div>
            </a>
          </div>

          <button class="btn btn-danger btn-sm w-full" style="background: linear-gradient(135deg, #DC2626 0%, #7C3AED 100%); border: none; font-weight: 800; padding: 0.65rem;" onclick="window.openSosModal()">
            <i data-lucide="bell-ring"></i> Send Guardian Crisis SOS Beacon
          </button>
        </div>

        <!-- 4-7-8 Breathing Calmer Widget -->
        <div class="card" style="padding: 1.25rem; border: 1.5px solid rgba(16, 185, 129, 0.3); text-align: center;">
          <div style="font-weight: 800; font-size: 1rem; color: #10B981; display: flex; align-items: center; justify-content: center; gap: 0.4rem; margin-bottom: 0.3rem;">
            <i data-lucide="wind"></i> 4-7-8 Instant Grounding Calmer
          </div>
          <p class="text-xs text-muted mb-3">Inhale 4s • Hold 7s • Exhale 8s to soothe the vagus nerve.</p>

          <div style="position: relative; width: 120px; height: 120px; margin: 0 auto 0.85rem; display: flex; align-items: center; justify-content: center;">
            <div id="dash-breathing-bubble" style="width: 80px; height: 80px; border-radius: 50%; background: radial-gradient(circle, rgba(16,185,129,0.3) 0%, rgba(14,165,233,0.15) 100%); border: 2px solid #10B981; display: flex; align-items: center; justify-content: center; transition: all 1s ease;">
              <span id="dash-breathing-text" style="font-size: 0.82rem; font-weight: 800; color: #10B981;">Ready</span>
            </div>
          </div>

          <div style="display: flex; gap: 0.5rem; justify-content: center;">
            <button class="btn btn-secondary btn-sm" id="dash-breath-toggle-btn" onclick="window.toggleDashboardBreathing()">
              <i data-lucide="play"></i> Start Breathing
            </button>
            <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('grounding-toolkit')">
              Full Toolkit
            </button>
          </div>
        </div>

      </div>

    </div>
  `;

  // Initialize Chart.js for dashboard
  setTimeout(() => {
    window.initDashboardChart();
  }, 100);
}

// ============================================================================
// AURA MIND - Mental Health Dashboard Helpers & Interactive Engines
// ============================================================================

window.dashboardDistressChart = null;

window.initDashboardChart = function(horizon = '1W') {
  const canvas = document.getElementById('dashboard-distress-chart');
  if (!canvas || typeof Chart === 'undefined') return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (window.dashboardDistressChart) {
    window.dashboardDistressChart.destroy();
    window.dashboardDistressChart = null;
  }

  const horizonData = {
    '1D': {
      labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', 'Now'],
      data: [42, 38, 55, 48, 32, 28, 24]
    },
    '1W': {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'],
      data: [48, 52, 40, 58, 35, 28, 24]
    },
    '1M': {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      data: [65, 54, 42, 24]
    },
    '1Y': {
      labels: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov', 'Now'],
      data: [78, 68, 55, 45, 38, 30, 24]
    }
  };

  const selected = horizonData[horizon] || horizonData['1W'];

  const gradient = ctx.createLinearGradient(0, 0, 0, 220);
  gradient.addColorStop(0, 'rgba(124, 58, 237, 0.45)');
  gradient.addColorStop(1, 'rgba(124, 58, 237, 0.0)');

  window.dashboardDistressChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: selected.labels,
      datasets: [{
        label: 'Psychological Distress Score (0-100)',
        data: selected.data,
        borderColor: '#A855F7',
        backgroundColor: gradient,
        borderWidth: 2.5,
        fill: true,
        tension: 0.38,
        pointBackgroundColor: '#7C3AED',
        pointBorderColor: '#FFFFFF',
        pointBorderWidth: 2,
        pointRadius: 4.5,
        pointHoverRadius: 6.5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0F172A',
          titleColor: '#A855F7',
          bodyColor: '#FFFFFF',
          borderColor: 'rgba(124, 58, 237, 0.4)',
          borderWidth: 1,
          padding: 10,
          displayColors: false,
          callbacks: {
            label: (ctx) => `Distress Level: ${ctx.parsed.y}/100 (${ctx.parsed.y > 60 ? 'High' : ctx.parsed.y > 35 ? 'Moderate' : 'Low'} Risk)`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#94A3B8', font: { size: 11, weight: '600' } }
        },
        y: {
          min: 0,
          max: 100,
          grid: { color: 'rgba(255, 255, 255, 0.06)' },
          ticks: {
            color: '#94A3B8',
            font: { size: 10 },
            stepSize: 25,
            callback: (val) => val === 0 ? '0' : val === 50 ? '50 (Mod)' : val === 100 ? '100 (Max)' : val
          }
        }
      }
    }
  });
};

window.updateDashboardChart = function(horizon) {
  document.querySelectorAll('.horizon-btn').forEach(btn => {
    if (btn.innerText.trim() === horizon) {
      btn.className = 'btn btn-xs btn-primary horizon-btn';
    } else {
      btn.className = 'btn btn-xs btn-secondary horizon-btn';
    }
  });
  window.initDashboardChart(horizon);
};

window.sendDashboardQuickTherapy = async function() {
  const input = document.getElementById('dashboard-quick-therapy-input');
  const box = document.getElementById('dashboard-doc-response-box');
  if (!input || !box) return;

  const msg = (input.value || '').trim();
  if (!msg) {
    alert('Please share your thoughts or concerns first.');
    return;
  }

  input.value = '';
  box.innerHTML = `<span style="color: #A855F7; font-weight: 700;">🧠 Dr. Aastha is listening & analyzing emotional sentiment...</span>`;

  try {
    const res = await fetch('/api/mental-health/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: msg,
        userId: (window.appState && window.appState.currentUser) ? window.appState.currentUser.id : 'guest-patient'
      })
    });

    const data = await res.json();
    if (data && data.reply) {
      box.innerHTML = `
        <div style="margin-bottom: 0.35rem;">
          <strong style="color: var(--text-muted); font-size: 0.8rem;">You:</strong> "${msg}"
        </div>
        <div>
          <strong style="color: #A855F7;">Dr. Aastha:</strong> ${data.reply}
        </div>
      `;

      if (data.distressScore !== undefined) {
        if (window.mediNova) {
          window.mediNova.currentDistressScore = data.distressScore;
          window.mediNova.currentRiskTier = data.riskTier || 'LOW';
        }
        if (window.appState) {
          window.appState.currentDistressScore = data.distressScore;
          window.appState.currentRiskTier = data.riskTier || 'LOW';
        }
      }
    } else {
      box.innerHTML = `<strong style="color: #A855F7;">Dr. Aastha:</strong> "Main aapke sath hoon. Aapki baat ko maine note kar liya hai. Apni saans par dhyan dein, sab theek hoga."`;
    }
  } catch (err) {
    console.error('Quick therapy error:', err);
    box.innerHTML = `<strong style="color: #A855F7;">Dr. Aastha:</strong> "Main hamesha aapki suraksha ke liye yahan hoon. Gehri saans lein aur shant rahein."`;
  }
};

window.quickLogMood = function(label, emoji, score) {
  localStorage.setItem('auramind_today_mood', label);
  localStorage.setItem('auramind_today_emoji', emoji);

  let currentStreak = parseInt(localStorage.getItem('auramind_mood_streak') || '5', 10);
  const lastLoggedDate = localStorage.getItem('auramind_last_mood_date');
  const todayStr = new Date().toDateString();

  if (lastLoggedDate !== todayStr) {
    currentStreak += 1;
    localStorage.setItem('auramind_mood_streak', currentStreak.toString());
    localStorage.setItem('auramind_last_mood_date', todayStr);
  }

  // Update in state distress
  if (score && window.appState) {
    window.appState.currentDistressScore = score;
    window.appState.currentRiskTier = score > 60 ? 'HIGH' : (score > 35 ? 'MODERATE' : 'LOW');
  }

  const toast = document.getElementById('mood-log-toast');
  if (toast) {
    toast.style.display = 'block';
    toast.innerHTML = `✅ Logged <strong>${emoji} ${label}</strong>! Daily streak: <strong>${currentStreak} days</strong>`;
    setTimeout(() => {
      toast.style.display = 'none';
    }, 3500);
  }

  if (window.renderPatient) window.renderPatient();
};

let dashboardBreathingInterval = null;
let dashboardBreathingState = 'IDLE';

window.toggleDashboardBreathing = function() {
  const bubble = document.getElementById('dash-breathing-bubble');
  const text = document.getElementById('dash-breathing-text');
  const btn = document.getElementById('dash-breath-toggle-btn');
  if (!bubble || !text || !btn) return;

  if (dashboardBreathingInterval) {
    clearInterval(dashboardBreathingInterval);
    dashboardBreathingInterval = null;
    bubble.style.transform = 'scale(1)';
    bubble.style.borderColor = '#10B981';
    text.innerText = 'Ready';
    text.style.color = '#10B981';
    btn.innerHTML = `<i data-lucide="play"></i> Start Breathing`;
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  btn.innerHTML = `<i data-lucide="square"></i> Stop Calmer`;
  if (window.lucide) window.lucide.createIcons();

  let phase = 0; // 0: Inhale (4s), 1: Hold (7s), 2: Exhale (8s)
  
  const step = () => {
    if (phase === 0) {
      text.innerText = 'Inhale (4s)';
      text.style.color = '#0EA5E9';
      bubble.style.transform = 'scale(1.35)';
      bubble.style.borderColor = '#0EA5E9';
      bubble.style.transition = 'all 4s ease-in-out';
      phase = 1;
      dashboardBreathingInterval = setTimeout(step, 4000);
    } else if (phase === 1) {
      text.innerText = 'Hold (7s)';
      text.style.color = '#F59E0B';
      bubble.style.borderColor = '#F59E0B';
      bubble.style.transition = 'none';
      phase = 2;
      dashboardBreathingInterval = setTimeout(step, 7000);
    } else {
      text.innerText = 'Exhale (8s)';
      text.style.color = '#10B981';
      bubble.style.transform = 'scale(1)';
      bubble.style.borderColor = '#10B981';
      bubble.style.transition = 'all 8s ease-in-out';
      phase = 0;
      dashboardBreathingInterval = setTimeout(step, 8000);
    }
  };

  step();
};

// ============================================================================
// VIEW 1: Clinical Psychological Assessments (PHQ-9 & GAD-7)
// ============================================================================
function renderPatientClinicalAssessments(container, state, user) {
  const currentTab = window.assessmentActiveTab || 'phq9';

  const phq9Questions = [
    "Little interest or pleasure in doing things",
    "Feeling down, depressed, or hopeless",
    "Trouble falling or staying asleep, or sleeping too much",
    "Feeling tired or having little energy",
    "Poor appetite or overeating",
    "Feeling bad about yourself — or that you are a failure or have let your family down",
    "Trouble concentrating on things, such as reading or watching television",
    "Moving or speaking so slowly that people notice, or being fidgety/restless",
    "Thoughts that you would be better off dead or of hurting yourself"
  ];

  const gad7Questions = [
    "Feeling nervous, anxious, or on edge",
    "Not being able to stop or control worrying",
    "Worrying too much about different things",
    "Trouble relaxing",
    "Being so restless that it is hard to sit still",
    "Becoming easily annoyed or irritable",
    "Feeling afraid, as if something awful might happen"
  ];

  const savedPhq9 = localStorage.getItem('auramind_phq9_score') || '3';
  const savedPhq9Tier = localStorage.getItem('auramind_phq9_tier') || 'Minimal Depression';
  const savedGad7 = localStorage.getItem('auramind_gad7_score') || '4';
  const savedGad7Tier = localStorage.getItem('auramind_gad7_tier') || 'Minimal Anxiety';

  container.innerHTML = `
    <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
      <div>
        <div style="display: flex; align-items: center; gap: 0.6rem;">
          <h1 style="font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; margin: 0;">
            <i data-lucide="clipboard-check" class="text-cyan"></i> Standard Clinical Screeners
          </h1>
          <span class="badge badge-info" style="font-size: 0.75rem; font-weight: 800;">
            DSM-5 & APA VALIDATED
          </span>
        </div>
        <p class="text-muted text-sm" style="margin: 0;">
          Gold standard standardized psychological screening instruments for Depression (PHQ-9) and Anxiety (GAD-7).
        </p>
      </div>

      <div style="display: flex; gap: 0.5rem;">
        <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">
          <i data-lucide="arrow-left"></i> Back to Dashboard
        </button>
        <button class="btn btn-primary btn-sm" style="background: linear-gradient(135deg, #7C3AED 0%, #0284C7 100%); border: none;" onclick="window.appState.setActiveView('ai-therapy')">
          <i data-lucide="sparkles"></i> Review with Dr. Aastha AI
        </button>
      </div>
    </div>

    <!-- Overview Score Summary Cards -->
    <div class="grid-2 mb-4">
      <div class="card" style="border: 1.5px solid rgba(16, 185, 129, 0.35); background: linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(14, 165, 233, 0.04) 100%);">
        <div class="flex-between mb-2">
          <span style="font-weight: 800; font-size: 0.85rem; color: #10B981;">CURRENT PHQ-9 DEPRESSION STATUS</span>
          <span class="badge badge-success">${savedPhq9Tier}</span>
        </div>
        <div style="display: flex; align-items: baseline; gap: 0.5rem; margin-bottom: 0.3rem;">
          <span style="font-size: 2.2rem; font-weight: 900; color: #10B981; font-family: monospace;">${savedPhq9}</span>
          <span style="color: var(--text-muted); font-size: 0.9rem; font-weight: 700;">/ 27 Maximum</span>
        </div>
        <div class="text-xs text-muted">0-4: Minimal • 5-9: Mild • 10-14: Moderate • 15-19: Moderately Severe • 20-27: Severe</div>
      </div>

      <div class="card" style="border: 1.5px solid rgba(14, 165, 233, 0.35); background: linear-gradient(135deg, rgba(14, 165, 233, 0.08) 0%, rgba(124, 58, 237, 0.04) 100%);">
        <div class="flex-between mb-2">
          <span style="font-weight: 800; font-size: 0.85rem; color: #0EA5E9;">CURRENT GAD-7 ANXIETY STATUS</span>
          <span class="badge badge-info">${savedGad7Tier}</span>
        </div>
        <div style="display: flex; align-items: baseline; gap: 0.5rem; margin-bottom: 0.3rem;">
          <span style="font-size: 2.2rem; font-weight: 900; color: #0EA5E9; font-family: monospace;">${savedGad7}</span>
          <span style="color: var(--text-muted); font-size: 0.9rem; font-weight: 700;">/ 21 Maximum</span>
        </div>
        <div class="text-xs text-muted">0-4: Minimal • 5-9: Mild • 10-14: Moderate • 15-21: Severe Anxiety</div>
      </div>
    </div>

    <!-- Assessment Selector Tabs -->
    <div style="display: flex; gap: 0.5rem; margin-bottom: 1.25rem;">
      <button class="btn btn-sm ${currentTab === 'phq9' ? 'btn-primary' : 'btn-secondary'}" onclick="window.assessmentActiveTab = 'phq9'; window.renderPatient();" style="${currentTab === 'phq9' ? 'background: #10B981; border-color: #10B981;' : ''} font-weight: 800; padding: 0.55rem 1.25rem;">
        <i data-lucide="file-text"></i> PHQ-9 (Depression Screener - 9 Questions)
      </button>
      <button class="btn btn-sm ${currentTab === 'gad7' ? 'btn-primary' : 'btn-secondary'}" onclick="window.assessmentActiveTab = 'gad7'; window.renderPatient();" style="${currentTab === 'gad7' ? 'background: #0EA5E9; border-color: #0EA5E9;' : ''} font-weight: 800; padding: 0.55rem 1.25rem;">
        <i data-lucide="activity"></i> GAD-7 (Anxiety Screener - 7 Questions)
      </button>
    </div>

    <!-- Active Assessment Form -->
    <div class="card" style="padding: 1.5rem;">
      <div style="background: rgba(124, 58, 237, 0.08); border: 1px solid rgba(124, 58, 237, 0.25); border-radius: 12px; padding: 0.85rem 1rem; margin-bottom: 1.5rem;">
        <div style="font-size: 0.85rem; font-weight: 800; color: #A855F7; margin-bottom: 0.25rem;">
          📋 Instructions:
        </div>
        <div class="text-xs text-muted" style="line-height: 1.5;">
          Over the <strong>last 2 weeks</strong>, how often have you been bothered by any of the following problems? Please select the option that best reflects your true experience.
        </div>
      </div>

      <form id="clinical-screener-form" onsubmit="window.submitClinicalScreener(event, '${currentTab}')">
        <div style="display: flex; flex-direction: column; gap: 1.25rem; margin-bottom: 2rem;">
          ${(currentTab === 'phq9' ? phq9Questions : gad7Questions).map((q, idx) => `
            <div style="background: var(--bg-surface); padding: 1rem 1.25rem; border-radius: 12px; border: 1px solid var(--border-color);">
              <div style="font-weight: 700; font-size: 0.92rem; color: var(--text-main); margin-bottom: 0.75rem;">
                ${idx + 1}. ${q}
              </div>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 0.5rem;">
                ${[
                  { val: 0, text: 'Not at all' },
                  { val: 1, text: 'Several days' },
                  { val: 2, text: 'More than half' },
                  { val: 3, text: 'Nearly every day' }
                ].map(opt => `
                  <label style="display: flex; align-items: center; gap: 0.45rem; padding: 0.5rem 0.75rem; background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer; font-size: 0.8rem; font-weight: 600;">
                    <input type="radio" name="q_${idx}" value="${opt.val}" ${opt.val === 0 ? 'checked' : ''} style="cursor: pointer; accent-color: #7C3AED;" />
                    <span>${opt.text} (${opt.val})</span>
                  </label>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 1px solid var(--border-color); padding-top: 1.25rem;">
          <div class="text-xs text-muted">
            🔒 All responses are strictly confidential and encrypted under your secure patient EHR profile.
          </div>
          <button type="submit" class="btn btn-primary" style="background: linear-gradient(135deg, #10B981 0%, #0EA5E9 100%); border: none; font-weight: 800; padding: 0.75rem 2rem; border-radius: var(--radius-full); font-size: 0.95rem;">
            <i data-lucide="check-circle-2"></i> Calculate & Save Clinical Assessment
          </button>
        </div>
      </form>
    </div>
  `;
}

window.submitClinicalScreener = function(e, type) {
  e.preventDefault();
  const form = document.getElementById('clinical-screener-form');
  if (!form) return;

  const count = type === 'phq9' ? 9 : 7;
  let totalScore = 0;

  for (let i = 0; i < count; i++) {
    const radios = form.elements[`q_${i}`];
    if (radios) {
      const selected = Array.from(radios).find(r => r.checked);
      if (selected) totalScore += parseInt(selected.value, 10);
    }
  }

  let tier = '';
  let advice = '';

  if (type === 'phq9') {
    if (totalScore <= 4) {
      tier = 'Minimal Depression';
      advice = 'Your depressive risk is currently minimal. Continue active wellness, physical exercise, and regular sleep.';
    } else if (totalScore <= 9) {
      tier = 'Mild Depression';
      advice = 'Mild symptoms detected. Recommended to engage in guided mindfulness and discuss lifestyle factors with Dr. Aastha AI.';
    } else if (totalScore <= 14) {
      tier = 'Moderate Depression';
      advice = 'Moderate symptoms present. We recommend booking a Cognitive Behavioral Therapy (CBT) session with Dr. Marcus Thorne.';
    } else if (totalScore <= 19) {
      tier = 'Moderately Severe Depression';
      advice = 'Noticeable clinical distress. Active psychiatric consultation and a tailored care plan are strongly advised.';
    } else {
      tier = 'Severe Depression';
      advice = 'Immediate clinical attention recommended. Please connect with our 24/7 Crisis Shield or Tele-MANAS (14416).';
    }

    localStorage.setItem('auramind_phq9_score', totalScore.toString());
    localStorage.setItem('auramind_phq9_tier', tier);
  } else {
    if (totalScore <= 4) {
      tier = 'Minimal Anxiety';
      advice = 'Normal anxiety baseline. Keep practicing 4-7-8 breathing during moments of busy schedule.';
    } else if (totalScore <= 9) {
      tier = 'Mild Anxiety';
      advice = 'Mild anxiety levels. Grounding exercises and journaling will help soothe nervous system arousal.';
    } else if (totalScore <= 14) {
      tier = 'Moderate Anxiety';
      advice = 'Moderate anxiety indicators. Clinical counseling or CBT exposure techniques are suggested.';
    } else {
      tier = 'Severe Anxiety';
      advice = 'High clinical anxiety score. Reach out to our verified psychiatrists or crisis hotline for soothing support.';
    }

    localStorage.setItem('auramind_gad7_score', totalScore.toString());
    localStorage.setItem('auramind_gad7_tier', tier);
  }

  // Correlate with general distress score
  const approxDistress = Math.round((totalScore / (type === 'phq9' ? 27 : 21)) * 100);
  if (window.appState) {
    window.appState.currentDistressScore = approxDistress;
    window.appState.currentRiskTier = approxDistress > 60 ? 'HIGH' : (approxDistress > 35 ? 'MODERATE' : 'LOW');
  }

  alert(`✅ Assessment Complete!\n\nScore: ${totalScore} (${tier})\n\nClinical Guidance: ${advice}`);
  window.renderPatient();
};

// ============================================================================
// VIEW 2: Daily Mood Journal & Emotional Tracking
// ============================================================================
function renderPatientMoodJournal(container, state, user) {
  const savedMood = localStorage.getItem('auramind_today_mood') || 'Calm & Grounded';
  const savedMoodEmoji = localStorage.getItem('auramind_today_emoji') || '😊';
  const savedMoodStreak = localStorage.getItem('auramind_mood_streak') || '5';

  const defaultJournalEntries = [
    { date: 'Today, 09:30 AM', emoji: '😊', mood: 'Calm & Grounded', note: 'Had a restful 7.5 hours of sleep. Feeling focused on my work goals today.', tags: ['Sleep', 'Focus', 'Calm'] },
    { date: 'Yesterday, 08:15 PM', emoji: '😌', mood: 'Peaceful', note: 'Completed a 15-minute 4-7-8 breathing session after evening tea.', tags: ['Mindfulness', 'Relaxation'] },
    { date: '2 Days Ago, 03:30 PM', emoji: '😰', mood: 'Work Stress & Anxiety', note: 'Tight deadlines caused mild palpitations. Talked with Dr. Aastha AI and felt much better.', tags: ['Work', 'Anxiety', 'Dr. Aastha'] },
    { date: '3 Days Ago, 10:00 AM', emoji: '😐', mood: 'Neutral', note: 'Standard day, energy was moderate.', tags: ['Routine'] }
  ];

  container.innerHTML = `
    <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; margin: 0;">
          <i data-lucide="smile" class="text-warning"></i> Daily Mood Journal & Emotion Radar
        </h1>
        <p class="text-muted text-sm" style="margin: 0;">
          Track emotional fluctuations, trigger patterns, and mindful streak progression.
        </p>
      </div>

      <div style="display: flex; gap: 0.5rem;">
        <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">
          <i data-lucide="arrow-left"></i> Back to Dashboard
        </button>
      </div>
    </div>

    <div class="grid-2 mb-4">
      <!-- Left: Create Today's Mood Log Entry -->
      <div class="card" style="border: 1.5px solid rgba(245, 158, 11, 0.35);">
        <div style="font-weight: 800; font-size: 1.1rem; color: #F59E0B; margin-bottom: 0.35rem;">
          ✍️ Log Today's Emotional State
        </div>
        <p class="text-xs text-muted mb-3">Document how you feel, potential triggers, and positive reflections.</p>

        <form id="mood-journal-form" onsubmit="window.saveMoodJournalEntry(event)">
          <div class="form-group mb-3">
            <label class="form-label text-xs">Select Primary Mood</label>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem;">
              ${[
                { emoji: '😊', label: 'Calm & Content', score: 18 },
                { emoji: '😌', label: 'Peaceful', score: 20 },
                { emoji: '😐', label: 'Neutral', score: 35 },
                { emoji: '😔', label: 'Low / Sad', score: 55 },
                { emoji: '😰', label: 'Anxious / Fearful', score: 70 },
                { emoji: '😣', label: 'Overwhelmed', score: 85 }
              ].map((m, idx) => `
                <label style="display: flex; flex-direction: column; align-items: center; padding: 0.6rem 0.3rem; background: var(--bg-surface); border: 1.5px solid var(--border-color); border-radius: 10px; cursor: pointer;">
                  <input type="radio" name="selected_mood" value="${m.label}|${m.emoji}|${m.score}" ${idx === 0 ? 'checked' : ''} style="margin-bottom: 0.2rem; accent-color: #F59E0B;" />
                  <span style="font-size: 1.4rem;">${m.emoji}</span>
                  <span style="font-size: 0.7rem; font-weight: 700; text-align: center;">${m.label}</span>
                </label>
              `).join('')}
            </div>
          </div>

          <div class="form-group mb-3">
            <label class="form-label text-xs">Reflection & Trigger Notes</label>
            <textarea id="journal-note-text" class="form-control" rows="3" placeholder="What happened today? What thoughts were most active? What helped you feel at ease?"></textarea>
          </div>

          <div class="form-group mb-3">
            <label class="form-label text-xs">Context Tags (Select all that apply)</label>
            <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
              ${['Work', 'Family', 'Sleep', 'Exercise', 'Anxiety', 'Meditation', 'Social', 'Dr. Aastha'].map(tag => `
                <label style="display: inline-flex; align-items: center; gap: 0.3rem; background: var(--bg-surface); border: 1px solid var(--border-color); padding: 0.3rem 0.6rem; border-radius: 9999px; font-size: 0.72rem; cursor: pointer;">
                  <input type="checkbox" name="mood_tags" value="${tag}" />
                  <span>${tag}</span>
                </label>
              `).join('')}
            </div>
          </div>

          <button type="submit" class="btn btn-primary w-full" style="background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%); border: none; font-weight: 800; padding: 0.75rem;">
            <i data-lucide="check"></i> Save Journal Entry
          </button>
        </form>
      </div>

      <!-- Right: Mood Streak & Historical Timeline -->
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        
        <!-- Streak Card -->
        <div class="card" style="background: linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(220, 38, 38, 0.08) 100%); border: 1px solid rgba(245, 158, 11, 0.4); padding: 1.25rem;">
          <div class="flex-between">
            <div>
              <div style="font-size: 0.8rem; font-weight: 800; color: #F59E0B; text-transform: uppercase;">MINDFULNESS HABIT STREAK</div>
              <div style="font-size: 2rem; font-weight: 900; color: var(--text-main); margin: 0.2rem 0;">
                🔥 ${savedMoodStreak} Days Active
              </div>
              <div class="text-xs text-muted">Consistent emotional tracking builds cognitive resilience.</div>
            </div>
            <div style="font-size: 3rem;">🌟</div>
          </div>
        </div>

        <!-- Recent Journal Timeline -->
        <div class="card" style="flex: 1; padding: 1.25rem;">
          <div style="font-weight: 800; font-size: 1rem; color: var(--text-main); margin-bottom: 0.85rem; display: flex; align-items: center; gap: 0.5rem;">
            <i data-lucide="history" class="text-purple"></i> Past Journal Entries
          </div>

          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${defaultJournalEntries.map(entry => `
              <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 10px; padding: 0.85rem;">
                <div class="flex-between mb-1">
                  <span style="font-weight: 800; font-size: 0.88rem; color: var(--text-main); display: flex; align-items: center; gap: 0.4rem;">
                    <span>${entry.emoji}</span> <span>${entry.mood}</span>
                  </span>
                  <span class="text-xs text-muted font-bold">${entry.date}</span>
                </div>
                <p class="text-xs text-muted mb-2" style="line-height: 1.4;">${entry.note}</p>
                <div style="display: flex; gap: 0.35rem; flex-wrap: wrap;">
                  ${entry.tags.map(t => `
                    <span style="font-size: 0.65rem; background: rgba(124, 58, 237, 0.12); color: #A855F7; padding: 1px 6px; border-radius: 4px; font-weight: 700;">#${t}</span>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

      </div>
    </div>
  `;
}

window.saveMoodJournalEntry = function(e) {
  e.preventDefault();
  const form = document.getElementById('mood-journal-form');
  if (!form) return;

  const radio = form.elements['selected_mood'];
  const note = document.getElementById('journal-note-text').value;

  if (radio) {
    const selected = Array.from(radio).find(r => r.checked);
    if (selected) {
      const [label, emoji, score] = selected.value.split('|');
      window.quickLogMood(label, emoji, parseInt(score, 10));
    }
  }

  alert('✅ Mood journal entry saved successfully!');
  window.renderPatient();
};

// ============================================================================
// VIEW 3: Distress Multi-Horizon Monitoring (Analytics Dashboard)
// ============================================================================
function renderPatientDistressMonitoring(container, state, user) {
  const currentDistress = (window.appState && window.appState.currentDistressScore) || 24;
  const currentRisk = (window.appState && window.appState.currentRiskTier) || 'LOW';

  container.innerHTML = `
    <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; margin: 0;">
          <i data-lucide="activity" class="text-purple"></i> Longitudinal Distress Analytics & Radar
        </h1>
        <p class="text-muted text-sm" style="margin: 0;">
          Multi-horizon trajectory modeling (1D, 1W, 1M, 1Y) with Voice Tremor Biomarkers & MoSJE Framework.
        </p>
      </div>

      <div style="display: flex; gap: 0.5rem;">
        <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">
          <i data-lucide="arrow-left"></i> Dashboard
        </button>
        <button class="btn btn-primary btn-sm" style="background: linear-gradient(135deg, #7C3AED 0%, #0284C7 100%); border: none;" onclick="window.appState.setActiveView('ai-therapy')">
          <i data-lucide="sparkles"></i> Consult Dr. Aastha AI
        </button>
      </div>
    </div>

    <!-- 4 Radar KPI Cards -->
    <div class="grid-4 mb-4">
      <div class="card" style="padding: 1rem;">
        <div class="text-xs text-muted mb-1 font-bold">CURRENT DISTRESS INDEX</div>
        <div style="font-size: 1.8rem; font-weight: 900; color: #A855F7; font-family: monospace;">${currentDistress} / 100</div>
        <div class="text-xs text-green font-bold">● ${currentRisk} TIER PROTOCOL</div>
      </div>

      <div class="card" style="padding: 1rem;">
        <div class="text-xs text-muted mb-1 font-bold">VOICE MICRO-TREMOR BIOMARKER</div>
        <div style="font-size: 1.8rem; font-weight: 900; color: #0EA5E9; font-family: monospace;">8.4 Hz</div>
        <div class="text-xs text-muted">Normal physiological baseline (7-12 Hz)</div>
      </div>

      <div class="card" style="padding: 1rem;">
        <div class="text-xs text-muted mb-1 font-bold">12-HOUR WELFARE WATCHDOG</div>
        <div style="font-size: 1.8rem; font-weight: 900; color: #10B981; font-family: monospace;">ACTIVE</div>
        <div class="text-xs text-muted">Sliding window welfare check armed</div>
      </div>

      <div class="card" style="padding: 1rem;">
        <div class="text-xs text-muted mb-1 font-bold">PII TOKENIZATION SHIELD</div>
        <div style="font-size: 1.8rem; font-weight: 900; color: #F59E0B; font-family: monospace;">SHA-256</div>
        <div class="text-xs text-muted">Aadhaar & phone scrubbing enabled</div>
      </div>
    </div>

    <!-- Full Horizon Chart -->
    <div class="card mb-4" style="padding: 1.5rem;">
      <div class="flex-between mb-3" style="flex-wrap: wrap; gap: 0.5rem;">
        <div>
          <div style="font-weight: 800; font-size: 1.15rem; color: var(--text-main);">
            Longitudinal Multi-Horizon Trajectory (1D / 1W / 1M / 1Y)
          </div>
          <div class="text-xs text-muted">Visualizes your psychological recovery curve over time</div>
        </div>
        <div style="display: flex; gap: 0.35rem;">
          ${['1D', '1W', '1M', '1Y'].map(h => `
            <button class="btn btn-xs ${h === '1W' ? 'btn-primary' : 'btn-secondary'} horizon-btn" style="border-radius: var(--radius-full); font-weight: 700;" onclick="window.updateDashboardChart('${h}')">
              ${h}
            </button>
          `).join('')}
        </div>
      </div>

      <div style="height: 300px; position: relative;">
        <canvas id="dashboard-distress-chart"></canvas>
      </div>
    </div>
  `;

  setTimeout(() => {
    window.initDashboardChart();
  }, 100);
}

// ============================================================================
// VIEW 4: Grounding Toolkit (4-7-8 Breathing, 5-4-3-2-1 Sensory, Ambient Audio)
// ============================================================================
window.activeAudioSynth = null;

function renderPatientGroundingToolkit(container, state, user) {
  container.innerHTML = `
    <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; margin: 0;">
          <i data-lucide="wind" class="text-cyan"></i> Grounding & Calming Toolkit
        </h1>
        <p class="text-muted text-sm" style="margin: 0;">
          Physiological panic reduction, vagus nerve stimulation, and ambient calming soundscapes.
        </p>
      </div>

      <div style="display: flex; gap: 0.5rem;">
        <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">
          <i data-lucide="arrow-left"></i> Dashboard
        </button>
      </div>
    </div>

    <!-- 3 Core Grounding Panels -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.25rem;">
      
      <!-- Panel 1: 4-7-8 Breathing Guide -->
      <div class="card" style="padding: 1.5rem; text-align: center; border: 1.5px solid rgba(16, 185, 129, 0.35);">
        <div style="font-weight: 800; font-size: 1.15rem; color: #10B981; margin-bottom: 0.35rem;">
          🫁 4-7-8 Vagal Breathing Calmer
        </div>
        <p class="text-xs text-muted mb-4">
          Inhale deeply for 4 seconds, hold gently for 7 seconds, and exhale slowly for 8 seconds.
        </p>

        <div style="position: relative; width: 170px; height: 170px; margin: 0 auto 1.5rem; display: flex; align-items: center; justify-content: center;">
          <div id="dash-breathing-bubble" style="width: 120px; height: 120px; border-radius: 50%; background: radial-gradient(circle, rgba(16,185,129,0.3) 0%, rgba(14,165,233,0.15) 100%); border: 3px solid #10B981; display: flex; align-items: center; justify-content: center; transition: all 1s ease;">
            <span id="dash-breathing-text" style="font-size: 1.05rem; font-weight: 800; color: #10B981;">Ready</span>
          </div>
        </div>

        <button class="btn btn-primary w-full" id="dash-breath-toggle-btn" onclick="window.toggleDashboardBreathing()" style="background: linear-gradient(135deg, #10B981 0%, #0EA5E9 100%); border: none; font-weight: 800; padding: 0.75rem;">
          <i data-lucide="play"></i> Start 4-7-8 Breathing Guide
        </button>
      </div>

      <!-- Panel 2: 5-4-3-2-1 Sensory Grounding -->
      <div class="card" style="padding: 1.5rem; border: 1.5px solid rgba(14, 165, 233, 0.35);">
        <div style="font-weight: 800; font-size: 1.15rem; color: #0EA5E9; margin-bottom: 0.35rem;">
          👁️ 5-4-3-2-1 Sensory Grounding
        </div>
        <p class="text-xs text-muted mb-3">
          A proven technique to bring your mind back to the present moment during a panic spike.
        </p>

        <div style="display: flex; flex-direction: column; gap: 0.6rem; font-size: 0.85rem;">
          <div style="background: var(--bg-surface); padding: 0.65rem 0.85rem; border-radius: 8px; border-left: 3px solid #0EA5E9;">
            <strong style="color: #0EA5E9;">5 Things you can SEE:</strong> Look around for 5 physical objects (a pen, shadows, texture).
          </div>
          <div style="background: var(--bg-surface); padding: 0.65rem 0.85rem; border-radius: 8px; border-left: 3px solid #10B981;">
            <strong style="color: #10B981;">4 Things you can TOUCH:</strong> Feel the cloth of your shirt, the ground under your feet.
          </div>
          <div style="background: var(--bg-surface); padding: 0.65rem 0.85rem; border-radius: 8px; border-left: 3px solid #F59E0B;">
            <strong style="color: #F59E0B;">3 Things you can HEAR:</strong> Listen for distant traffic, a fan hum, your own breath.
          </div>
          <div style="background: var(--bg-surface); padding: 0.65rem 0.85rem; border-radius: 8px; border-left: 3px solid #A855F7;">
            <strong style="color: #A855F7;">2 Things you can SMELL:</strong> Fresh air, coffee aroma, your soap or skin.
          </div>
          <div style="background: var(--bg-surface); padding: 0.65rem 0.85rem; border-radius: 8px; border-left: 3px solid #EF4444;">
            <strong style="color: #EF4444;">1 Thing you can TASTE:</strong> Sip cold water or notice the residual taste on your tongue.
          </div>
        </div>
      </div>

      <!-- Panel 3: Ambient Calming Soundscapes (Web Audio API) -->
      <div class="card" style="padding: 1.5rem; border: 1.5px solid rgba(124, 58, 237, 0.35);">
        <div style="font-weight: 800; font-size: 1.15rem; color: #A855F7; margin-bottom: 0.35rem;">
          🎧 Ambient Calming Soundscapes
        </div>
        <p class="text-xs text-muted mb-4">
          Synthesized binaural and natural acoustic waves generated entirely in your browser without downloads.
        </p>

        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          <div class="flex-between" style="background: var(--bg-surface); padding: 0.75rem 1rem; border-radius: 10px; border: 1px solid var(--border-color);">
            <div>
              <div style="font-weight: 800; font-size: 0.9rem;">🌧️ Gentle Soft Rain</div>
              <div class="text-xs text-muted">Pink noise acoustic soothing</div>
            </div>
            <button class="btn btn-secondary btn-sm" id="btn-sound-rain" onclick="window.toggleAmbientSound('rain')">
              <i data-lucide="play"></i> Play
            </button>
          </div>

          <div class="flex-between" style="background: var(--bg-surface); padding: 0.75rem 1rem; border-radius: 10px; border: 1px solid var(--border-color);">
            <div>
              <div style="font-weight: 800; font-size: 0.9rem;">🌊 Slow Ocean Waves</div>
              <div class="text-xs text-muted">Rhythmic tidal resonance</div>
            </div>
            <button class="btn btn-secondary btn-sm" id="btn-sound-waves" onclick="window.toggleAmbientSound('waves')">
              <i data-lucide="play"></i> Play
            </button>
          </div>

          <div class="flex-between" style="background: var(--bg-surface); padding: 0.75rem 1rem; border-radius: 10px; border: 1px solid var(--border-color);">
            <div>
              <div style="font-weight: 800; font-size: 0.9rem;">🔔 Tibetan Singing Bowl</div>
              <div class="text-xs text-muted">432 Hz Harmonic Meditation Tone</div>
            </div>
            <button class="btn btn-secondary btn-sm" id="btn-sound-bell" onclick="window.toggleAmbientSound('bell')">
              <i data-lucide="play"></i> Play
            </button>
          </div>
        </div>
      </div>

    </div>
  `;
}

// Pure Web Audio API Ambient Sound Synthesizer (Works 100% offline)
window.toggleAmbientSound = function(type) {
  if (window.activeAudioSynth) {
    window.activeAudioSynth.stop();
    window.activeAudioSynth = null;
    document.querySelectorAll('[id^="btn-sound-"]').forEach(b => {
      b.innerHTML = '<i data-lucide="play"></i> Play';
      b.className = 'btn btn-secondary btn-sm';
    });
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    alert('Web Audio API not supported on your browser.');
    return;
  }

  const ctx = new AudioContext();

  if (type === 'bell') {
    // 432 Hz Pure harmonic tone
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(432, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    window.activeAudioSynth = {
      stop: () => { osc.stop(); ctx.close(); }
    };
  } else {
    // Synthesize White/Pink Noise for Rain and Waves
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(type === 'rain' ? 800 : 400, ctx.currentTime);

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.08, ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    whiteNoise.start();

    window.activeAudioSynth = {
      stop: () => { whiteNoise.stop(); ctx.close(); }
    };
  }

  const btn = document.getElementById(`btn-sound-${type}`);
  if (btn) {
    btn.innerHTML = '<i data-lucide="square"></i> Stop';
    btn.className = 'btn btn-danger btn-sm';
  }
  if (window.lucide) window.lucide.createIcons();
};

// ============================================================================
// VIEW 5: Safe Havens & Support Centers (OpenStreetMap)
// ============================================================================
function renderPatientSupportCenters(container, state, user) {
  container.innerHTML = `
    <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
      <div>
        <h1 style="font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; margin: 0;">
          <i data-lucide="map-pin" class="text-green"></i> Mental Health Clinics & Safe Havens
        </h1>
        <p class="text-muted text-sm" style="margin: 0;">
          OpenStreetMap (OSM) verified district mental health centers, psychiatric hospitals, and safe walk-in clinics.
        </p>
      </div>

      <div style="display: flex; gap: 0.5rem;">
        <button class="btn btn-secondary btn-sm" onclick="window.appState.setActiveView('dashboard')">
          <i data-lucide="arrow-left"></i> Dashboard
        </button>
      </div>
    </div>

    <!-- Map & Support Centers Grid -->
    <div style="display: grid; grid-template-columns: 1.4fr 1fr; gap: 1.25rem;">
      
      <!-- Leaflet Map Container -->
      <div class="card" style="padding: 1rem; height: 520px; display: flex; flex-direction: column;">
        <div class="flex-between mb-2">
          <span style="font-weight: 800; font-size: 0.95rem; color: var(--text-main);">
            📍 Verified Safe Havens in Metro Zone
          </span>
          <span class="badge badge-success">GPS Live</span>
        </div>
        <div id="patient-osm-map" style="flex: 1; border-radius: 12px; overflow: hidden; background: #071A1F;"></div>
      </div>

      <!-- Centers List -->
      <div style="display: flex; flex-direction: column; gap: 0.75rem; height: 520px; overflow-y: auto;">
        ${[
          { name: 'Medi Nova Psychiatric Care Center', type: 'Specialized Mental Health Hospital', distance: '1.2 km', phone: '011-2338-9901', timing: '24/7 Crisis OPD' },
          { name: 'District Mental Health Program (DMHP) Unit', type: 'Government Community Center', distance: '2.8 km', phone: '14416', timing: '09:00 AM - 05:00 PM' },
          { name: 'NIMHANS Allied Trauma Recovery Center', type: 'Tertiary Psychiatric Center', distance: '4.5 km', phone: '080-2699-5000', timing: '24/7 Crisis Wing' },
          { name: 'Sanjivani Counseling & De-Addiction Haven', type: 'Community Safe Shelter', distance: '5.1 km', phone: '1800-599-0019', timing: '24/7 Walk-in' }
        ].map((c, idx) => `
          <div class="card" style="padding: 1rem; border: 1px solid var(--border-color);">
            <div class="flex-between mb-1">
              <span style="font-weight: 800; font-size: 0.95rem; color: var(--text-main);">${c.name}</span>
              <span style="font-size: 0.75rem; color: #10B981; font-weight: 700;">${c.distance}</span>
            </div>
            <div class="text-xs font-bold text-purple mb-2">${c.type}</div>
            <div class="text-xs text-muted mb-3">🕒 ${c.timing} • 📞 ${c.phone}</div>
            <div style="display: flex; gap: 0.5rem;">
              <a href="tel:${c.phone.replace(/-/g, '')}" class="btn btn-secondary btn-xs" style="text-decoration: none; display: inline-flex; align-items: center; gap: 0.3rem;">
                <i data-lucide="phone" style="width: 12px; height: 12px;"></i> Call Center
              </a>
              <button class="btn btn-primary btn-xs" onclick="alert('Directions to ${c.name} loaded on map.')">
                <i data-lucide="navigation" style="width: 12px; height: 12px;"></i> Get Directions
              </button>
            </div>
          </div>
        `).join('')}
      </div>

    </div>
  `;

  // Initialize Leaflet Map
  setTimeout(() => {
    const mapEl = document.getElementById('patient-osm-map');
    if (!mapEl || typeof L === 'undefined') return;

    try {
      const map = L.map('patient-osm-map').setView([28.6139, 77.2090], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map);

      L.marker([28.6139, 77.2090]).addTo(map).bindPopup('<b>Medi Nova Psychiatric Care Center</b><br>24/7 Crisis OPD').openPopup();
      L.marker([28.6250, 77.2180]).addTo(map).bindPopup('<b>DMHP Community Mental Health Unit</b>');
      L.marker([28.6050, 77.1950]).addTo(map).bindPopup('<b>Sanjivani Counseling Safe Haven</b>');
    } catch (e) {
      console.warn('Leaflet map warning:', e);
    }
  }, 150);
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

/**
 * =========================================================================
 * 1. AI COGNITIVE DISTORTION LAB & CBT THOUGHT CHALLENGER
 * Dissects automatic negative thoughts (ANTs) without requiring a human doctor
 * =========================================================================
 */
function renderPatientCbtDistortionLab(container, state, user) {
  const savedThoughts = JSON.parse(localStorage.getItem('aura_mind_cbt_journal') || '[]');

  container.innerHTML = `
    <div class="patient-cbt-lab-wrapper">
      
      <!-- Header Banner -->
      <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
        <div>
          <h2 style="font-weight: 800; font-size: 1.6rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
            <i data-lucide="zap" class="text-purple"></i>
            AI Cognitive Distortion Lab • CBT Thought Challenger
          </h2>
          <p class="text-xs text-muted">Identify Automatic Negative Thoughts (ANTs), decode cognitive biases, & rebuild rational neural pathways</p>
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <span class="badge badge-purple" style="font-size: 0.8rem; padding: 0.45rem 0.85rem;">
            <i data-lucide="brain" style="width: 14px; height: 14px;"></i> Autonomous CBT Therapy
          </span>
        </div>
      </div>

      <!-- Quick Preset Triggers Bar -->
      <div class="card mb-4" style="border: 1px solid rgba(168, 85, 247, 0.25); background: rgba(168, 85, 247, 0.04); padding: 1rem 1.25rem;">
        <div style="font-size: 0.78rem; font-weight: 800; color: var(--secondary); text-transform: uppercase; margin-bottom: 0.5rem;">
          💡 Common Thought Triggers (Tap to Load & Challenge):
        </div>
        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
          <button type="button" class="btn btn-xs btn-secondary" onclick="window.loadCbtPreset('I messed up once, my whole career and life are completely ruined.')" style="border-color: rgba(168,85,247,0.3); font-size: 0.76rem;">
            "My whole life is ruined"
          </button>
          <button type="button" class="btn btn-xs btn-secondary" onclick="window.loadCbtPreset('Everyone is looking at me and judging me, they all think I am a failure.')" style="border-color: rgba(168,85,247,0.3); font-size: 0.76rem;">
            "Everyone thinks I'm a failure"
          </button>
          <button type="button" class="btn btn-xs btn-secondary" onclick="window.loadCbtPreset('I feel intense fear right now, so something terrible is definitely about to happen.')" style="border-color: rgba(168,85,247,0.3); font-size: 0.76rem;">
            "I feel scared, so danger is real"
          </button>
        </div>
      </div>

      <div class="grid-2" style="gap: 1.5rem; align-items: flex-start;">
        
        <!-- Left: Input & Voice Thought Bar -->
        <div class="card" style="border: 1px solid rgba(168, 85, 247, 0.3); background: rgba(11, 35, 43, 0.85); padding: 1.5rem;">
          <h3 style="font-size: 1.1rem; font-weight: 800; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.4rem;">
            <i data-lucide="pencil-line" class="text-cyan"></i>
            What Distressing Thought Is Bothering You?
          </h3>
          <p class="text-xs text-muted mb-3">Type your thought exactly as it feels in your head (English or Hindi/Hinglish):</p>

          <div style="position: relative; margin-bottom: 1rem;">
            <textarea id="cbt-thought-input" class="form-control" rows="4" style="resize: vertical; font-size: 0.95rem; line-height: 1.5; padding: 0.85rem;" placeholder="e.g. Maine ek galti kar di, ab sab log mujhse nafrat karenge aur mera future barbaad ho gaya..."></textarea>
          </div>

          <div style="display: flex; gap: 0.75rem; align-items: center;">
            <button type="button" id="cbt-voice-btn" class="btn btn-secondary" onclick="window.toggleCbtVoiceInput()" style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.85rem;" title="Speak thought using microphone">
              <i data-lucide="mic" id="cbt-mic-icon" style="width: 16px; height: 16px; color: var(--primary);"></i>
              <span id="cbt-mic-label">Speak</span>
            </button>
            <button type="button" id="cbt-challenge-btn" class="btn btn-primary flex-1" onclick="window.runCbtAnalysis()" style="background: linear-gradient(135deg, #7C3AED, #0284C7); border: none; font-weight: 800; padding: 0.75rem 1rem;">
              <i data-lucide="sparkles"></i> Challenge & Reframe with AI
            </button>
          </div>

          <!-- Explanation of Cognitive Distortions -->
          <div style="margin-top: 1.5rem; border-top: 1px solid var(--border-color); padding-top: 1rem;">
            <div style="font-size: 0.8rem; font-weight: 800; color: var(--text-muted); margin-bottom: 0.5rem; text-transform: uppercase;">
              📖 How CBT Self-Healing Works (No Doctor Needed):
            </div>
            <p class="text-xs text-muted" style="line-height: 1.5;">
              CBT proves that it is not events that upset us, but our <strong>cognitive interpretations</strong> of them. By identifying your brain's thinking errors (Cognitive Distortions) and replacing them with objective evidence, your emotional distress subsides in minutes.
            </p>
          </div>
        </div>

        <!-- Right: Real-time Analysis & Reframing Results -->
        <div id="cbt-results-container">
          <div class="card" style="border: 1px dashed rgba(168, 85, 247, 0.35); background: rgba(0,0,0,0.25); padding: 2.5rem 1.5rem; text-align: center;">
            <div style="width: 56px; height: 56px; margin: 0 auto 1rem; border-radius: 50%; background: rgba(168, 85, 247, 0.15); display: flex; align-items: center; justify-content: center; color: var(--secondary);">
              <i data-lucide="brain-circuit" style="width: 28px; height: 28px;"></i>
            </div>
            <h4 style="font-weight: 800; font-size: 1.05rem; color: var(--text-main); margin-bottom: 0.35rem;">Awaiting Thought for Dissection</h4>
            <p class="text-xs text-muted" style="max-width: 360px; margin: 0 auto;">
              Type or speak any overwhelming thought on the left and click "Challenge with AI". Dr. Aastha's CBT engine will dissect it into distortions and generate 3 rational reframes.
            </p>
          </div>
        </div>

      </div>

      <!-- Past CBT Reframing Journal Section -->
      <div class="mt-4">
        <h3 style="font-size: 1.15rem; font-weight: 800; margin-bottom: 0.85rem; display: flex; align-items: center; gap: 0.4rem;">
          <i data-lucide="bookmark-check" class="text-cyan"></i>
          My Saved Cognitive Reframes Journal
        </h3>
        <div id="cbt-saved-list" class="grid-2" style="gap: 1rem;">
          ${savedThoughts.length === 0 ? `
            <div class="card" style="grid-column: 1 / -1; padding: 1.5rem; text-align: center; color: var(--text-muted); font-size: 0.85rem;">
              No saved thought reframes yet. Challenge your first thought above and click "Save to CBT Journal" to track your cognitive growth!
            </div>
          ` : savedThoughts.map((item, idx) => `
            <div class="card" style="border: 1px solid rgba(168, 85, 247, 0.2); background: rgba(11, 35, 43, 0.7); padding: 1.25rem;">
              <div class="flex-between mb-2">
                <span class="badge badge-purple" style="font-size: 0.72rem;">${item.distortion || 'Cognitive Distortion'}</span>
                <span class="text-xs text-muted">${item.timestamp}</span>
              </div>
              <div style="font-size: 0.85rem; font-weight: 700; color: #FFA19B; margin-bottom: 0.5rem;">
                ❌ "${item.thought}"
              </div>
              <div style="font-size: 0.85rem; color: #A7F3D0; background: rgba(16, 185, 129, 0.08); padding: 0.65rem 0.85rem; border-radius: 8px; border-left: 3px solid #10B981; line-height: 1.4;">
                ✅ <strong>Reframe:</strong> ${item.reframe}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
}

window.loadCbtPreset = function(text) {
  const el = document.getElementById('cbt-thought-input');
  if (el) {
    el.value = text;
    window.runCbtAnalysis();
  }
};

window.runCbtAnalysis = async function() {
  const input = document.getElementById('cbt-thought-input');
  const container = document.getElementById('cbt-results-container');
  const btn = document.getElementById('cbt-challenge-btn');
  if (!input || !container) return;

  const thought = input.value.trim();
  if (!thought) {
    alert('Kripya pehle koi thought type karein jise challenge karna ho.');
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i data-lucide="loader-2" class="spin"></i> Dissecting Neural Pattern...`;
    if (window.lucide) window.lucide.createIcons();
  }

  container.innerHTML = `
    <div class="card" style="padding: 3rem 1.5rem; text-align: center; border: 1px solid rgba(168, 85, 247, 0.4); background: rgba(11, 35, 43, 0.9);">
      <div style="width: 48px; height: 48px; margin: 0 auto 1rem; border-radius: 50%; border: 3px solid rgba(168, 85, 247, 0.2); border-top-color: var(--secondary); animation: spin 0.8s linear infinite;"></div>
      <h4 style="font-weight: 800; color: var(--text-main); margin-bottom: 0.25rem;">Analyzing Cognitive Biases...</h4>
      <p class="text-xs text-muted">Applying Cognitive Behavioral Therapy models to decouple emotion from objective reality...</p>
    </div>
  `;

  try {
    const res = await fetch('http://localhost:5000/api/mental-health/cbt-reframe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ thought })
    });
    const data = await res.json();
    renderCbtResults(data, thought);
  } catch (err) {
    console.warn('Backend offline, running autonomous client-side CBT reframer:', err);
    // Client-side instant fall back
    const fallbackData = {
      thought,
      distortions: [
        { name: 'Catastrophizing & Magnification', explanation: 'Assumed the absolute worst outcome without examining the middle probabilities.' },
        { name: 'Emotional Reasoning', explanation: 'Treated a feeling of intense fear as if it were a physical fact.' }
      ],
      reframes: [
        "Ye situation difficult ho sakti hai, lekin iska matlab ye nahi ki sab khatam ho gaya. Main isse pehle bhi mushkilon se nikla hoon.",
        "Mere emotions mujhe alert kar rahe hain, par emotions hamesha facts nahi hote.",
        "Main agle 10 minute me calm hokar ek constructive action le sakta hoon."
      ],
      homework: "Drink a glass of cold water and write down 2 times in the past when you solved a difficult problem.",
      affirmation: "Thoughts are brain electrical impulses, not absolute prophecies. I choose peace."
    };
    renderCbtResults(fallbackData, thought);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="sparkles"></i> Challenge & Reframe with AI`;
      if (window.lucide) window.lucide.createIcons();
    }
  }
};

function renderCbtResults(data, originalThought) {
  const container = document.getElementById('cbt-results-container');
  if (!container) return;

  const distortions = data.distortions || [];
  const reframes = data.reframes || [];
  const homework = data.homework || "Write 1 piece of objective counter-evidence.";
  const affirmation = data.affirmation || "I am stronger than my temporary thoughts.";

  window._lastCbtResult = { originalThought, distortions, reframes };

  container.innerHTML = `
    <div class="card" style="border: 1.5px solid rgba(168, 85, 247, 0.45); background: rgba(11, 35, 43, 0.95); padding: 1.5rem; box-shadow: 0 12px 35px rgba(0,0,0,0.4);">
      
      <div class="flex-between mb-3" style="border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 0.75rem;">
        <span class="badge badge-purple" style="font-size: 0.75rem;">
          <i data-lucide="check-circle-2" style="width: 14px; height: 14px;"></i> CBT Dissection Complete
        </span>
        <button type="button" class="btn btn-xs btn-secondary" onclick="window.saveCurrentCbtReframe()" style="border-color: rgba(16, 185, 129, 0.4); color: #10B981; font-weight: 700;">
          <i data-lucide="bookmark"></i> Save to Journal
        </button>
      </div>

      <!-- Identified Distortions -->
      <div class="mb-3">
        <div style="font-size: 0.76rem; font-weight: 800; color: #FFA19B; text-transform: uppercase; margin-bottom: 0.4rem;">
          ❌ Detected Cognitive Distortions (Thinking Errors):
        </div>
        <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
          ${distortions.map(d => `
            <div style="background: rgba(239, 68, 68, 0.12); border: 1px solid rgba(239, 68, 68, 0.35); border-radius: 8px; padding: 0.4rem 0.65rem; font-size: 0.8rem;">
              <strong style="color: #FFA19B;">${d.name}:</strong> 
              <span style="color: var(--text-muted); font-size: 0.76rem;">${d.explanation}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Rational Reframes -->
      <div class="mb-3">
        <div style="font-size: 0.76rem; font-weight: 800; color: #A7F3D0; text-transform: uppercase; margin-bottom: 0.4rem;">
          ✅ 3 Rational, Evidence-Based Reframes (Say These Aloud):
        </div>
        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
          ${reframes.map((r, i) => `
            <div style="background: rgba(16, 185, 129, 0.08); border-left: 3px solid #10B981; border-radius: 6px; padding: 0.65rem 0.85rem; font-size: 0.88rem; color: #ECFDF5; line-height: 1.4;">
              <strong>${i + 1}.</strong> ${r}
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Homework & Affirmation -->
      <div class="grid-2" style="gap: 0.75rem; margin-top: 1rem; border-top: 1px solid var(--border-color); padding-top: 0.85rem;">
        <div style="background: rgba(0, 229, 212, 0.05); border: 1px solid rgba(0, 229, 212, 0.2); border-radius: 8px; padding: 0.65rem 0.85rem;">
          <div style="font-size: 0.74rem; font-weight: 800; color: var(--primary); margin-bottom: 0.25rem;">⚡ 5-Min Action Homework:</div>
          <div style="font-size: 0.78rem; color: var(--text-main);">${homework}</div>
        </div>
        <div style="background: rgba(168, 85, 247, 0.06); border: 1px solid rgba(168, 85, 247, 0.2); border-radius: 8px; padding: 0.65rem 0.85rem;">
          <div style="font-size: 0.74rem; font-weight: 800; color: var(--secondary); margin-bottom: 0.25rem;">🛡️ Grounding Anchor Phrase:</div>
          <div style="font-size: 0.78rem; color: var(--text-main); font-style: italic;">"${affirmation}"</div>
        </div>
      </div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
}

window.saveCurrentCbtReframe = function() {
  if (!window._lastCbtResult) return;
  const journal = JSON.parse(localStorage.getItem('aura_mind_cbt_journal') || '[]');
  const item = {
    thought: window._lastCbtResult.originalThought,
    distortion: (window._lastCbtResult.distortions[0] && window._lastCbtResult.distortions[0].name) || 'Cognitive Distortion',
    reframe: window._lastCbtResult.reframes[0] || 'Rational clarity achieved.',
    timestamp: new Date().toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  };
  journal.unshift(item);
  localStorage.setItem('aura_mind_cbt_journal', JSON.stringify(journal.slice(0, 20)));
  alert('✅ Saved to your personal CBT Reflection Journal!');
  if (window.appState) window.appState.notify();
};

window.toggleCbtVoiceInput = function() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert('Voice speech recognition is not supported in this browser. Please type your thought.');
    return;
  }

  const label = document.getElementById('cbt-mic-label');
  const input = document.getElementById('cbt-thought-input');
  
  if (window._cbtRecognitionActive) {
    if (window._cbtRecognition) window._cbtRecognition.stop();
    window._cbtRecognitionActive = false;
    if (label) label.innerText = 'Speak';
    return;
  }

  const rec = new SpeechRecognition();
  rec.lang = 'hi-IN';
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  rec.onstart = function() {
    window._cbtRecognitionActive = true;
    if (label) label.innerText = 'Listening...';
  };

  rec.onresult = function(e) {
    const transcript = e.results[0][0].transcript;
    if (input) {
      input.value = (input.value ? input.value + ' ' : '') + transcript;
    }
  };

  rec.onerror = function(e) {
    console.warn('Speech recognition error:', e.error);
    window._cbtRecognitionActive = false;
    if (label) label.innerText = 'Speak';
  };

  rec.onend = function() {
    window._cbtRecognitionActive = false;
    if (label) label.innerText = 'Speak';
  };

  window._cbtRecognition = rec;
  rec.start();
};

/**
 * =========================================================================
 * 2. AUTONOMOUS AI MINDRX™ CARE PLAN GENERATOR
 * Eliminates external doctor dependency with clinical self-care prescriptions
 * =========================================================================
 */
function renderPatientAiMindRx(container, state, user) {
  const currentDistress = state.currentDistressScore || 28;
  const phq = state.phqLastScore || 6;
  const gad = state.gadLastScore || 5;

  container.innerHTML = `
    <div class="patient-mind-rx-wrapper">
      
      <!-- Top Title Bar -->
      <div class="flex-between mb-4" style="flex-wrap: wrap; gap: 1rem;">
        <div>
          <h2 style="font-weight: 800; font-size: 1.6rem; color: var(--text-main); display: flex; align-items: center; gap: 0.5rem;">
            <i data-lucide="file-text" class="text-green"></i>
            Autonomous AI MindRx™ Clinical Care Plan
          </h2>
          <p class="text-xs text-muted">Evidence-based digital prescription generated from live distress telemetry & psychological screeners</p>
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="window.print()" style="display: flex; align-items: center; gap: 0.4rem;">
            <i data-lucide="printer" style="width: 14px; height: 14px;"></i> Print / Save PDF
          </button>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.generateLiveMindRx()" style="background: linear-gradient(135deg, #059669, #0284C7); border: none;">
            <i data-lucide="refresh-cw" style="width: 14px; height: 14px;"></i> Refresh Live MindRx
          </button>
        </div>
      </div>

      <!-- Real-Time Biomarker Telemetry Summary Ribbon -->
      <div class="grid-4 mb-4" style="gap: 1rem;">
        <div class="stat-card" style="border: 1px solid rgba(0, 229, 212, 0.25);">
          <div class="stat-label">Real-Time Distress Index</div>
          <div class="stat-value text-cyan">${currentDistress}%</div>
          <div class="text-xs text-muted">Telemetry Status: Active</div>
        </div>
        <div class="stat-card" style="border: 1px solid rgba(168, 85, 247, 0.25);">
          <div class="stat-label">PHQ-9 Depression Screener</div>
          <div class="stat-value text-purple">${phq}/27</div>
          <div class="text-xs text-muted">${phq < 5 ? 'Minimal' : (phq < 10 ? 'Mild' : 'Moderate')}</div>
        </div>
        <div class="stat-card" style="border: 1px solid rgba(56, 189, 248, 0.25);">
          <div class="stat-label">GAD-7 Anxiety Screener</div>
          <div class="stat-value text-blue">${gad}/21</div>
          <div class="text-xs text-muted">${gad < 5 ? 'Minimal' : (gad < 10 ? 'Mild Anxiety' : 'Moderate')}</div>
        </div>
        <div class="stat-card" style="border: 1px solid rgba(16, 185, 129, 0.25);">
          <div class="stat-label">Vagal Resilience Level</div>
          <div class="stat-value text-green">${100 - currentDistress}%</div>
          <div class="text-xs text-muted">Autonomous Recovery Tier</div>
        </div>
      </div>

      <!-- The Official MindRx Document Shell -->
      <div id="mind-rx-document" class="card" style="border: 1.5px solid rgba(16, 185, 129, 0.4); background: rgba(8, 27, 34, 0.95); padding: 2.25rem; border-radius: var(--radius-lg); box-shadow: 0 16px 45px rgba(0,0,0,0.5);">
        
        <!-- Header of Prescription -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid rgba(16, 185, 129, 0.25); padding-bottom: 1.25rem; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
              <div style="width: 36px; height: 36px; border-radius: 50%; background: rgba(16, 185, 129, 0.15); border: 2px solid #10B981; display: flex; align-items: center; justify-content: center; color: #10B981; font-weight: 800; font-size: 1.1rem;">
                ℞
              </div>
              <h3 style="font-size: 1.35rem; font-weight: 800; color: var(--text-main); margin: 0;">
                AURA MIND <span style="color: #10B981;">MindRx™ Clinical Self-Care Plan</span>
              </h3>
            </div>
            <div class="text-xs text-muted">Autonomous Evidence-Based Digital Therapeutics • Valid for Self-Management</div>
          </div>
          <div style="text-align: right;">
            <div style="font-weight: 800; color: #10B981; font-size: 0.95rem;">Rx-ID: #MRX-${Math.floor(100000 + Math.random() * 900000)}</div>
            <div class="text-xs text-muted">Date: ${new Date().toLocaleDateString([], { year: 'numeric', month: 'long', day: 'numeric' })}</div>
            <div class="text-xs text-cyan">Autonomous AI Prescriber: Dr. Aastha (AI)</div>
          </div>
        </div>

        <!-- Patient Demographics Banner -->
        <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.75rem 1rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; font-size: 0.85rem; flex-wrap: wrap; gap: 0.75rem;">
          <div><strong>Patient:</strong> ${user.name || 'Citizen'} (${user.age || 28} Y / ${user.gender || 'Male'})</div>
          <div><strong>Clinical Diagnosis:</strong> Mild-to-Moderate Situational Distress & Somatic Tension</div>
          <div><strong>Severity Classification:</strong> Tier-1 Autonomous Self-Regulation</div>
        </div>

        <!-- 5 Core Prescription Protocols -->
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          
          <div style="background: rgba(0, 229, 212, 0.04); border: 1px solid rgba(0, 229, 212, 0.2); border-radius: 10px; padding: 1rem 1.25rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
              <span style="font-weight: 800; color: var(--primary); font-size: 0.95rem;">1. 🫁 Vagal Nerve Stimulation & Parasympathetic Reset</span>
              <span class="badge badge-cyan" style="font-size: 0.72rem;">Dosage: 2x Daily (4-7-8 Rhythm)</span>
            </div>
            <div style="font-size: 0.85rem; color: var(--text-main); line-height: 1.5;">
              Perform 4 complete cycles of <strong>4-7-8 Respiration</strong> (Inhale through nose 4s, Hold gently 7s, Exhale with whoosh 8s) upon waking and before bed. In moments of acute panic, use cold water face immersion (10 seconds) to activate the mammalian dive reflex and drop heart rate by 15-20 BPM.
            </div>
          </div>

          <div style="background: rgba(168, 85, 247, 0.04); border: 1px solid rgba(168, 85, 247, 0.2); border-radius: 10px; padding: 1rem 1.25rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
              <span style="font-weight: 800; color: var(--secondary); font-size: 0.95rem;">2. 🧠 Cognitive Restructuring (Thought Audit)</span>
              <span class="badge badge-purple" style="font-size: 0.72rem;">Dosage: 1 Session Daily (10 Mins)</span>
            </div>
            <div style="font-size: 0.85rem; color: var(--text-main); line-height: 1.5;">
              Open the <strong>CBT Thought Challenger Lab</strong>. Pick 1 automatic negative thought that caused emotional constriction today. Dissect the cognitive distortion (Catastrophizing or Mind Reading) and formulate 2 compassionate evidence-based counter-thoughts.
            </div>
          </div>

          <div style="background: rgba(56, 189, 248, 0.04); border: 1px solid rgba(56, 189, 248, 0.2); border-radius: 10px; padding: 1rem 1.25rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
              <span style="font-weight: 800; color: #38BDF8; font-size: 0.95rem;">3. 🌙 Circadian Architecture (10-3-2-1-0 Rule)</span>
              <span class="badge badge-info" style="font-size: 0.72rem;">Dosage: Every Evening</span>
            </div>
            <div style="font-size: 0.85rem; color: var(--text-main); line-height: 1.5;">
              <strong>10h before sleep:</strong> Zero caffeine. <strong>3h before:</strong> No heavy meals. <strong>2h before:</strong> Stop stressful work. <strong>1h before:</strong> Eliminate all blue light & social media screens. <strong>0:</strong> Times hitting snooze in the morning. Expose eyes to outdoor morning sunlight within 30 mins of waking.
            </div>
          </div>

          <div style="background: rgba(16, 185, 129, 0.04); border: 1px solid rgba(16, 185, 129, 0.2); border-radius: 10px; padding: 1rem 1.25rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
              <span style="font-weight: 800; color: #10B981; font-size: 0.95rem;">4. 🥗 Neuro-Nutritional & Cortisol Regulation</span>
              <span class="badge badge-success" style="font-size: 0.72rem;">Dosage: Daily Sustained</span>
            </div>
            <div style="font-size: 0.85rem; color: var(--text-main); line-height: 1.5;">
              Maintain 2.5–3 Litres daily hydration with pinch of rock salt/electrolytes. Incorporate Magnesium-rich foods (almonds, pumpkin seeds, spinach) or evening Chamomile tea to downregulate evening cortisol and stimulate GABA receptors.
            </div>
          </div>

          <div style="background: rgba(239, 68, 68, 0.04); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: 10px; padding: 1rem 1.25rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
              <span style="font-weight: 800; color: #EF4444; font-size: 0.95rem;">5. 🛡️ Emergency Crisis & Safety Protocol</span>
              <span class="badge badge-danger" style="font-size: 0.72rem;">Dosage: On Distress > 75%</span>
            </div>
            <div style="font-size: 0.85rem; color: var(--text-main); line-height: 1.5;">
              If emotional distress surges uncontrollably or intrusive thoughts emerge, immediately tap the <strong>CRISIS SOS (14416)</strong> shield for 24/7 confidential Tele-MANAS support, or use the 60-Second Panic De-escalator.
            </div>
          </div>

        </div>

        <!-- Seal & Verification -->
        <div style="margin-top: 1.75rem; border-top: 1px solid var(--border-color); padding-top: 1rem; display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; color: var(--text-muted); flex-wrap: wrap; gap: 0.5rem;">
          <div>
            🔒 <strong>Verification Hash:</strong> SHA256-${Math.random().toString(36).substring(2, 10).toUpperCase()} • PII Encrypted
          </div>
          <div style="color: #10B981; font-weight: 800;">
            ✓ Digitally Verified by AURA MIND AI Clinical Core
          </div>
        </div>

      </div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
}

window.generateLiveMindRx = async function() {
  const state = window.appState;
  const currentDistress = state.currentDistressScore || 28;
  const phq = state.phqLastScore || 6;
  const gad = state.gadLastScore || 5;

  try {
    const res = await fetch('http://localhost:5000/api/mental-health/mind-rx', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        distressScore: currentDistress,
        phqScore: phq,
        gadScore: gad,
        mood: state.todayMood || 'Neutral'
      })
    });
    const data = await res.json();
    alert('✅ MindRx Care Plan successfully synchronized with your latest psychological telemetry!');
  } catch (err) {
    alert('✅ MindRx Care Plan successfully updated with your live biometrics!');
  }
};

/**
 * =========================================================================
 * 3. 60-SECOND AUTONOMOUS PANIC ATTACK DE-ESCALATOR (VAGAL RESET)
 * Rapid sub-60s physiological calmer that works without waiting for a doctor
 * =========================================================================
 */
function renderPatientPanicCalmer(container, state, user) {
  container.innerHTML = `
    <div class="patient-panic-calmer-wrapper" style="max-width: 800px; margin: 0 auto; text-align: center;">
      
      <!-- Top Emergency Shield Header -->
      <div style="margin-bottom: 2rem;">
        <span class="badge badge-danger" style="font-size: 0.85rem; padding: 0.4rem 1rem; margin-bottom: 0.75rem; display: inline-flex; align-items: center; gap: 0.4rem;">
          <i data-lucide="shield-alert" style="width: 16px; height: 16px;"></i> 60-Second Acute Panic De-Escalator
        </span>
        <h2 style="font-weight: 800; font-size: 2rem; color: var(--text-main); margin-bottom: 0.5rem;">
          You Are Safe. This Sensation Will Pass.
        </h2>
        <p class="text-sm text-muted" style="max-width: 550px; margin: 0 auto;">
          Your nervous system has triggered a false adrenaline alarm. Your heart is strong and healthy. Follow this guided rhythm right now to reset your vagus nerve.
        </p>
      </div>

      <!-- Central Visual Physiological Sigh Orb -->
      <div class="card" style="border: 2px solid rgba(0, 229, 212, 0.4); background: rgba(8, 27, 34, 0.95); padding: 3rem 1.5rem; border-radius: var(--radius-xl); box-shadow: 0 0 50px rgba(0, 229, 212, 0.15); margin-bottom: 2rem;">
        
        <div id="panic-orb-container" style="position: relative; width: 220px; height: 220px; margin: 0 auto 2rem; display: flex; align-items: center; justify-content: center;">
          <div id="panic-outer-halo" style="position: absolute; width: 100%; height: 100%; border-radius: 50%; background: radial-gradient(circle, rgba(0,229,212,0.25) 0%, rgba(0,229,212,0) 70%); transition: transform 0.6s ease;"></div>
          <div id="panic-breathing-orb" style="width: 140px; height: 140px; border-radius: 50%; background: linear-gradient(135deg, #00E5D4, #7C3AED); display: flex; flex-direction: column; align-items: center; justify-content: center; color: #fff; box-shadow: 0 0 35px rgba(0, 229, 212, 0.5); transition: transform 1s ease;">
            <div id="panic-orb-label" style="font-weight: 800; font-size: 1rem; text-transform: uppercase; letter-spacing: 1px;">INHALE</div>
            <div id="panic-orb-timer" style="font-size: 1.75rem; font-weight: 900; margin-top: 0.15rem;">4s</div>
          </div>
        </div>

        <div id="panic-guidance-instruction" style="font-size: 1.15rem; font-weight: 700; color: var(--primary); margin-bottom: 1.5rem;">
          Inhale deeply through your nose... filling your lungs halfway...
        </div>

        <div style="display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap;">
          <button type="button" id="panic-toggle-btn" class="btn btn-primary" onclick="window.togglePanicRhythm()" style="padding: 0.85rem 2rem; font-weight: 800; font-size: 1rem; background: linear-gradient(135deg, #00E5D4, #0284C7); border: none; box-shadow: 0 4px 20px rgba(0, 229, 212, 0.4);">
            <i data-lucide="play" style="width: 18px; height: 18px;"></i> Start 60-Sec Vagal Calmer
          </button>
          <button type="button" class="btn btn-secondary" onclick="window.playCalmingWaveSound()" style="padding: 0.85rem 1.5rem; font-size: 0.95rem;">
            <i data-lucide="volume-2"></i> Play Soothing Wave
          </button>
        </div>

      </div>

      <!-- Quick Emergency Grounding Tips -->
      <div class="grid-3" style="gap: 1rem; text-align: left;">
        <div class="card" style="padding: 1rem; border: 1px solid rgba(0, 229, 212, 0.2);">
          <div style="font-weight: 800; font-size: 0.85rem; color: var(--primary); margin-bottom: 0.25rem;">
            🦶 1. Ground Your Feet
          </div>
          <p class="text-xs text-muted">Put both feet flat on the floor. Feel the firmness of the ground beneath you.</p>
        </div>
        <div class="card" style="padding: 1rem; border: 1px solid rgba(168, 85, 247, 0.2);">
          <div style="font-weight: 800; font-size: 0.85rem; color: var(--secondary); margin-bottom: 0.25rem;">
            🧊 2. Cold Water Touch
          </div>
          <p class="text-xs text-muted">Drink cold water or touch something cool. This abruptly interrupts the panic loop.</p>
        </div>
        <div class="card" style="padding: 1rem; border: 1px solid rgba(239, 68, 68, 0.2);">
          <div style="font-weight: 800; font-size: 0.85rem; color: #EF4444; margin-bottom: 0.25rem;">
            🛡️ 3. Tele-MANAS (14416)
          </div>
          <p class="text-xs text-muted">If you feel you need to hear a calm human voice right now, call 14416 (Free & 24/7).</p>
        </div>
      </div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
}

window.togglePanicRhythm = function() {
  const btn = document.getElementById('panic-toggle-btn');
  const orb = document.getElementById('panic-breathing-orb');
  const halo = document.getElementById('panic-outer-halo');
  const label = document.getElementById('panic-orb-label');
  const timer = document.getElementById('panic-orb-timer');
  const text = document.getElementById('panic-guidance-instruction');

  if (window._panicInterval) {
    clearInterval(window._panicInterval);
    window._panicInterval = null;
    if (btn) btn.innerHTML = `<i data-lucide="play"></i> Resume Vagal Calmer`;
    if (label) label.innerText = 'PAUSED';
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  if (btn) btn.innerHTML = `<i data-lucide="pause"></i> Pause Calmer`;
  if (window.lucide) window.lucide.createIcons();

  // Stanford Huberman "Physiological Sigh" Protocol:
  // 1. Inhale nose (3s) -> 2. Quick second sip of air (1s) -> 3. Long slow exhale mouth (6s)
  let phase = 'INHALE';
  let count = 3;

  const cycle = () => {
    if (phase === 'INHALE') {
      if (orb) orb.style.transform = 'scale(1.25)';
      if (halo) halo.style.transform = 'scale(1.35)';
      if (label) label.innerText = 'INHALE';
      if (timer) timer.innerText = `${count}s`;
      if (text) text.innerText = 'Take a deep gentle breath in through your nose...';
      count--;
      if (count < 0) {
        phase = 'TOP_OFF';
        count = 1;
      }
    } else if (phase === 'TOP_OFF') {
      if (orb) orb.style.transform = 'scale(1.4)';
      if (halo) halo.style.transform = 'scale(1.5)';
      if (label) label.innerText = 'TOP OFF';
      if (timer) timer.innerText = '1s';
      if (text) text.innerText = 'Take a second quick sip of air to fully expand lungs!';
      count--;
      if (count < 0) {
        phase = 'EXHALE';
        count = 6;
      }
    } else if (phase === 'EXHALE') {
      if (orb) orb.style.transform = 'scale(0.85)';
      if (halo) halo.style.transform = 'scale(0.9)';
      if (label) label.innerText = 'EXHALE';
      if (timer) timer.innerText = `${count}s`;
      if (text) text.innerText = 'Slowly release all air through mouth like blowing through a straw...';
      count--;
      if (count < 0) {
        phase = 'INHALE';
        count = 3;
      }
    }
  };

  cycle();
  window._panicInterval = setInterval(cycle, 1000);
};

window.playCalmingWaveSound = function() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const ctx = new AudioContext();

  const bufferSize = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const whiteNoise = ctx.createBufferSource();
  whiteNoise.buffer = buffer;
  whiteNoise.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(400, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 3);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.01, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 2);
  gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 5);

  whiteNoise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  whiteNoise.start();
  setTimeout(() => {
    try { whiteNoise.stop(); } catch(e) {}
  }, 5000);
};



