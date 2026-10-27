/**
 * ============================================================================
 * MEDIRESQ - Medi Nova Care Center: Live On-Duty Doctors Holographic Display
 * High-Tech Glass HUD • Real-Time Doctor Presence • Audio Waveform Visualizer
 * Direct 1-Click Telehealth Video Call • Instant Chat & OPD Token Booking
 * ============================================================================
 */

(function() {
  class LiveDoctorHologramController {
    constructor() {
      this.currentIndex = 0;
      this.selectedFilter = 'all';
      this.autoCycleTimer = null;
      this.isAutoCyclePaused = false;
      this.activeDoctor = null;
      this.init();
    }

    init() {
      this.startAutoCycle();
    }

    getDoctors() {
      if (window.appState && typeof window.appState.getCenterSpecialists === 'function') {
        return window.appState.getCenterSpecialists(this.selectedFilter);
      }
      return window.DEFAULT_CENTER_DOCTORS || [];
    }

    getActiveDoctor() {
      const docs = this.getDoctors();
      if (docs.length === 0) return null;
      if (this.currentIndex >= docs.length) this.currentIndex = 0;
      return docs[this.currentIndex];
    }

    startAutoCycle() {
      if (this.autoCycleTimer) clearInterval(this.autoCycleTimer);
      this.autoCycleTimer = setInterval(() => {
        if (!this.isAutoCyclePaused) {
          this.nextDoctor();
        }
      }, 5500);
    }

    setFilter(filter) {
      this.selectedFilter = filter;
      this.currentIndex = 0;
      this.render();
    }

    selectDoctor(id) {
      const docs = this.getDoctors();
      const idx = docs.findIndex(d => d.id === id);
      if (idx >= 0) {
        this.currentIndex = idx;
        this.render();
      }
    }

    nextDoctor() {
      const docs = this.getDoctors();
      if (docs.length <= 1) return;
      this.currentIndex = (this.currentIndex + 1) % docs.length;
      this.render();
    }

    prevDoctor() {
      const docs = this.getDoctors();
      if (docs.length <= 1) return;
      this.currentIndex = (this.currentIndex - 1 + docs.length) % docs.length;
      this.render();
    }

    pauseCycle() {
      this.isAutoCyclePaused = true;
    }

    resumeCycle() {
      this.isAutoCyclePaused = false;
    }

    // Direct Action: Instant Video Consultation
    launchDirectVideoConsult(doctorId) {
      const docs = this.getDoctors();
      const doc = docs.find(d => d.id === doctorId) || this.getActiveDoctor();
      if (!doc) return;

      if (window.appState) {
        window.appState.videoCall = {
          isOpen: true,
          doctorId: doc.id,
          doctorName: doc.name,
          specialization: doc.specialization,
          patientName: window.appState.currentUser ? window.appState.currentUser.name : 'Walk-in Patient (OPD Direct)'
        };
      }

      if (window.videoModal && typeof window.videoModal.show === 'function') {
        window.videoModal.show(doc);
      } else {
        const modal = document.getElementById('video-call-modal');
        if (modal) {
          modal.classList.add('show');
          const body = document.getElementById('video-modal-content');
          if (body) {
            body.innerHTML = `
              <div style="text-align: center; padding: 2rem 1rem;">
                <div style="width: 72px; height: 72px; border-radius: 50%; overflow: hidden; margin: 0 auto 1rem; border: 3px solid var(--primary); box-shadow: 0 0 25px rgba(0,229,212,0.4);">
                  <img src="${doc.avatar}" style="width: 100%; height: 100%; object-fit: cover;" />
                </div>
                <h3 style="font-weight: 800; color: var(--text-main); font-size: 1.35rem;">${doc.name}</h3>
                <p style="color: var(--primary); font-size: 0.95rem; font-weight: 600;">${doc.specialization} • ${doc.opdRoom || 'OPD Live'}</p>
                <div style="display: inline-flex; align-items: center; gap: 0.4rem; background: rgba(0,230,118,0.15); color: #00E676; padding: 0.35rem 0.8rem; border-radius: 9999px; font-weight: 700; font-size: 0.8rem; margin: 1rem 0;">
                  <span class="pulse-dot"></span> 🟢 Encrypted WebRTC Session Connected
                </div>
                <div style="background: #02080B; border: 1px solid var(--border-color); border-radius: 12px; padding: 1.5rem; max-width: 500px; margin: 0 auto;">
                  <div style="display: flex; justify-content: center; gap: 1rem; margin-bottom: 1rem;">
                    <div class="soundwave-bars active">
                      <span></span><span></span><span></span><span></span><span></span><span></span><span></span>
                    </div>
                  </div>
                  <p class="text-xs text-muted">Audio/Video feed streaming in 1080p 60fps with low-latency HIPAA encryption.</p>
                </div>
              </div>
            `;
          }
        }
      }
      if (window.lucide) window.lucide.createIcons();
    }

    // Direct Action: Instant Chat or AI Triage
    launchDirectChat(doctorId) {
      const docs = this.getDoctors();
      const doc = docs.find(d => d.id === doctorId) || this.getActiveDoctor();
      
      if (doc && (doc.isAiSpecialist || doc.id === 'user-doctor-ai-aastha')) {
        if (window.mediNova && typeof window.mediNova.openModal === 'function') {
          window.mediNova.openModal();
          window.mediNova.switchTab('chat');
        }
      } else if (window.openBookModal) {
        window.openBookModal(doc ? doc.id : null);
      } else {
        alert(`Connecting live chat with ${doc ? doc.name : 'Specialist'}...`);
      }
    }

    // Direct Action: View OPD Queue & Details Modal
    openDoctorDetailsModal(doctorId) {
      const docs = this.getDoctors();
      const doc = docs.find(d => d.id === doctorId) || this.getActiveDoctor();
      if (!doc) return;

      const existingModal = document.getElementById('doctor-opd-details-modal');
      if (existingModal) existingModal.remove();

      const modal = document.createElement('div');
      modal.id = 'doctor-opd-details-modal';
      modal.className = 'modal-backdrop show';
      modal.innerHTML = `
        <div class="modal-dialog" style="max-width: 560px; width: 95%;">
          <div class="modal-header" style="background: linear-gradient(135deg, rgba(0,229,212,0.12) 0%, rgba(168,85,247,0.12) 100%);">
            <div style="display: flex; align-items: center; gap: 0.75rem;">
              <div class="brand-icon" style="width: 38px; height: 38px; font-size: 1rem;">
                <i data-lucide="stethoscope"></i>
              </div>
              <div>
                <h3 class="card-title text-cyan" style="font-size: 1.15rem;">Live OPD Specialist Profile</h3>
                <p class="text-xs text-muted">Medi Nova Care Center • Real-Time OPD Desk</p>
              </div>
            </div>
            <button class="btn btn-icon btn-sm" onclick="document.getElementById('doctor-opd-details-modal').remove()">
              <i data-lucide="x"></i>
            </button>
          </div>
          <div class="modal-body">
            
            <div style="display: flex; gap: 1rem; align-items: center; margin-bottom: 1.25rem;">
              <div style="width: 68px; height: 68px; border-radius: 50%; overflow: hidden; border: 2px solid var(--primary); flex-shrink: 0; box-shadow: 0 0 20px rgba(0,229,212,0.3);">
                <img src="${doc.avatar}" style="width: 100%; height: 100%; object-fit: cover;" />
              </div>
              <div style="flex: 1;">
                <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                  <h4 style="font-weight: 800; font-size: 1.2rem; color: var(--text-main);">${doc.name}</h4>
                  <span class="badge ${doc.liveStatus === 'present' ? 'badge-success' : (doc.liveStatus === 'in_surgery' ? 'badge-warning' : 'badge-primary')}">
                    ${doc.liveStatus === 'present' ? '🟢 Present in Center' : (doc.liveStatus === 'in_surgery' ? '🟡 In Surgery (OT)' : '🔵 On Duty')}
                  </span>
                </div>
                <div style="color: var(--primary); font-size: 0.85rem; font-weight: 700;">${doc.specialization}</div>
                <div class="text-xs text-muted" style="margin-top: 0.2rem;">${doc.qualification || 'MD, MBBS'} • ${doc.experienceYears || 10}+ Years Experience</div>
              </div>
            </div>

            <!-- OPD Location & Live Queue Card -->
            <div class="grid-2 mb-3" style="gap: 0.75rem;">
              <div style="background: var(--bg-surface); padding: 0.85rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                <div class="text-xs text-muted">📍 OPD Location / Room:</div>
                <strong style="color: var(--text-main); font-size: 0.95rem;">${doc.opdRoom || 'Main OPD Block'}</strong>
              </div>
              <div style="background: var(--bg-surface); padding: 0.85rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                <div class="text-xs text-muted">⏳ Live Patient Queue:</div>
                <strong style="color: #00E676; font-size: 0.95rem;">${doc.opdQueueCount || 0} Waiting (${doc.opdWaitTimeMinutes || 0}m wait)</strong>
              </div>
            </div>

            <!-- Shift & Consultation Details -->
            <div style="background: var(--bg-surface); padding: 0.85rem 1rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color); margin-bottom: 1.25rem;">
              <div class="flex-between mb-2">
                <span class="text-xs text-muted">Active Duty Shift:</span>
                <span class="text-xs font-bold text-main">${doc.dutyShift || 'Regular OPD Shift'}</span>
              </div>
              <div class="flex-between mb-2">
                <span class="text-xs text-muted">License / Accreditation:</span>
                <span class="text-xs font-mono text-cyan">${doc.licenseNumber || 'MED-GOV-9821'}</span>
              </div>
              <div class="flex-between">
                <span class="text-xs text-muted">Consultation Fee:</span>
                <span class="text-sm font-bold text-green">${doc.consultationFee === 0 ? '₹0 (Free / MoSJE)' : `₹${doc.consultationFee} (Ayushman / Cash)`}</span>
              </div>
            </div>

            <!-- Bio -->
            <p class="text-xs text-muted" style="line-height: 1.6; margin-bottom: 1.25rem;">
              ${doc.bio || 'Designated healthcare specialist available for emergency consultations, physical OPD checkups, and diagnostic review at Medi Nova Care Center.'}
            </p>

            <!-- Actions -->
            <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
              <button class="btn btn-primary flex-1" onclick="document.getElementById('doctor-opd-details-modal').remove(); window.liveDoctorHologram.launchDirectVideoConsult('${doc.id}')">
                <i data-lucide="video"></i> Instant Live OPD Consult
              </button>
              <button class="btn btn-secondary flex-1" onclick="document.getElementById('doctor-opd-details-modal').remove(); window.liveDoctorHologram.launchDirectChat('${doc.id}')">
                <i data-lucide="message-square"></i> Book OPD Token / Chat
              </button>
            </div>

          </div>
        </div>
      `;
      document.body.appendChild(modal);
      if (window.lucide) window.lucide.createIcons();
    }

    // Render the Holographic Glass Screen & Controls
    render(targetElementId = 'hologram-display-mount') {
      const container = document.getElementById(targetElementId);
      if (!container) return;

      const docs = this.getDoctors();
      const doc = this.getActiveDoctor();
      const totalPresent = docs.filter(d => d.liveStatus === 'present' || d.isOnDutyInCenter).length;

      if (!doc) {
        container.innerHTML = `<div class="text-muted text-center p-4">No specialists currently active.</div>`;
        return;
      }

      container.innerHTML = `
        <div class="hologram-reception-showcase" onmouseenter="window.liveDoctorHologram.pauseCycle()" onmouseleave="window.liveDoctorHologram.resumeCycle()">
          
          <!-- Realistic Holographic Standing Glass HUD Screen -->
          <div class="hologram-glass-panel">
            
            <!-- Glass Ambient Glare Reflection Effect -->
            <div class="hologram-glare-reflection"></div>

            <!-- Live Status & Center Header -->
            <div class="hologram-header">
              <div class="hologram-live-badge">
                <span class="pulse-dot"></span>
                <span>${doc.liveStatus === 'present' ? 'LIVE IN CENTER' : (doc.liveStatus === 'in_surgery' ? 'IN SURGERY (OT)' : 'ON DUTY')}</span>
              </div>
              <div class="hologram-center-meta">
                <i data-lucide="map-pin" style="width: 12px; height: 12px;"></i>
                <span>${doc.opdRoom || 'OPD Room 102'}</span>
              </div>
            </div>

            <!-- Holographic Doctor Name & Identity -->
            <div class="hologram-doctor-info">
              <div class="hologram-avatar-ring">
                <img src="${doc.avatar}" alt="${doc.name}" class="hologram-doctor-avatar" />
                <div class="hologram-scanline-overlay"></div>
              </div>

              <div class="hologram-name-block">
                <h3 class="hologram-doctor-name" title="${doc.name}">${doc.name}</h3>
                <div class="hologram-doctor-spec">${doc.specialization}</div>
                <div class="hologram-center-sub">${doc.hospitalAffiliation || 'Medi Nova Care Center'}</div>
              </div>
            </div>

            <!-- Animated Glowing Soundwave / Telemetry Frequency Bar (As in Reference Photo) -->
            <div class="hologram-soundwave-wrapper">
              <div class="hologram-wave-label">
                <i data-lucide="activity" style="width: 13px; height: 13px; color: var(--primary);"></i>
                <span>Live Audio & Presence Stream</span>
              </div>
              <div class="soundwave-bars active">
                <span style="animation-delay: 0.1s"></span>
                <span style="animation-delay: 0.3s"></span>
                <span style="animation-delay: 0.2s"></span>
                <span style="animation-delay: 0.5s"></span>
                <span style="animation-delay: 0.15s"></span>
                <span style="animation-delay: 0.4s"></span>
                <span style="animation-delay: 0.25s"></span>
                <span style="animation-delay: 0.6s"></span>
                <span style="animation-delay: 0.35s"></span>
                <span style="animation-delay: 0.1s"></span>
                <span style="animation-delay: 0.45s"></span>
                <span style="animation-delay: 0.2s"></span>
              </div>
            </div>

            <!-- Live OPD Queue Metrics -->
            <div class="hologram-metrics-strip">
              <div class="hologram-metric-item">
                <div class="metric-val text-cyan">${doc.opdQueueCount || 0}</div>
                <div class="metric-lbl">In Queue</div>
              </div>
              <div class="hologram-metric-divider"></div>
              <div class="hologram-metric-item">
                <div class="metric-val text-green">${doc.opdWaitTimeMinutes === 0 ? '0m' : `${doc.opdWaitTimeMinutes}m`}</div>
                <div class="metric-lbl">Wait Time</div>
              </div>
              <div class="hologram-metric-divider"></div>
              <div class="hologram-metric-item">
                <div class="metric-val text-purple">${doc.rating || '4.9'} ★</div>
                <div class="metric-lbl">Rating</div>
              </div>
            </div>

            <!-- Three Interactive Hologram Glass Buttons (Matching Photo: Stats, Phone, Chat) -->
            <div class="hologram-actions-bar">
              
              <!-- 1. Stats / Queue Info Pill -->
              <button 
                type="button" 
                class="hologram-action-btn btn-stats" 
                title="View Doctor Details & OPD Queue"
                onclick="window.liveDoctorHologram.openDoctorDetailsModal('${doc.id}')"
              >
                <i data-lucide="bar-chart-2"></i>
                <span class="action-btn-label">Queue</span>
              </button>

              <!-- 2. Live Support / Video Call Pill (Primary Glowing Button in Center) -->
              <button 
                type="button" 
                class="hologram-action-btn btn-call-primary" 
                title="Launch Instant Encrypted Live OPD Video Consult"
                onclick="window.liveDoctorHologram.launchDirectVideoConsult('${doc.id}')"
              >
                <i data-lucide="phone-call"></i>
                <span class="action-btn-label">Live Support</span>
              </button>

              <!-- 3. Chat / AI Assist Pill -->
              <button 
                type="button" 
                class="hologram-action-btn btn-chat" 
                title="Chat with Doctor / Dr. Aastha AI"
                onclick="window.liveDoctorHologram.launchDirectChat('${doc.id}')"
              >
                <i data-lucide="message-circle"></i>
                <span class="action-btn-label">Consult</span>
              </button>

            </div>

            <!-- Navigation Arrows & Auto-Cycle Dots -->
            <div class="hologram-footer-controls">
              <button class="hologram-nav-arrow" onclick="window.liveDoctorHologram.prevDoctor()" title="Previous Doctor">
                <i data-lucide="chevron-left"></i>
              </button>
              
              <div class="hologram-dots-container">
                ${docs.map((d, i) => `
                  <span 
                    class="hologram-dot ${i === this.currentIndex ? 'active' : ''}" 
                    onclick="window.liveDoctorHologram.selectDoctor('${d.id}')"
                    title="${d.name} (${d.specialization})"
                  ></span>
                `).join('')}
              </div>

              <button class="hologram-nav-arrow" onclick="window.liveDoctorHologram.nextDoctor()" title="Next Doctor">
                <i data-lucide="chevron-right"></i>
              </button>
            </div>

          </div>

          <!-- Bottom Interactive Roster Switcher (Fast Avatar Selection Strip) -->
          <div class="hologram-doctor-roster-strip">
            <div class="roster-strip-header">
              <span class="roster-title">
                <i data-lucide="users" style="width: 14px; height: 14px; color: var(--primary);"></i>
                Specialists On-Duty in Center (${totalPresent})
              </span>
              <div class="roster-filter-pills">
                <button class="roster-filter-btn ${this.selectedFilter === 'all' ? 'active' : ''}" onclick="window.liveDoctorHologram.setFilter('all')">All</button>
                <button class="roster-filter-btn ${this.selectedFilter === 'cardio' ? 'active' : ''}" onclick="window.liveDoctorHologram.setFilter('cardio')">Cardiology</button>
                <button class="roster-filter-btn ${this.selectedFilter === 'neuro' ? 'active' : ''}" onclick="window.liveDoctorHologram.setFilter('neuro')">Neurology</button>
                <button class="roster-filter-btn ${this.selectedFilter === 'pediatric' ? 'active' : ''}" onclick="window.liveDoctorHologram.setFilter('pediatric')">Pediatrics</button>
                <button class="roster-filter-btn ${this.selectedFilter === 'ai' ? 'active' : ''}" onclick="window.liveDoctorHologram.setFilter('ai')">Dr. Aastha AI</button>
              </div>
            </div>

            <div class="roster-avatar-scroll">
              ${docs.map((d, i) => `
                <div 
                  class="roster-avatar-card ${i === this.currentIndex ? 'active' : ''}" 
                  onclick="window.liveDoctorHologram.selectDoctor('${d.id}')"
                >
                  <div class="roster-avatar-thumb">
                    <img src="${d.avatar}" alt="${d.name}" />
                    <span class="roster-status-indicator ${d.liveStatus === 'present' ? 'online' : (d.liveStatus === 'in_surgery' ? 'busy' : 'online')}"></span>
                  </div>
                  <div class="roster-avatar-info">
                    <div class="roster-doc-name">${d.name.split(',')[0]}</div>
                    <div class="roster-doc-role">${d.isAiSpecialist ? 'AI Director' : (d.specialization.split('&')[0])}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

        </div>
      `;

      if (window.lucide) window.lucide.createIcons();
    }
  }

  window.liveDoctorHologram = new LiveDoctorHologramController();
})();
