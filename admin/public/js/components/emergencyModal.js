// Paramedic Incoming Emergency Dispatch Modal & Siren Audio (Pure Vanilla JavaScript)

window.emergencyModal = {
  activeEmergencyId: null,

  open(emergency) {
    const demoEmergency = emergency || (window.appState && window.appState.emergencies && window.appState.emergencies[0]) || {
      id: 'sos-live-demo',
      patientName: 'Alex Johnson',
      patientBloodGroup: 'O+',
      patientPhone: '+91 98765 43210',
      severity: 'Critical (Red)',
      etaMinutes: 4,
      pickupAddress: '742 Evergreen Terrace, Sector 4, Metro',
      destinationHospitalName: 'Apex Multi-Speciality Trauma Center',
      emergencyDescription: 'Sudden onset severe crushing chest pain, diaphoresis.'
    };
    this.show(demoEmergency);
  },

  show(emergency) {
    const modal = document.getElementById('emergency-dispatch-modal');
    const content = document.getElementById('emergency-modal-content');
    if (!modal || !content) return;

    this.activeEmergencyId = emergency ? emergency.id : 'sos-live-demo';

    content.innerHTML = `
      <div style="text-align: center; margin-bottom: 1.5rem;">
        <div style="width: 70px; height: 70px; border-radius: 50%; background: rgba(255, 59, 48, 0.2); border: 2px solid var(--emergency); display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; animation: pulse-glow 1s infinite;">
          <i data-lucide="siren" class="text-red" style="width: 36px; height: 36px;"></i>
        </div>
        <div style="font-size: 1.25rem; font-weight: 800; color: var(--emergency); letter-spacing: 0.5px;">
          ${(emergency && emergency.severity) || 'CRITICAL (RED)'} PRIORITY DISPATCH
        </div>
        <div style="font-size: 0.85rem; color: var(--text-muted);">
          Incident Code: <span style="color: var(--primary); font-family: monospace;">#${(emergency && emergency.id) || 'SOS-9921'}</span>
        </div>
      </div>

      <div class="card" style="background: rgba(10,31,37,0.9); margin-bottom: 1rem; border-color: rgba(255,59,48,0.3);">
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.75rem; font-size: 0.85rem;">
          <div>
            <span class="text-muted">Patient Name:</span>
            <div style="font-weight: 700; color: var(--text-main);">${(emergency && emergency.patientName) || 'Alex Johnson'}</div>
          </div>
          <div>
            <span class="text-muted">Blood Group:</span>
            <div style="font-weight: 700; color: var(--emergency);">${(emergency && emergency.patientBloodGroup) || 'O+'}</div>
          </div>
          <div>
            <span class="text-muted">Patient Phone:</span>
            <div style="font-weight: 600; color: var(--primary);">${(emergency && emergency.patientPhone) || '+91 98765 43210'}</div>
          </div>
          <div>
            <span class="text-muted">ETA Required:</span>
            <div style="font-weight: 700; color: var(--warning);">${(emergency && emergency.etaMinutes) || 4} Minutes</div>
          </div>
        </div>

        <div style="margin-top: 1rem; padding-top: 0.75rem; border-top: 1px solid rgba(0,212,199,0.1);">
          <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Pickup Location:</div>
          <div style="font-size: 0.875rem; font-weight: 600; color: var(--text-main); margin-bottom: 0.5rem;">
            📍 ${(emergency && emergency.pickupAddress) || '742 Evergreen Terrace, Sector 4, Metro'}
          </div>
          <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Destination Trauma Hospital:</div>
          <div style="font-size: 0.875rem; font-weight: 600; color: var(--primary);">
            🏥 ${(emergency && (emergency.destinationHospitalName || emergency.assignedHospitalName)) || 'Apex Multi-Speciality Trauma Center'}
          </div>
        </div>

        ${(emergency && (emergency.emergencyDescription || emergency.symptoms)) ? `
          <div style="margin-top: 0.75rem; background: rgba(255,59,48,0.1); padding: 0.5rem 0.75rem; border-radius: var(--radius-sm); border: 1px solid rgba(255,59,48,0.2); font-size: 0.8rem; color: #FFA19B;">
            ⚠️ <strong>Paramedic Notes:</strong> ${emergency.emergencyDescription || emergency.symptoms}
          </div>
        ` : ''}
      </div>
    `;

    modal.classList.add('show');
    modal.classList.add('active');
    if (window.lucide) window.lucide.createIcons();

    window.emergencyModal.playSiren();
  },

  close() {
    const modal = document.getElementById('emergency-dispatch-modal');
    if (modal) {
      modal.classList.remove('show');
      modal.classList.remove('active');
    }
    this.stopSiren();
  },

  async acceptEmergency() {
    if (!this.activeEmergencyId) return;
    await window.api.updateEmergencyStatus(this.activeEmergencyId, 'en_route_to_patient', 'Paramedic acknowledged dispatch. Sirens and GPS beacon active.');
    this.close();
    window.appState.setActiveView('driver-current-trip');
    if (window.refreshAllData) window.refreshAllData();
  },

  playSiren() {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.5);
    } catch (e) {
      // Audio fallback
    }
  },

  stopSiren() {
    // No-op
  }
};
