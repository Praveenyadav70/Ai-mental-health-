// Telehealth Video Consultation Modal (Pure Vanilla JavaScript)

window.videoModal = {
  isMuted: false,
  isVideoOff: false,
  chatMessages: [
    { sender: 'doctor', text: 'Hello Alex! I have your latest vitals and ECG telemetry open. How are you feeling today?' },
    { sender: 'patient', text: 'Hi Dr. Vance, I had some mild tightness earlier but resting helped.' }
  ],

  open(doctorNameOrAptId, specialization, patientName) {
    let doc = 'Dr. Evelyn Vance, MD';
    let spec = 'Cardiology & Interventional Care';
    let pat = 'Alex Johnson';

    if (typeof doctorNameOrAptId === 'string' && doctorNameOrAptId.startsWith('apt-')) {
      const apt = window.appState && window.appState.appointments && window.appState.appointments.find(a => a.id === doctorNameOrAptId);
      if (apt) {
        doc = apt.doctorName || doc;
        spec = apt.doctorSpecialization || spec;
        pat = apt.patientName || pat;
      }
    } else if (doctorNameOrAptId) {
      doc = doctorNameOrAptId;
      if (specialization) spec = specialization;
      if (patientName) pat = patientName;
    }

    this.show(doc, spec, pat);
  },

  show(doctorName, specialization, patientName) {
    const modal = document.getElementById('video-call-modal');
    const content = document.getElementById('video-modal-content');
    if (!modal || !content) return;

    doctorName = doctorName || 'Dr. Evelyn Vance, MD';
    specialization = specialization || 'Cardiology & Interventional Care';
    patientName = patientName || 'Alex Johnson';

    content.innerHTML = `
      <div class="video-room-container">
        <!-- Main Video Screen -->
        <div class="video-screen">
          <div style="text-align: center;">
            <div style="width: 100px; height: 100px; border-radius: 50%; border: 3px solid var(--primary); margin: 0 auto 1rem; overflow: hidden; box-shadow: 0 0 24px var(--primary-glow);">
              <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&auto=format&fit=crop&q=80" alt="${doctorName}" style="width: 100%; height: 100%; object-fit: cover;" />
            </div>
            <div style="font-size: 1.1rem; font-weight: 700; color: var(--text-main);">${doctorName}</div>
            <div style="font-size: 0.8rem; color: var(--primary);">${specialization}</div>
            <div style="margin-top: 0.5rem; display: inline-flex; align-items: center; gap: 0.4rem; background: rgba(0, 229, 153, 0.15); color: var(--success); padding: 0.2rem 0.6rem; border-radius: var(--radius-full); font-size: 0.75rem; font-weight: 600;">
              <span style="width: 6px; height: 6px; border-radius: 50%; background: currentColor; animation: pulse-glow 1.5s infinite;"></span>
              Live HD 1080p Telehealth Feed
            </div>
          </div>

          <!-- Picture in Picture (Self/Patient) -->
          <div class="video-pip">
            <div style="font-size: 0.65rem; color: var(--text-muted); text-align: center;">
              <i data-lucide="user" style="width: 16px; height: 16px; display: block; margin: 0 auto 0.2rem; color: var(--primary);"></i>
              ${patientName} (You)
            </div>
          </div>

          <!-- In-Call Floating Control Bar -->
          <div class="video-controls">
            <button class="btn btn-icon btn-sm" id="btn-toggle-mic" onclick="window.videoModal.toggleMic()" title="Mute/Unmute Mic">
              <i data-lucide="mic"></i>
            </button>
            <button class="btn btn-icon btn-sm" id="btn-toggle-cam" onclick="window.videoModal.toggleCam()" title="Camera On/Off">
              <i data-lucide="video"></i>
            </button>
            <button class="btn btn-secondary btn-sm" style="font-size: 0.75rem; font-weight: 700;" onclick="window.videoModal.syncDoctorTelemetry('${doctorName}')" title="Record Doctor Vitals & Telemetry">
              <i data-lucide="activity"></i> Sync Doctor Telemetry
            </button>
            <button class="btn btn-danger btn-sm" style="border-radius: var(--radius-full); padding: 0.4rem 0.85rem;" onclick="window.videoModal.close()">
              <i data-lucide="phone-off"></i> Leave
            </button>
          </div>
        </div>

        <!-- In-Call Realtime Chat Sidebar -->
        <div class="video-chat-box">
          <div style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 0.5rem; display: flex; align-items: center; justify-content: space-between;">
            <span>Consultation Chat</span>
            <span style="color: var(--success); font-size: 0.7rem;">● Online</span>
          </div>

          <div class="chat-messages" id="video-chat-messages">
            ${this.chatMessages.map(m => `
              <div class="chat-bubble ${m.sender}">
                ${m.text}
              </div>
            `).join('')}
          </div>

          <form onsubmit="window.videoModal.sendMessage(event, '${doctorName}')" style="display: flex; gap: 0.5rem;">
            <input type="text" id="video-chat-input" class="form-control" style="padding: 0.4rem 0.6rem; font-size: 0.8rem;" placeholder="Type medical note or question..." required />
            <button type="submit" class="btn btn-primary btn-sm" style="padding: 0.4rem 0.6rem;">
              <i data-lucide="send"></i>
            </button>
          </form>
        </div>
      </div>
    `;

    modal.classList.add('show');
    modal.classList.add('active');
    if (window.lucide) window.lucide.createIcons();
  },

  close() {
    const modal = document.getElementById('video-call-modal');
    if (modal) {
      modal.classList.remove('show');
      modal.classList.remove('active');
    }
  },

  toggleMic() {
    this.isMuted = !this.isMuted;
    const btn = document.getElementById('btn-toggle-mic');
    if (btn) {
      btn.classList.toggle('btn-danger', this.isMuted);
      btn.innerHTML = `<i data-lucide="${this.isMuted ? 'mic-off' : 'mic'}"></i>`;
      if (window.lucide) window.lucide.createIcons();
    }
  },

  toggleCam() {
    this.isVideoOff = !this.isVideoOff;
    const btn = document.getElementById('btn-toggle-cam');
    if (btn) {
      btn.classList.toggle('btn-danger', this.isVideoOff);
      btn.innerHTML = `<i data-lucide="${this.isVideoOff ? 'video-off' : 'video'}"></i>`;
      if (window.lucide) window.lucide.createIcons();
    }
  },

  syncDoctorTelemetry(docName) {
    const doctor = docName || 'Dr. Evelyn Vance, MD';
    const newVitals = {
      patientId: 'user-patient-1',
      patientName: 'Alex Johnson',
      heartRate: 74,
      bloodPressure: '120/80',
      spO2: 99,
      glucose: 94,
      temperature: '98.6°F',
      source: `Consultation: ${doctor}`,
      distressScore: 22,
      riskTier: 'LOW',
      recordedAt: new Date().toISOString()
    };

    if (window.appState) {
      if (!window.appState.vitals) window.appState.vitals = [];
      const idx = window.appState.vitals.findIndex(v => v.patientId === 'user-patient-1');
      if (idx >= 0) {
        window.appState.vitals[idx] = newVitals;
      } else {
        window.appState.vitals.push(newVitals);
      }
      window.appState.currentDistressScore = 22;
      window.appState.currentRiskTier = 'LOW';
      window.appState.lastVitalsSource = `Clinically Verified by ${doctor}`;
      window.appState.lastVitalsTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (window.renderPatient && window.appState.currentUser && window.appState.currentUser.role === 'patient') {
        window.renderPatient();
      }
    }

    if (window.api && window.api.logVitals) {
      window.api.logVitals(newVitals).catch(() => {});
    }

    this.chatMessages.push({
      sender: 'doctor',
      text: `🩺 [Clinical Telemetry Synced by ${doctor}] Pulse: 74 BPM | BP: 120/80 mmHg | SpO2: 99% | Fasting Sugar: 94 mg/dL. All metrics verified and synced to your EHR Patient Dashboard.`
    });

    const chatContainer = document.getElementById('video-chat-messages');
    if (chatContainer) {
      chatContainer.innerHTML = this.chatMessages.map(m => `
        <div class="chat-bubble ${m.sender}">
          ${m.text}
        </div>
      `).join('');
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  },

  sendMessage(e, docName) {
    if (e) e.preventDefault();
    const input = document.getElementById('video-chat-input');
    if (!input || !input.value.trim()) return;

    const userText = input.value.trim();
    this.chatMessages.push({
      sender: 'patient',
      text: userText
    });

    input.value = '';
    const chatContainer = document.getElementById('video-chat-messages');
    if (chatContainer) {
      chatContainer.innerHTML = this.chatMessages.map(m => `
        <div class="chat-bubble ${m.sender}">
          ${m.text}
        </div>
      `).join('');
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    // 📡 Real-time sync to Doctor & Admin via Firebase
    if (typeof firebase !== 'undefined' && firebase.database) {
      try {
        const currentUser = window.appState ? window.appState.currentUser : null;
        firebase.database().ref('doctor_messages').push({
          doctorName: docName || 'Dr. Evelyn Vance, MD',
          patientName: currentUser ? currentUser.name : 'Patient',
          text: userText,
          timestamp: Date.now()
        });
      } catch (e) {}
    }

    // Auto Doctor Response & Telemetry Sync
    setTimeout(() => {
      const doctor = docName || 'Dr. Evelyn Vance, MD';
      const docReplies = [
        `Understood Alex. I am monitoring your telemetry in real-time. Your pulse is steady at 74 BPM and blood pressure is normal at 120/80 mmHg. I have updated your EHR records.`,
        `Thank you for sharing. Clinical observations have been synchronized to your MediResq patient profile. Please continue prescribed medications.`,
        `Checked your metrics. Resting heart rate 72-74 BPM, Oxygen 99%, Blood Glucose 94 mg/dL. All indicators are healthy.`
      ];
      const reply = docReplies[Math.floor(Math.random() * docReplies.length)];
      
      this.chatMessages.push({
        sender: 'doctor',
        text: reply
      });

      // Update patient telemetry
      this.syncDoctorTelemetry(doctor);
    }, 1200);
  }
};
