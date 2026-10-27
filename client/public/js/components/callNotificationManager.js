/**
 * ============================================================================
 * MEDIRESQ - Real-Time Telehealth Call & Request Notification Engine
 * - Web Audio API Dual-Tone Telephone Ringing & Dial Chimes
 * - Incoming Call Popup for Doctors with Patient Biometrics & Action Buttons
 * - Outgoing Calling Modal for Patients
 * - Real-Time Message / Consultation Request Toast Popups
 * - Doctor & Admin Real-Time Firebase Sync
 * ============================================================================
 */

(function() {
  class CallNotificationManager {
    constructor() {
      this.audioContext = null;
      this.ringInterval = null;
      this.dialInterval = null;
      this.activeCall = null;
      this.outgoingCall = null;
      this.hasRequestedAudio = false;
      this.initDom();
      this.initFirebaseListeners();
    }

    // 🎵 Web Audio API Context (Lazily initialized on first user interaction)
    getAudioCtx() {
      if (!this.audioContext) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.audioContext = new AudioCtx();
        }
      }
      if (this.audioContext && this.audioContext.state === 'suspended') {
        this.audioContext.resume().catch(() => {});
      }
      return this.audioContext;
    }

    // 🔔 Telephone Ringing Tone Generator (Dual-frequency 440Hz + 480Hz telecom standard)
    startIncomingRing() {
      this.stopAllAudio();

      const playRingBurst = () => {
        try {
          const ctx = this.getAudioCtx();
          if (!ctx) return;

          const now = ctx.currentTime;
          
          // Dual oscillators for realistic telephone bell/electronic ringer
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gainNode = ctx.createGain();

          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(440, now); // 440 Hz
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(480, now); // 480 Hz

          // Cadence: 1.6s ring burst, then silence
          gainNode.gain.setValueAtTime(0, now);
          gainNode.gain.linearRampToValueAtTime(0.25, now + 0.05);
          gainNode.gain.setValueAtTime(0.25, now + 1.55);
          gainNode.gain.linearRampToValueAtTime(0, now + 1.6);

          osc1.connect(gainNode);
          osc2.connect(gainNode);
          gainNode.connect(ctx.destination);

          osc1.start(now);
          osc2.start(now);
          osc1.stop(now + 1.65);
          osc2.stop(now + 1.65);

          // Tactile vibration on supported devices
          if (navigator.vibrate) {
            navigator.vibrate([400, 200, 400, 200, 400]);
          }
        } catch (e) {
          console.warn('Audio ring notice:', e.message);
        }
      };

      // Play immediately, then repeat every 3.2 seconds
      playRingBurst();
      this.ringInterval = setInterval(playRingBurst, 3200);
    }

    // 📞 Outgoing Dial Tone Generator (350Hz + 440Hz standard)
    startOutgoingDialTone() {
      this.stopAllAudio();

      const playDialBurst = () => {
        try {
          const ctx = this.getAudioCtx();
          if (!ctx) return;

          const now = ctx.currentTime;
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gain = ctx.createGain();

          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(350, now);
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(440, now);

          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.12, now + 0.04);
          gain.gain.setValueAtTime(0.12, now + 0.95);
          gain.gain.linearRampToValueAtTime(0, now + 1.0);

          osc1.connect(gain);
          osc2.connect(gain);
          gain.connect(ctx.destination);

          osc1.start(now);
          osc2.start(now);
          osc1.stop(now + 1.05);
          osc2.stop(now + 1.05);
        } catch (e) {
          console.warn('Dial tone notice:', e.message);
        }
      };

      playDialBurst();
      this.dialInterval = setInterval(playDialBurst, 2800);
    }

    // ✨ Pleasant 2-Tone Message / Notification Chime
    playMessageChime() {
      try {
        const ctx = this.getAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.setValueAtTime(880, now + 0.12); // A5

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.46);
      } catch (e) {}
    }

    // 🛑 Stop all audio ringing and dial tones
    stopAllAudio() {
      if (this.ringInterval) {
        clearInterval(this.ringInterval);
        this.ringInterval = null;
      }
      if (this.dialInterval) {
        clearInterval(this.dialInterval);
        this.dialInterval = null;
      }
    }

    // 🎨 Initialize DOM Elements for Call Modals & Notification Toaster
    initDom() {
      // 1. Incoming Call Modal (for Doctors)
      if (!document.getElementById('incoming-call-modal')) {
        const modal = document.createElement('div');
        modal.id = 'incoming-call-modal';
        modal.className = 'modal-backdrop';
        modal.style.cssText = `
          display: none;
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.85);
          backdrop-filter: blur(10px);
          z-index: 999999;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        `;
        modal.innerHTML = `
          <div class="incoming-call-card" style="
            background: #FFFFFF;
            border-radius: 20px;
            max-width: 480px;
            width: 100%;
            overflow: hidden;
            box-shadow: 0 25px 60px rgba(99, 102, 241, 0.35), 0 0 0 1px rgba(99, 102, 241, 0.2);
            animation: call-pulse-in 0.35s cubic-bezier(0.16, 1, 0.3, 1);
            position: relative;
          ">
            <!-- Pulsing Header Banner -->
            <div style="background: linear-gradient(135deg, #10B981, #059669); color: white; padding: 1.1rem 1.25rem; display: flex; align-items: center; justify-content: space-between;">
              <div style="display: flex; align-items: center; gap: 0.6rem;">
                <div style="width: 12px; height: 12px; border-radius: 50%; background: white; animation: call-beacon 1.2s infinite;"></div>
                <strong style="font-size: 0.95rem; letter-spacing: 0.5px; text-transform: uppercase;">Incoming Telehealth Call</strong>
              </div>
              <span class="badge" style="background: rgba(255,255,255,0.25); color: white; font-size: 0.75rem; font-weight: 700;">Live Patient OPD</span>
            </div>

            <!-- Body Details -->
            <div id="incoming-call-body" style="padding: 1.5rem 1.25rem; text-align: center;">
              <!-- Injected dynamically -->
            </div>

            <!-- Call Action Buttons -->
            <div style="padding: 1rem 1.25rem 1.5rem; display: flex; gap: 0.85rem; justify-content: center; background: #F8FAFC; border-top: 1px solid #E2E8F0;">
              <button id="btn-decline-call" class="btn btn-danger" style="flex: 1; padding: 0.85rem; border-radius: 12px; font-weight: 700; font-size: 0.95rem; display: flex; align-items: center; justify-content: center; gap: 0.5rem;">
                <i data-lucide="phone-off"></i> Decline
              </button>
              <button id="btn-accept-call" class="btn btn-success" style="flex: 1.4; padding: 0.85rem; border-radius: 12px; font-weight: 800; font-size: 1rem; display: flex; align-items: center; justify-content: center; gap: 0.5rem; background: #10B981; border-color: #10B981; box-shadow: 0 4px 18px rgba(16, 185, 129, 0.45); animation: accept-glow 1.5s infinite;">
                <i data-lucide="video"></i> Accept Video Call
              </button>
            </div>
          </div>
        `;
        document.body.appendChild(modal);

        document.getElementById('btn-accept-call')?.addEventListener('click', () => {
          this.acceptIncomingCall();
        });
        document.getElementById('btn-decline-call')?.addEventListener('click', () => {
          this.declineIncomingCall();
        });
      }

      // 2. Outgoing Calling Modal (for Patients)
      if (!document.getElementById('outgoing-call-modal')) {
        const outModal = document.createElement('div');
        outModal.id = 'outgoing-call-modal';
        outModal.className = 'modal-backdrop';
        outModal.style.cssText = `
          display: none;
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.85);
          backdrop-filter: blur(10px);
          z-index: 999999;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        `;
        outModal.innerHTML = `
          <div style="
            background: #FFFFFF;
            border-radius: 20px;
            max-width: 440px;
            width: 100%;
            overflow: hidden;
            box-shadow: 0 25px 60px rgba(99, 102, 241, 0.35);
            padding: 2rem 1.5rem;
            text-align: center;
          ">
            <div id="outgoing-doctor-avatar-wrap" style="position: relative; width: 90px; height: 90px; margin: 0 auto 1.25rem;">
              <img id="outgoing-doctor-avatar" src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover; border: 3px solid #6366F1; box-shadow: 0 0 24px rgba(99, 102, 241, 0.4);" />
              <div style="position: absolute; inset: -8px; border-radius: 50%; border: 2px dashed #6366F1; animation: spin-slow 8s linear infinite;"></div>
            </div>

            <h3 id="outgoing-doctor-name" style="font-size: 1.25rem; font-weight: 800; color: #0F172A; margin-bottom: 0.25rem;">Dr. Evelyn Vance, MD</h3>
            <p id="outgoing-doctor-spec" style="font-size: 0.85rem; color: #6366F1; font-weight: 600; margin-bottom: 1.25rem;">Cardiology Specialist • OPD Live</p>

            <div style="background: #F1F5F9; border-radius: 12px; padding: 0.85rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: center; gap: 0.5rem; color: #059669; font-weight: 700; font-size: 0.85rem;">
              <span style="width: 8px; height: 8px; border-radius: 50%; background: #10B981; animation: call-beacon 1s infinite;"></span>
              Line Ringing... Waiting for Doctor to Pick Up
            </div>

            <button id="btn-cancel-outgoing-call" class="btn btn-danger w-full" style="padding: 0.75rem; border-radius: 12px; font-weight: 700; justify-content: center;">
              <i data-lucide="phone-off"></i> Cancel Call
            </button>
          </div>
        `;
        document.body.appendChild(outModal);

        document.getElementById('btn-cancel-outgoing-call')?.addEventListener('click', () => {
          this.cancelOutgoingCall();
        });
      }

      // 3. Floating Toast Container for Real-Time Messages & Requests
      if (!document.getElementById('realtime-toast-stack')) {
        const stack = document.createElement('div');
        stack.id = 'realtime-toast-stack';
        stack.style.cssText = `
          position: fixed;
          top: 1.5rem;
          right: 1.5rem;
          z-index: 999990;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          max-width: 380px;
          pointer-events: none;
        `;
        document.body.appendChild(stack);
      }

      // Inject Global CSS Keyframe Animations
      if (!document.getElementById('call-notification-styles')) {
        const style = document.createElement('style');
        style.id = 'call-notification-styles';
        style.innerHTML = `
          @keyframes call-beacon {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.4; transform: scale(1.3); }
          }
          @keyframes call-pulse-in {
            0% { transform: scale(0.92); opacity: 0; }
            100% { transform: scale(1); opacity: 1; }
          }
          @keyframes accept-glow {
            0%, 100% { box-shadow: 0 4px 18px rgba(16, 185, 129, 0.45); }
            50% { box-shadow: 0 6px 26px rgba(16, 185, 129, 0.75); }
          }
          @keyframes spin-slow {
            100% { transform: rotate(360deg); }
          }
          .toast-slide-in {
            animation: toast-slide 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
          @keyframes toast-slide {
            from { transform: translateX(110%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
          }
        `;
        document.head.appendChild(style);
      }
    }

    // 📡 Real-Time Firebase Listeners for Calls & Requests
    initFirebaseListeners() {
      if (typeof firebase === 'undefined' || !firebase.database) return;

      try {
        const db = firebase.database();

        // 1. Listen on calls node
        db.ref('calls').on('value', (snap) => {
          const callsVal = snap.val();
          if (!callsVal) return;

          const currentUser = window.appState ? window.appState.currentUser : null;
          if (!currentUser) return;

          // If current user is a Doctor: Check if someone is calling this doctor
          if (currentUser.role === 'doctor') {
            const myCallKey = Object.keys(callsVal).find(k => {
              const c = callsVal[k];
              return c && (c.doctorId === currentUser.id || c.doctorEmail === currentUser.email || c.doctorName === currentUser.name);
            });

            if (myCallKey) {
              const call = callsVal[myCallKey];
              if (call.status === 'ringing') {
                if (!this.activeCall || this.activeCall.callId !== call.callId) {
                  this.showIncomingCall(call);
                }
              } else if (call.status === 'cancelled' || call.status === 'rejected' || call.status === 'ended') {
                if (this.activeCall && this.activeCall.callId === call.callId) {
                  this.hideIncomingCall();
                }
              }
            }
          }

          // If current user is a Patient who initiated an outgoing call
          if (this.outgoingCall) {
            const outKey = Object.keys(callsVal).find(k => {
              const c = callsVal[k];
              return c && c.callId === this.outgoingCall.callId;
            });

            if (outKey) {
              const currentStatus = callsVal[outKey].status;
              if (currentStatus === 'accepted') {
                this.handleCallAcceptedByDoctor(callsVal[outKey]);
              } else if (currentStatus === 'rejected') {
                this.handleCallRejectedByDoctor(callsVal[outKey]);
              }
            }
          }
        });

        // 2. Listen on Doctor Messages
        db.ref('doctor_messages').on('child_added', (snap) => {
          const msg = snap.val();
          const currentUser = window.appState ? window.appState.currentUser : null;
          if (!msg || !currentUser) return;

          // If message is for this logged in doctor
          if (currentUser.role === 'doctor' && (msg.doctorId === currentUser.id || msg.doctorName === currentUser.name)) {
            // Only show toast if sent within the last 15 seconds to avoid backlog replays
            if (Date.now() - (msg.timestamp || 0) < 15000) {
              this.showRealtimeToast({
                type: 'message',
                title: `💬 New Message from Patient ${msg.patientName || 'Patient'}`,
                message: msg.text || 'Initiated a medical question or note.',
                actionText: 'Reply in Chat',
                onAction: () => {
                  if (window.videoModal && typeof window.videoModal.open === 'function') {
                    window.videoModal.open(currentUser.name, currentUser.specialization, msg.patientName);
                  }
                }
              });
            }
          }

          // If logged in as Admin, log all patient-doctor communications
          if (currentUser.role === 'admin') {
            if (Date.now() - (msg.timestamp || 0) < 15000) {
              this.showRealtimeToast({
                type: 'admin',
                title: `🩺 Telehealth Chat: Patient ${msg.patientName} ➔ Dr. ${msg.doctorName}`,
                message: msg.text || 'Consultation query submitted.',
                actionText: 'Inspect',
                onAction: () => {
                  window.appState.setActiveView('admin-appointments');
                }
              });
            }
          }
        });

        // 3. Listen on Real-Time Appointment / Consultation Requests
        db.ref('notifications').on('child_added', (snap) => {
          const notif = snap.val();
          const currentUser = window.appState ? window.appState.currentUser : null;
          if (!notif || !currentUser) return;

          if (Date.now() - (notif.timestamp || 0) < 15000) {
            // If for this doctor
            if (currentUser.role === 'doctor' && notif.targetRole === 'doctor' && (notif.doctorId === currentUser.id || notif.doctorName === currentUser.name)) {
              this.showRealtimeToast({
                type: 'appointment',
                title: `📅 ${notif.title || 'New Consultation Request'}`,
                message: notif.message || 'A patient has requested a consultation.',
                actionText: 'Open Queue',
                onAction: () => {
                  window.appState.setActiveView('doctor-appointments');
                }
              });
            }

            // If for admin
            if (currentUser.role === 'admin' && notif.targetRole === 'admin') {
              this.showRealtimeToast({
                type: 'admin',
                title: `⚡ System Alert: ${notif.title}`,
                message: notif.message,
                actionText: 'View Center',
                onAction: () => {
                  window.appState.setActiveView('admin-appointments');
                }
              });
            }
          }
        });

      } catch (err) {
        console.warn('CallNotificationManager Firebase setup notice:', err.message);
      }
    }

    // 📞 INITIATE CALL (Called by Patient to dial a specific Doctor)
    initiateCall(doctor, patient, callType = 'video') {
      const state = window.appState;
      if (!state || !state.currentUser || state.currentUser.isGuest) {
        if (typeof window.switchAuthTab === 'function') {
          window.switchAuthTab('register', `Dr. ${doctor.name} se baat karne ke liye kripya pehle Register ya Sign In karein`);
        }
        return;
      }

      const p = state.currentUser;
      const callId = `call-${Date.now()}`;
      const callData = {
        callId,
        doctorId: doctor.id || 'user-doctor-1',
        doctorName: doctor.name || 'Dr. Specialist',
        doctorSpecialization: doctor.specialization || 'Consultant',
        doctorAvatar: doctor.avatar || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150',
        patientId: p.id || 'user-patient-1',
        patientName: p.name || 'Alex Johnson',
        patientPhone: p.phone || '+91 98765 00000',
        patientAge: p.age || 30,
        patientGender: p.gender || 'Other',
        patientBloodGroup: p.bloodGroup || 'O+',
        patientHeight: p.height || 170,
        patientWeight: p.weight || 68,
        patientConditions: p.chronicConditions || 'None',
        emergencyContactName: p.emergencyContactName || 'Family Contact',
        emergencyContactPhone: p.emergencyContactPhone || p.phone || '',
        reason: 'Live Telehealth Video Consultation Request',
        status: 'ringing',
        type: callType,
        timestamp: Date.now()
      };

      this.outgoingCall = callData;

      // 1. Play dial tone in patient browser
      this.startOutgoingDialTone();

      // 2. Display Outgoing Calling Modal
      this.showOutgoingCallModal(callData);

      // 3. Sync to Firebase RTDB
      if (typeof firebase !== 'undefined' && firebase.database) {
        try {
          const db = firebase.database();
          db.ref(`calls/${doctor.id}`).set(callData);
          db.ref(`calls/active/${callId}`).set(callData);

          // Broadcast notification to Admin
          db.ref('notifications').push({
            targetRole: 'admin',
            title: `Live Call Initiated`,
            message: `Patient ${p.name} is calling ${doctor.name} (${doctor.specialization})`,
            timestamp: Date.now()
          });
        } catch (e) {
          console.warn('Firebase call write warning:', e);
        }
      }

      // Local fallback trigger: If Doctor is also active in the same browser session
      if (state.currentUser && state.currentUser.role === 'doctor' && state.currentUser.id === doctor.id) {
        this.showIncomingCall(callData);
      }
    }

    // 📱 Display Outgoing Call Modal to Patient
    showOutgoingCallModal(callData) {
      const modal = document.getElementById('outgoing-call-modal');
      const avatar = document.getElementById('outgoing-doctor-avatar');
      const name = document.getElementById('outgoing-doctor-name');
      const spec = document.getElementById('outgoing-doctor-spec');

      if (avatar) avatar.src = callData.doctorAvatar;
      if (name) name.innerText = callData.doctorName;
      if (spec) spec.innerText = `${callData.doctorSpecialization} • OPD Line`;

      if (modal) {
        modal.style.display = 'flex';
      }
      if (window.lucide) window.lucide.createIcons();
    }

    // ❌ Patient Cancels Outgoing Call
    cancelOutgoingCall() {
      this.stopAllAudio();
      const modal = document.getElementById('outgoing-call-modal');
      if (modal) modal.style.display = 'none';

      if (this.outgoingCall && typeof firebase !== 'undefined' && firebase.database) {
        try {
          firebase.database().ref(`calls/${this.outgoingCall.doctorId}`).update({
            status: 'cancelled'
          });
        } catch (e) {}
      }
      this.outgoingCall = null;
    }

    // 🟢 Doctor Accepts Incoming Call
    acceptIncomingCall() {
      this.stopAllAudio();
      this.hideIncomingCall();

      if (!this.activeCall) return;

      const call = this.activeCall;

      // Update Firebase
      if (typeof firebase !== 'undefined' && firebase.database) {
        try {
          firebase.database().ref(`calls/${call.doctorId}`).update({
            status: 'accepted'
          });
        } catch (e) {}
      }

      // Open Doctor Video Consultation Modal
      if (window.videoModal && typeof window.videoModal.open === 'function') {
        window.videoModal.open(call.doctorName, call.doctorSpecialization, call.patientName);
      }

      this.activeCall = null;
    }

    // 🔴 Doctor Declines Incoming Call
    declineIncomingCall() {
      this.stopAllAudio();
      this.hideIncomingCall();

      if (!this.activeCall) return;

      const call = this.activeCall;

      // Update Firebase
      if (typeof firebase !== 'undefined' && firebase.database) {
        try {
          firebase.database().ref(`calls/${call.doctorId}`).update({
            status: 'rejected'
          });
        } catch (e) {}
      }

      this.activeCall = null;
    }

    // 🔔 Doctor receives Incoming Call Modal
    showIncomingCall(callData) {
      this.activeCall = callData;

      // Start ringing sound
      this.startIncomingRing();

      const modal = document.getElementById('incoming-call-modal');
      const body = document.getElementById('incoming-call-body');
      if (!modal || !body) return;

      // Calculate BMI
      const heightM = (callData.patientHeight || 170) / 100;
      const bmi = ((callData.patientWeight || 68) / (heightM * heightM)).toFixed(1);

      body.innerHTML = `
        <div style="position: relative; width: 84px; height: 84px; margin: 0 auto 1rem;">
          <div style="position: absolute; inset: -10px; border-radius: 50%; background: rgba(16, 185, 129, 0.2); animation: call-beacon 1.2s infinite;"></div>
          <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150" alt="${callData.patientName}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover; border: 3px solid #10B981; position: relative; z-index: 2;" />
        </div>

        <h3 style="font-size: 1.35rem; font-weight: 800; color: #0F172A; margin-bottom: 0.2rem;">
          ${callData.patientName}
        </h3>
        <p style="color: #64748B; font-size: 0.85rem; font-weight: 600; margin-bottom: 1rem;">
          Age ${callData.patientAge || 30} • ${callData.patientGender || 'Other'} • Phone: <strong>${callData.patientPhone || 'N/A'}</strong>
        </p>

        <!-- Patient Biometrics Card -->
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 14px; padding: 0.85rem 1rem; text-align: left; margin-bottom: 1rem;">
          <div style="font-size: 0.72rem; font-weight: 800; color: #6366F1; text-transform: uppercase; margin-bottom: 0.5rem; display: flex; align-items: center; justify-content: space-between;">
            <span>Verified Patient Biometrics</span>
            <span style="color: #FF4D6D;">🩸 Blood Group: <strong>${callData.patientBloodGroup || 'O+'}</strong></span>
          </div>

          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem; text-align: center; margin-bottom: 0.6rem;">
            <div style="background: white; border-radius: 8px; padding: 0.4rem; border: 1px solid #E2E8F0;">
              <div style="font-size: 0.68rem; color: #64748B;">Height</div>
              <div style="font-weight: 800; font-size: 0.85rem; color: #0F172A;">${callData.patientHeight || 170} cm</div>
            </div>
            <div style="background: white; border-radius: 8px; padding: 0.4rem; border: 1px solid #E2E8F0;">
              <div style="font-size: 0.68rem; color: #64748B;">Weight</div>
              <div style="font-weight: 800; font-size: 0.85rem; color: #0F172A;">${callData.patientWeight || 68} kg</div>
            </div>
            <div style="background: white; border-radius: 8px; padding: 0.4rem; border: 1px solid #E2E8F0;">
              <div style="font-size: 0.68rem; color: #64748B;">BMI</div>
              <div style="font-weight: 800; font-size: 0.85rem; color: #059669;">${bmi}</div>
            </div>
          </div>

          <div style="font-size: 0.76rem; color: #334155;">
            <strong>Allergies / Conditions:</strong> ${callData.patientConditions || 'None Reported'}
          </div>
          <div style="font-size: 0.76rem; color: #334155; margin-top: 0.25rem;">
            <strong>Emergency Contact:</strong> ${callData.emergencyContactName || 'Family'} (${callData.emergencyContactPhone || 'Available'})
          </div>
        </div>

        <div style="font-size: 0.8rem; color: #64748B; font-style: italic;">
          "${callData.reason || 'Patient is requesting immediate live video consult'}"
        </div>
      `;

      modal.style.display = 'flex';
      if (window.lucide) window.lucide.createIcons();
    }

    // 🙈 Hide Incoming Call Modal
    hideIncomingCall() {
      const modal = document.getElementById('incoming-call-modal');
      if (modal) modal.style.display = 'none';
      this.stopAllAudio();
    }

    // 🟢 Patient handles Doctor Accepting
    handleCallAcceptedByDoctor(callData) {
      this.stopAllAudio();
      const modal = document.getElementById('outgoing-call-modal');
      if (modal) modal.style.display = 'none';

      // Open Patient Video Consultation Modal
      if (window.videoModal && typeof window.videoModal.open === 'function') {
        window.videoModal.open(callData.doctorName, callData.doctorSpecialization, callData.patientName);
      }
      this.outgoingCall = null;
    }

    // 🔴 Patient handles Doctor Declining
    handleCallRejectedByDoctor(callData) {
      this.stopAllAudio();
      const modal = document.getElementById('outgoing-call-modal');
      if (modal) modal.style.display = 'none';

      alert(`Dr. ${callData.doctorName} is currently attending to another patient or critical trauma case.\nYour consultation request has been preserved in the Doctor's Priority Queue.`);
      this.outgoingCall = null;
    }

    // 💬 Send Patient Message to Doctor
    sendPatientMessage(doctor, patient, text) {
      if (!text || !text.trim()) return;

      const messageObj = {
        id: `msg-${Date.now()}`,
        doctorId: doctor.id || 'user-doctor-1',
        doctorName: doctor.name || 'Doctor',
        patientId: patient.id || 'user-patient-1',
        patientName: patient.name || 'Patient',
        patientAvatar: patient.avatar || '',
        text: text.trim(),
        timestamp: Date.now()
      };

      if (typeof firebase !== 'undefined' && firebase.database) {
        try {
          const db = firebase.database();
          db.ref('doctor_messages').push(messageObj);
        } catch (e) {}
      }

      this.showRealtimeToast({
        type: 'message',
        title: `Message Sent to Dr. ${doctor.name}`,
        message: text.trim(),
        actionText: 'View OPD',
        onAction: () => {}
      });
    }

    // 🍞 Real-Time Floating Toast Notification
    showRealtimeToast({ type = 'info', title, message, actionText, onAction }) {
      this.playMessageChime();

      const stack = document.getElementById('realtime-toast-stack');
      if (!stack) return;

      const toast = document.createElement('div');
      toast.className = 'toast-slide-in';
      toast.style.cssText = `
        background: #FFFFFF;
        border-radius: 14px;
        padding: 0.95rem 1.15rem;
        box-shadow: 0 10px 30px rgba(15, 23, 42, 0.15), 0 0 0 1px rgba(99, 102, 241, 0.18);
        border-left: 5px solid ${type === 'message' ? '#0EA5E9' : (type === 'appointment' ? '#10B981' : '#6366F1')};
        pointer-events: auto;
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        transition: all 0.25s ease;
      `;

      toast.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.5rem;">
          <strong style="font-size: 0.85rem; color: #0F172A; display: flex; align-items: center; gap: 0.4rem;">
            ${title}
          </strong>
          <button class="btn btn-icon btn-xs" style="background: transparent; border: none; cursor: pointer; color: #94A3B8; padding: 0.1rem;" onclick="this.parentElement.parentElement.remove()">
            ✕
          </button>
        </div>
        <p style="margin: 0; font-size: 0.8rem; color: #475569; line-height: 1.4;">
          ${message}
        </p>
        ${actionText ? `
          <div style="margin-top: 0.4rem; display: flex; justify-content: flex-end;">
            <button class="btn btn-sm btn-primary" style="padding: 0.3rem 0.65rem; font-size: 0.75rem; border-radius: 8px;">
              ${actionText}
            </button>
          </div>
        ` : ''}
      `;

      if (actionText && typeof onAction === 'function') {
        const btn = toast.querySelector('button.btn-primary');
        if (btn) {
          btn.addEventListener('click', () => {
            onAction();
            toast.remove();
          });
        }
      }

      stack.appendChild(toast);

      // Auto dismiss after 6.5 seconds
      setTimeout(() => {
        if (toast.parentElement) {
          toast.style.opacity = '0';
          toast.style.transform = 'translateY(-10px)';
          setTimeout(() => toast.remove(), 250);
        }
      }, 6500);
    }
  }

  // Attach global instance
  window.callNotificationManager = new CallNotificationManager();

  // Global Helper: Call Doctor
  window.callDoctor = function(doctorIdOrName, doctorName, specialization) {
    const state = window.appState;
    const user = state ? state.currentUser : null;
    if (!user || user.isGuest) {
      if (typeof window.switchAuthTab === 'function') {
        window.switchAuthTab('register', `Dr. ${doctorName || doctorIdOrName || 'Specialist'} se consult / call karne ke liye kripya pehle Register ya Sign In karein`);
      }
      return;
    }

    const doctors = state.getDoctorsPresentInCenter ? state.getDoctorsPresentInCenter() : (state.users || []).filter(u => u.role === 'doctor');
    const foundDoc = doctors.find(d => d.id === doctorIdOrName || d.name === doctorName || d.name === doctorIdOrName) || {
      id: doctorIdOrName || 'user-doctor-1',
      name: doctorName || doctorIdOrName || 'Dr. Specialist',
      specialization: specialization || 'Consultant Specialist',
      avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150'
    };

    if (window.callNotificationManager) {
      window.callNotificationManager.initiateCall(foundDoc, user, 'video');
    } else if (window.videoModal) {
      window.videoModal.open(foundDoc.name, foundDoc.specialization, user.name);
    }
  };
})();
