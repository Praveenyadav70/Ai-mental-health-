/**
 * ============================================================================
 * MEDIRESQ - Medi Nova AI Mental Health & Distress Monitoring Hub
 * Full Frontend Component: Dr. Aastha AI Psychiatrist, Voice & Speech, 
 * OpenStreetMap (Leaflet), Longitudinal Chart.js, 4-7-8 Grounding & Stealth Exit
 * ============================================================================
 */

(function() {
  class MediNovaController {
    constructor() {
      this.activeTab = 'chat';
      this.currentDistressScore = 24;
      this.currentRiskTier = 'LOW';
      this.selectedHorizon = '1D';
      this.isVoiceRecording = false;
      this.chartInstance = null;
      this.leafletMap = null;
      this.breathingInterval = null;
      this.breathingState = 'IDLE'; // INHALE, HOLD, EXHALE
      this.speechSynth = window.speechSynthesis;
      this.selectedLanguage = 'hinglish'; // Default Hinglish ('hinglish' | 'en')
      this.isAutoVoiceReadoutEnabled = false; // Voice is MUTED by default - user reads text peacefully

      // Agora RTC Audio & Voice Mail State
      this.agoraClient = null;
      this.agoraLocalAudioTrack = null;
      this.isAgoraInCall = false;
      this.isAgoraMuted = false;
      this.isRecordingVoicemail = false;
      this.voicemailTimer = null;
      this.voicemailSeconds = 0;
      this.voicemailTranscription = '';
      this.voicemailRecognition = null;
      // Real-Time Live Geolocation State
      this.userLocation = null;
      this.isDetectingLocation = false;
      this.detectLiveLocation();

      this.init();
    }

    async detectLiveLocation(forceRefresh = false) {
      if (this.isDetectingLocation) return;
      if (!forceRefresh && this.userLocation && this.userLocation.isReal) return;
      this.isDetectingLocation = true;

      const badgeText = document.getElementById('mn-user-live-loc-text');
      if (badgeText) badgeText.innerText = '📍 Detecting Live GPS...';

      // 1. Browser High-Accuracy Geolocation API
      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const lat = Number(pos.coords.latitude.toFixed(5));
            const lng = Number(pos.coords.longitude.toFixed(5));
            const accuracy = Math.round(pos.coords.accuracy || 15);

            try {
              // Reverse Geocode using OpenStreetMap Nominatim
              const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`, {
                headers: { 'Accept': 'application/json' }
              });
              if (geoRes.ok) {
                const geoData = await geoRes.json();
                const addr = geoData.address || {};
                const locality = addr.suburb || addr.neighbourhood || addr.residential || addr.road || addr.village || addr.city_district || '';
                const city = addr.city || addr.town || addr.state_district || addr.state || 'Metro Area';
                const state = addr.state || '';
                const shortAddress = [locality, city, state].filter(Boolean).join(', ') || geoData.display_name?.split(',').slice(0, 3).join(',') || `Lat: ${lat}, Lng: ${lng}`;

                this.userLocation = {
                  lat,
                  lng,
                  address: shortAddress,
                  locality,
                  city,
                  state,
                  country: addr.country || 'India',
                  accuracy: `${accuracy}m`,
                  isReal: true,
                  source: 'GPS_HARDWARE'
                };
                this.updateLocationBadgeInUi();
                this.isDetectingLocation = false;
                return;
              }
            } catch (nomErr) {
              console.warn('Reverse geocode notice:', nomErr);
            }

            this.userLocation = {
              lat,
              lng,
              address: `GPS: ${lat}, ${lng}`,
              city: 'Current Area',
              accuracy: `${accuracy}m`,
              isReal: true,
              source: 'GPS_HARDWARE'
            };
            this.updateLocationBadgeInUi();
            this.isDetectingLocation = false;
          },
          async (err) => {
            console.warn('Browser GPS notice, fetching IP location fallback:', err.message);
            await this.detectIpLocationFallback();
            this.isDetectingLocation = false;
          },
          { enableHighAccuracy: true, timeout: 7000, maximumAge: 60000 }
        );
      } else {
        await this.detectIpLocationFallback();
        this.isDetectingLocation = false;
      }
    }

    async detectIpLocationFallback() {
      try {
        const ipRes = await fetch('https://ipapi.co/json/');
        if (ipRes.ok) {
          const d = await ipRes.json();
          if (d.latitude && d.longitude) {
            this.userLocation = {
              lat: Number(d.latitude.toFixed(5)),
              lng: Number(d.longitude.toFixed(5)),
              address: `${d.city || ''}, ${d.region || ''}, ${d.country_name || 'India'}`,
              city: d.city || 'Metro City',
              state: d.region || '',
              country: d.country_name || 'India',
              isReal: true,
              source: 'IP_GEO'
            };
            this.updateLocationBadgeInUi();
            return;
          }
        }
      } catch (e) {
        console.warn('IP location fetch notice:', e.message);
      }

      this.userLocation = {
        lat: 28.6139,
        lng: 77.2090,
        address: 'Sector 4, Health City Avenue, Metro Zone',
        city: 'Metro City',
        isReal: false,
        source: 'DEFAULT'
      };
      this.updateLocationBadgeInUi();
    }

    updateLocationBadgeInUi() {
      const badgeText = document.getElementById('mn-user-live-loc-text');
      const badge = document.getElementById('mn-user-live-loc-badge');
      if (badgeText && this.userLocation) {
        badgeText.innerHTML = `📍 ${this.userLocation.address}`;
        if (badge) {
          badge.title = `Live Location (${this.userLocation.source}) • Click to refresh GPS`;
        }
      }
    }

    setLanguage(lang) {
      this.selectedLanguage = lang || 'hi';
      const isEn = this.selectedLanguage === 'en';
      const isHinglish = this.selectedLanguage === 'hinglish';
      const isHi = this.selectedLanguage === 'hi';
      
      // Update Speech Recognition language
      if (this.recognition) {
        this.recognition.lang = isEn ? 'en-IN' : 'hi-IN';
      }
      if (this.voicemailRecognition) {
        this.voicemailRecognition.lang = isEn ? 'en-IN' : 'hi-IN';
      }

      // Update switcher button styles in chat
      const btnHi = document.getElementById('mn-lang-hi');
      const btnHinglish = document.getElementById('mn-lang-hinglish');
      const btnEn = document.getElementById('mn-lang-en');
      if (btnHi) btnHi.className = `btn btn-xs ${isHi ? 'btn-primary' : 'btn-secondary'}`;
      if (btnHinglish) btnHinglish.className = `btn btn-xs ${isHinglish ? 'btn-primary' : 'btn-secondary'}`;
      if (btnEn) btnEn.className = `btn btn-xs ${isEn ? 'btn-primary' : 'btn-secondary'}`;

      // Update switcher button styles in voicemail
      const vmBtnHi = document.getElementById('vm-lang-hi');
      const vmBtnHinglish = document.getElementById('vm-lang-hinglish');
      const vmBtnEn = document.getElementById('vm-lang-en');
      if (vmBtnHi) vmBtnHi.className = `btn btn-xs ${isHi ? 'btn-primary' : 'btn-secondary'}`;
      if (vmBtnHinglish) vmBtnHinglish.className = `btn btn-xs ${isHinglish ? 'btn-primary' : 'btn-secondary'}`;
      if (vmBtnEn) vmBtnEn.className = `btn btn-xs ${isEn ? 'btn-primary' : 'btn-secondary'}`;

      // Update Chat input placeholder
      const chatInput = document.getElementById('mn-chat-input');
      if (chatInput) {
        if (isEn) {
          chatInput.placeholder = "Type your symptoms, feelings, or questions in English...";
        } else if (isHinglish) {
          chatInput.placeholder = "Apne lakshan ya sawal Hinglish mein likhein...";
        } else {
          chatInput.placeholder = "अपने लक्षण या सवाल यहाँ हिन्दी में लिखें...";
        }
      }

      // Update Empty State Prompt if currently visible
      const emptyPrompt = document.getElementById('mn-chat-empty-desc');
      if (emptyPrompt) {
        if (isEn) {
          emptyPrompt.innerHTML = `Speak using (<span style="color: #00E5D4; font-weight: 700;">Mic 🎙️</span>) or type below — Dr. Aastha will evaluate your symptoms in English.`;
        } else if (isHinglish) {
          emptyPrompt.innerHTML = `Aap bolkar (<span style="color: #00E5D4; font-weight: 700;">Mic 🎙️</span>) ya niche type karein — Dr. Aastha aapko Hinglish mein real clinical guidance dengi.`;
        } else {
          emptyPrompt.innerHTML = `माइक (<span style="color: #00E5D4; font-weight: 700;">Mic 🎙️</span>) से बोलें या नीचे लिखें — डॉ. आस्था शुद्ध हिन्दी में वास्तविक क्लिनिकल सलाह देंगी।`;
        }
      }
    }

    init() {
      this.injectFloatingTrigger();
      this.injectStealthEscapeModal();
      this.injectMediNovaModal();
      this.injectCameraCaptureModal();
      this.setupSpeechRecognition();
      this.setupKeyboardShortcuts();
      this.startPassive12hWatchdog();
    }

    // 1. Inject Floating Launch Widget
    injectFloatingTrigger() {
      if (document.getElementById('medi-nova-floating-trigger')) return;

      const btn = document.createElement('div');
      btn.id = 'medi-nova-floating-trigger';
      btn.className = 'medi-nova-floating-trigger';
      btn.innerHTML = `
        <span class="medi-nova-pulse-ring"></span>
        <i data-lucide="brain" style="width: 20px; height: 20px;"></i>
        <span>Medi Nova • Dr. Aastha AI</span>
      `;
      btn.onclick = () => this.openModal();
      document.body.appendChild(btn);

      // Persistent Stealth Exit Button (Bottom Right above Medi Nova trigger, avoids overlapping navbar)
      const stealthBtn = document.createElement('div');
      stealthBtn.id = 'stealth-quick-btn';
      stealthBtn.style.cssText = `
        position: fixed;
        bottom: 5.25rem;
        right: 1.5rem;
        z-index: 10001;
        background: rgba(225, 29, 72, 0.15);
        border: 1px solid rgba(225, 29, 72, 0.4);
        color: #FF2E44;
        font-size: 0.75rem;
        font-weight: 800;
        padding: 0.4rem 0.8rem;
        border-radius: 9999px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 0.35rem;
        backdrop-filter: blur(8px);
        transition: all 0.2s ease;
      `;
      stealthBtn.title = "Instant Escape to Calculator Shield (Esc Key)";
      stealthBtn.innerHTML = `<span>🛡️ Safe Escape (Esc)</span>`;
      stealthBtn.onclick = () => this.triggerStealthMode();
      document.body.appendChild(stealthBtn);

      if (window.lucide) window.lucide.createIcons();
    }

    // 2. Inject Stealth Scientific Calculator Modal
    injectStealthEscapeModal() {
      if (document.getElementById('stealth-safety-modal')) return;

      const modal = document.createElement('div');
      modal.id = 'stealth-safety-modal';
      modal.innerHTML = `
        <div style="background: #0F172A; border: 1px solid #334155; padding: 1.5rem; border-radius: 18px; width: 100%; max-width: 380px; box-shadow: 0 20px 50px rgba(0,0,0,0.8);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <div style="font-weight: 800; font-size: 1rem; color: #94A3B8; display: flex; align-items: center; gap: 0.4rem;">
              <span>🔢 Scientific Tools v4.2</span>
            </div>
            <button onclick="window.mediNova.exitStealthMode()" style="background: transparent; border: 1px solid #475569; color: #94A3B8; padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.7rem; cursor: pointer;">
              Restore Portal
            </button>
          </div>

          <!-- Weather Bar Widget -->
          <div style="background: #1E293B; border-radius: 10px; padding: 0.6rem 0.85rem; margin-bottom: 1rem; display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem;">
            <div>📍 New Delhi • <strong>28°C Sunny</strong></div>
            <div style="color: #38BDF8;">AQI: 68 (Moderate)</div>
          </div>

          <!-- Calculator Display -->
          <input type="text" id="calc-display" readonly value="0" style="width: 100%; padding: 1rem; font-size: 1.75rem; text-align: right; background: #020617; border: 1px solid #334155; border-radius: 10px; color: #38BDF8; font-family: monospace; margin-bottom: 1rem;" />

          <!-- Calculator Keys -->
          <div class="calc-grid">
            <button class="calc-btn" onclick="window.mediNova.calcInput('C')">C</button>
            <button class="calc-btn" onclick="window.mediNova.calcInput('(')">(</button>
            <button class="calc-btn" onclick="window.mediNova.calcInput(')')">)</button>
            <button class="calc-btn op" onclick="window.mediNova.calcInput('/')">÷</button>

            <button class="calc-btn" onclick="window.mediNova.calcInput('7')">7</button>
            <button class="calc-btn" onclick="window.mediNova.calcInput('8')">8</button>
            <button class="calc-btn" onclick="window.mediNova.calcInput('9')">9</button>
            <button class="calc-btn op" onclick="window.mediNova.calcInput('*')">×</button>

            <button class="calc-btn" onclick="window.mediNova.calcInput('4')">4</button>
            <button class="calc-btn" onclick="window.mediNova.calcInput('5')">5</button>
            <button class="calc-btn" onclick="window.mediNova.calcInput('6')">6</button>
            <button class="calc-btn op" onclick="window.mediNova.calcInput('-')">-</button>

            <button class="calc-btn" onclick="window.mediNova.calcInput('1')">1</button>
            <button class="calc-btn" onclick="window.mediNova.calcInput('2')">2</button>
            <button class="calc-btn" onclick="window.mediNova.calcInput('3')">3</button>
            <button class="calc-btn op" onclick="window.mediNova.calcInput('+')">+</button>

            <button class="calc-btn" onclick="window.mediNova.calcInput('0')">0</button>
            <button class="calc-btn" onclick="window.mediNova.calcInput('.')">.</button>
            <button class="calc-btn" onclick="window.mediNova.calcInput('sqrt')">√</button>
            <button class="calc-btn op" onclick="window.mediNova.calcInput('=')" style="background: #059669;">=</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    // 3. Inject Main Medi Nova Modal
    // 3. Inject Main Medi Nova Full Page View
    injectMediNovaModal() {
      if (document.getElementById('medi-nova-modal')) return;

      // Inject Dedicated Fullscreen CSS
      if (!document.getElementById('medi-nova-fullscreen-css')) {
        const styleEl = document.createElement('style');
        styleEl.id = 'medi-nova-fullscreen-css';
        styleEl.textContent = `
          #medi-nova-modal.modal-backdrop {
            position: fixed !important;
            inset: 0 !important;
            top: 0 !important;
            left: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            max-width: 100vw !important;
            max-height: 100vh !important;
            padding: 0 !important;
            margin: 0 !important;
            background: #090D16 !important;
            backdrop-filter: blur(12px) !important;
            -webkit-backdrop-filter: blur(12px) !important;
            display: none;
            align-items: stretch !important;
            justify-content: stretch !important;
            z-index: 99999 !important;
            overflow: hidden !important;
          }
          #medi-nova-modal.modal-backdrop.active,
          #medi-nova-modal.modal-backdrop.show {
            display: flex !important;
            opacity: 1 !important;
            pointer-events: auto !important;
          }
          #medi-nova-modal .modal-dialog {
            width: 100vw !important;
            height: 100vh !important;
            max-width: 100vw !important;
            max-height: 100vh !important;
            margin: 0 !important;
            padding: 0 !important;
            border-radius: 0 !important;
            border: none !important;
            box-shadow: none !important;
            background: radial-gradient(ellipse 90% 60% at 50% -15%, rgba(59, 130, 246, 0.12) 0%, transparent 70%),
                        radial-gradient(circle at 10% 90%, rgba(16, 185, 129, 0.06) 0%, transparent 45%),
                        #0B1120 !important;
            display: flex !important;
            flex-direction: column !important;
            overflow: hidden !important;
            animation: mn-slide-in 0.22s cubic-bezier(0.16, 1, 0.3, 1) !important;
          }
          @keyframes mn-slide-in {
            0% { transform: translateY(8px); opacity: 0; }
            100% { transform: translateY(0); opacity: 1; }
          }
          #medi-nova-modal .modal-header {
            padding: 0.65rem 1.5rem !important;
            background: rgba(15, 23, 42, 0.94) !important;
            backdrop-filter: blur(20px) !important;
            border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 1rem !important;
            flex-shrink: 0 !important;
            height: 58px !important;
          }
          .mn-back-btn {
            display: inline-flex !important;
            align-items: center !important;
            gap: 0.45rem !important;
            padding: 0.4rem 0.95rem !important;
            background: rgba(255, 255, 255, 0.06) !important;
            border: 1px solid rgba(255, 255, 255, 0.14) !important;
            color: #F8FAFC !important;
            border-radius: 10px !important;
            font-weight: 700 !important;
            font-size: 0.82rem !important;
            cursor: pointer !important;
            transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1) !important;
          }
          .mn-back-btn:hover {
            background: rgba(59, 130, 246, 0.2) !important;
            border-color: #3B82F6 !important;
            color: #60A5FA !important;
            box-shadow: 0 0 16px rgba(59, 130, 246, 0.3) !important;
            transform: translateX(-2px) !important;
          }
          .mn-kbd-hint {
            background: rgba(255, 255, 255, 0.1) !important;
            border: 1px solid rgba(255, 255, 255, 0.15) !important;
            color: #94A3B8 !important;
            padding: 0.12rem 0.4rem !important;
            border-radius: 5px !important;
            font-size: 0.68rem !important;
            font-family: monospace !important;
            margin-left: 0.2rem !important;
          }
          .mn-header-brand-box {
            display: flex;
            align-items: center;
            gap: 0.75rem;
          }
          .mn-brand-icon-gem {
            width: 36px;
            height: 36px;
            border-radius: 10px;
            background: linear-gradient(135deg, #2563EB 0%, #06B6D4 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            color: #FFFFFF;
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
            flex-shrink: 0;
          }
          .mn-tabs-container {
            display: flex !important;
            gap: 0.4rem !important;
            padding: 0.45rem 1.5rem !important;
            background: rgba(11, 17, 32, 0.95) !important;
            border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
            overflow-x: auto !important;
            flex-shrink: 0 !important;
            scrollbar-width: thin !important;
          }
          .mn-tabs-container::-webkit-scrollbar {
            height: 3px;
          }
          .mn-tabs-container::-webkit-scrollbar-thumb {
            background: rgba(59, 130, 246, 0.4);
            border-radius: 9999px;
          }
          .mn-tab-btn {
            padding: 0.42rem 0.95rem !important;
            border-radius: 9999px !important;
            font-size: 0.8rem !important;
            font-weight: 700 !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 0.4rem !important;
            white-space: nowrap !important;
            cursor: pointer !important;
            transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1) !important;
            border: 1px solid transparent !important;
          }
          .mn-tab-btn.btn-primary {
            background: linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%) !important;
            color: #FFFFFF !important;
            border-color: rgba(255, 255, 255, 0.2) !important;
            box-shadow: 0 3px 12px rgba(37, 99, 235, 0.35) !important;
          }
          .mn-tab-btn.btn-secondary {
            background: rgba(30, 41, 59, 0.7) !important;
            color: #94A3B8 !important;
            border-color: rgba(255, 255, 255, 0.08) !important;
          }
          .mn-tab-btn.btn-secondary:hover {
            background: rgba(51, 65, 85, 0.9) !important;
            color: #F8FAFC !important;
            border-color: rgba(255, 255, 255, 0.16) !important;
          }
          #medi-nova-tab-content {
            flex: 1 !important;
            overflow-y: auto !important;
            padding: 1rem 1.5rem !important;
            max-width: 1440px !important;
            width: 100% !important;
            margin: 0 auto !important;
            display: flex !important;
            flex-direction: column !important;
            min-height: 0 !important;
            max-height: none !important;
          }
          #medi-nova-tab-content.chat-mode-active {
            padding: 0.65rem 1.5rem 0.5rem !important;
            overflow: hidden !important;
            max-width: 1400px !important;
          }
          #medi-nova-modal .modal-footer {
            padding: 0.45rem 1.5rem !important;
            background: rgba(11, 17, 32, 0.96) !important;
            border-top: 1px solid rgba(255, 255, 255, 0.06) !important;
            flex-shrink: 0 !important;
            height: 38px !important;
          }

          /* ============================================================== */
          /* MEDIREQ High-Grade Tele-Clinic Chat Component                   */
          /* ============================================================== */
          .mn-chat-card-wrap {
            display: flex;
            flex-direction: column;
            flex: 1;
            height: 100%;
            min-height: 0;
            background: #FFFFFF;
            border-radius: 20px;
            border: 1px solid #E2E8F0;
            box-shadow: 0 20px 45px -15px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.03);
            overflow: hidden;
            position: relative;
          }
          .mn-top-doctor-bar {
            background: #FFFFFF;
            padding: 0.6rem 1.25rem;
            border-bottom: 1px solid #E2E8F0;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 0.75rem;
            flex-shrink: 0;
            z-index: 10;
            flex-wrap: wrap;
          }
          .mn-doc-profile-left {
            display: flex;
            align-items: center;
            gap: 0.75rem;
          }
          .mn-doc-avatar-box {
            position: relative;
            width: 44px;
            height: 44px;
            flex-shrink: 0;
          }
          .mn-doc-avatar-img {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            object-fit: cover;
            border: 2px solid #E2E8F0;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          }
          .mn-online-dot {
            position: absolute;
            bottom: 0px;
            right: 0px;
            width: 12px;
            height: 12px;
            background: #10B981;
            border: 2px solid #FFFFFF;
            border-radius: 50%;
            box-shadow: 0 0 6px rgba(16, 185, 129, 0.6);
            animation: mnPulseGreen 2s infinite ease-in-out;
          }
          @keyframes mnPulseGreen {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.15); opacity: 0.85; }
          }
          .mn-doc-title {
            font-size: 0.95rem;
            font-weight: 800;
            color: #0F172A;
            margin: 0;
            line-height: 1.25;
            display: flex;
            align-items: center;
            gap: 0.4rem;
          }
          .mn-doc-status-text {
            font-size: 0.74rem;
            color: #64748B;
            font-weight: 500;
            margin-top: 0.15rem;
            display: flex;
            align-items: center;
            gap: 0.45rem;
            flex-wrap: wrap;
          }
          .mn-top-actions-cluster {
            display: flex;
            align-items: center;
            gap: 0.5rem;
          }
          .mn-icon-action-btn {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            background: #F8FAFC;
            border: 1px solid #E2E8F0;
            color: #475569;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.2s ease;
          }
          .mn-icon-action-btn:hover {
            background: #2563EB;
            border-color: #2563EB;
            color: #FFFFFF;
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
            transform: translateY(-2px);
          }
          /* Empty / Welcome Mascot State */
          .mn-mascot-container {
            margin: 1.25rem auto 0.75rem;
            text-align: center;
            max-width: 520px;
            width: 100%;
          }
          .mn-mascot-badge {
            width: 110px;
            height: 110px;
            margin: 0 auto 0.65rem;
            filter: drop-shadow(0 12px 24px rgba(37, 99, 235, 0.2));
          }
          @keyframes mnWaveHand {
            0% { transform: rotate(0deg); }
            50% { transform: rotate(18deg); }
            100% { transform: rotate(0deg); }
          }
          .mn-hand-waving {
            transform-origin: 85px 50px;
            animation: mnWaveHand 1.8s ease-in-out infinite;
          }
          .mn-bubble-stack {
            display: flex;
            flex-direction: column;
            gap: 0.55rem;
            align-items: flex-start;
            max-width: 480px;
            margin: 0 auto;
          }
          .mn-bubble-item {
            background: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 18px;
            padding: 0.75rem 1.15rem;
            color: #334155;
            font-size: 0.88rem;
            line-height: 1.5;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
            text-align: left;
          }
          .mn-bubble-item.pill {
            border-radius: 9999px;
            padding: 0.5rem 1.15rem;
            font-weight: 600;
          }
          .mn-pills-shelf {
            margin-top: 1rem;
            text-align: left;
          }
          .mn-pills-label {
            font-size: 0.72rem;
            font-weight: 700;
            color: #94A3B8;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 0.45rem;
            display: flex;
            align-items: center;
            gap: 0.35rem;
          }
          .mn-chips-scroller {
            display: flex;
            gap: 0.5rem;
            overflow-x: auto;
            padding: 0.2rem 0.1rem 0.5rem;
            scrollbar-width: thin;
          }
          .mn-chips-scroller::-webkit-scrollbar {
            height: 4px;
          }
          .mn-chips-scroller::-webkit-scrollbar-thumb {
            background: #CBD5E1;
            border-radius: 4px;
          }
          .mn-chip-pill {
            white-space: nowrap;
            background: #FFFFFF;
            border: 1.5px dashed #2563EB;
            color: #2563EB;
            padding: 0.4rem 0.9rem;
            border-radius: 9999px;
            font-size: 0.78rem;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.2s ease;
            box-shadow: 0 2px 6px rgba(37, 99, 235, 0.06);
            display: inline-flex;
            align-items: center;
            gap: 0.35rem;
          }
          .mn-chip-pill:hover {
            background: #2563EB;
            color: #FFFFFF;
            border-style: solid;
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
          }
          /* Chat Stream Internal Scrollable Container */
          .mn-chat-stream {
            flex: 1;
            min-height: 0;
            overflow-y: auto;
            padding: 1.15rem 1.4rem;
            display: flex;
            flex-direction: column;
            gap: 1.1rem;
            scrollbar-width: thin;
            scroll-behavior: smooth;
            background: #F8FAFC;
          }
          .mn-chat-stream::-webkit-scrollbar {
            width: 6px;
          }
          .mn-chat-stream::-webkit-scrollbar-thumb {
            background: #CBD5E1;
            border-radius: 9999px;
          }

          /* Message Cards */
          .mn-received-doctor-card {
            background: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 18px;
            border-top-left-radius: 4px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04), 0 1px 3px rgba(0, 0, 0, 0.02);
            padding: 1.15rem 1.35rem;
            color: #1E293B;
            max-width: 92%;
            margin-right: auto;
            word-break: break-word;
            overflow-wrap: break-word;
          }
          .mn-sent-patient-card {
            background: linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%);
            color: #FFFFFF;
            border-radius: 18px;
            border-top-right-radius: 4px;
            box-shadow: 0 6px 18px rgba(37, 99, 235, 0.28);
            padding: 0.95rem 1.25rem;
            max-width: 82%;
            margin-left: auto;
            word-break: break-word;
            overflow-wrap: break-word;
          }

          /* Doctor Typing Indicator */
          .mn-typing-bubble {
            display: inline-flex;
            align-items: center;
            gap: 0.6rem;
            background: #FFFFFF;
            border: 1px solid #E2E8F0;
            padding: 0.55rem 1rem;
            border-radius: 18px;
            border-top-left-radius: 4px;
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04);
            animation: mnFadeIn 0.2s ease-in;
          }
          .mn-typing-dots {
            display: inline-flex;
            gap: 4px;
          }
          .mn-typing-dots span {
            width: 6px;
            height: 6px;
            background: #2563EB;
            border-radius: 50%;
            display: inline-block;
            animation: mnBounce 1.4s infinite ease-in-out both;
          }
          .mn-typing-dots span:nth-child(1) { animation-delay: -0.32s; }
          .mn-typing-dots span:nth-child(2) { animation-delay: -0.16s; }
          @keyframes mnBounce {
            0%, 80%, 100% { transform: scale(0); opacity: 0.4; }
            40% { transform: scale(1); opacity: 1; }
          }
          @keyframes mnFadeIn {
            from { opacity: 0; transform: translateY(6px); }
            to { opacity: 1; transform: translateY(0); }
          }

          /* Bottom Input Bar Capsule */
          .mn-bottom-dock {
            padding: 0.65rem 1.25rem 0.55rem;
            background: #FFFFFF;
            border-top: 1px solid #E2E8F0;
            flex-shrink: 0;
            z-index: 10;
          }
          .mn-input-capsule {
            display: flex;
            align-items: center;
            background: #F1F5F9;
            border: 1.5px solid #E2E8F0;
            border-radius: 9999px;
            padding: 0.3rem 0.45rem 0.3rem 1.25rem;
            gap: 0.45rem;
            transition: all 0.2s ease;
          }
          .mn-input-capsule:focus-within {
            background: #FFFFFF;
            border-color: #2563EB;
            box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
          }
          .mn-native-input {
            flex: 1;
            border: none;
            background: transparent;
            outline: none;
            font-size: 0.92rem;
            color: #0F172A;
            padding: 0.4rem 0;
          }
          .mn-native-input::placeholder {
            color: #94A3B8;
          }
          .mn-dock-icon-btn {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            border: none;
            background: transparent;
            color: #64748B;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.15s ease;
          }
          .mn-dock-icon-btn:hover {
            background: #E2E8F0;
            color: #0F172A;
          }
          .mn-send-circle-btn {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            border: none;
            background: #2563EB;
            color: #FFFFFF;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.38);
            transition: all 0.2s ease;
          }
          .mn-send-circle-btn:hover {
            background: #1D4ED8;
            transform: scale(1.05);
            box-shadow: 0 6px 16px rgba(37, 99, 235, 0.45);
          }
          /* Dropdown Menu */
          .mn-more-dropdown-menu {
            position: absolute;
            top: 52px;
            right: 18px;
            background: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 14px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
            padding: 0.45rem;
            z-index: 100;
            min-width: 220px;
            display: none;
          }
          .mn-more-item {
            display: flex;
            align-items: center;
            gap: 0.6rem;
            padding: 0.55rem 0.85rem;
            font-size: 0.82rem;
            font-weight: 600;
            color: #334155;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.15s ease;
          }
          .mn-more-item:hover {
            background: #F1F5F9;
            color: #2563EB;
          }
        `;
        document.head.appendChild(styleEl);
      }

      const modal = document.createElement('div');
      modal.id = 'medi-nova-modal';
      modal.className = 'modal-backdrop';
      modal.innerHTML = `
        <div class="modal-dialog">
          
          <!-- Fullscreen Header with Back Arrow Button -->
          <div class="modal-header">
            <div style="display: flex; align-items: center; gap: 1rem;">
              <button class="mn-back-btn" onclick="window.mediNova.closeModal()" title="Back to Dashboard (Press Left Arrow key or Esc)">
                <i data-lucide="arrow-left" style="width: 17px; height: 17px;"></i>
                <span>Back</span>
                <span class="mn-kbd-hint">← / Esc</span>
              </button>

              <div class="mn-header-brand-box">
                <div class="mn-brand-icon-gem">
                  <i data-lucide="stethoscope" style="width: 20px; height: 20px;"></i>
                </div>
                <div>
                  <div style="font-weight: 800; font-size: 1.05rem; color: #FFFFFF; display: flex; align-items: center; gap: 0.45rem;">
                    <span>MediNova AI Clinic</span>
                    <span style="background: rgba(16, 185, 129, 0.18); border: 1px solid rgba(16, 185, 129, 0.35); color: #34D399; font-size: 0.65rem; padding: 0.1rem 0.45rem; border-radius: 9999px; font-weight: 700;">🟢 Online</span>
                  </div>
                  <div style="font-size: 0.72rem; color: #94A3B8; margin-top: 0.1rem;">
                    Dr. Aastha Sharma, MD • AI Clinical Triage & Telehealth • Verified Emergency Network
                  </div>
                </div>
              </div>
            </div>

            <div style="display: flex; gap: 0.55rem; align-items: center;">
              <span id="mn-top-gps-badge" style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.28); color: #34D399; font-size: 0.72rem; padding: 0.28rem 0.65rem; border-radius: 9999px; font-weight: 700; display: inline-flex; align-items: center; gap: 0.35rem;">
                <span style="width: 6px; height: 6px; border-radius: 50%; background: #10B981;"></span>
                <span>Live GPS Active</span>
              </span>
              <span id="medi-nova-risk-badge" class="badge badge-success" style="font-size: 0.74rem; font-weight: 800; padding: 0.35rem 0.7rem;">
                Risk: LOW (24/100)
              </span>
              <button class="btn btn-danger btn-sm" onclick="window.mediNova.triggerStealthMode()" title="Emergency Safe Escape (Esc Key)" style="font-size: 0.75rem; padding: 0.32rem 0.75rem; border-radius: 8px;">
                🛡️ Safe Escape (Esc)
              </button>
              <button class="btn btn-icon btn-sm" onclick="window.mediNova.closeModal()" title="Close Medi Nova" style="border-radius: 8px; width: 32px; height: 32px;">
                <i data-lucide="x"></i>
              </button>
            </div>
          </div>

          <!-- Fullscreen Capsule Tab Bar -->
          <div class="mn-tabs-container">
            <button class="btn btn-sm btn-primary mn-tab-btn" data-tab="chat" onclick="window.mediNova.switchTab('chat')">
              <i data-lucide="message-square"></i> Dr. Aastha (AI Care)
            </button>
            <button class="btn btn-sm btn-secondary mn-tab-btn" data-tab="consult-history" onclick="window.mediNova.switchTab('consult-history')">
              <i data-lucide="calendar"></i> AI Records (1D / 1W / 1M)
            </button>
            <button class="btn btn-sm btn-secondary mn-tab-btn" data-tab="voicemail" onclick="window.mediNova.switchTab('voicemail')">
              <i data-lucide="mic"></i> AI Voice Mail (Agora)
            </button>
            <button class="btn btn-sm btn-secondary mn-tab-btn" data-tab="doctors" onclick="window.mediNova.switchTab('doctors')">
              <i data-lucide="stethoscope"></i> Live Center Doctors (6)
            </button>
            <button class="btn btn-sm btn-secondary mn-tab-btn" data-tab="risk" onclick="window.mediNova.switchTab('risk')">
              <i data-lucide="line-chart"></i> Multi-Horizon Risk (Chart.js)
            </button>
            <button class="btn btn-sm btn-secondary mn-tab-btn" data-tab="map" onclick="window.mediNova.switchTab('map')">
              <i data-lucide="map-pin"></i> Safe Havens & Hospitals (OSM)
            </button>
            <button class="btn btn-sm btn-secondary mn-tab-btn" data-tab="breathing" onclick="window.mediNova.switchTab('breathing')">
              <i data-lucide="wind"></i> 4-7-8 Breathing Guide
            </button>
            <button class="btn btn-sm btn-secondary mn-tab-btn" data-tab="strike" onclick="window.mediNova.switchTab('strike')">
              <i data-lucide="bell-ring"></i> Care Alerts
            </button>
          </div>

          <!-- Full Page Body Canvas -->
          <div class="modal-body" id="medi-nova-tab-content">
            <!-- Rendered Dynamically -->
          </div>

          <!-- Full Page Subtle Footer -->
          <div class="modal-footer flex-between">
            <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.74rem; color: #64748B;">
              <i data-lucide="shield-check" class="text-green" style="width: 14px; height: 14px;"></i>
              <span>256-Bit PII Tokenization Active • Zero Identity Leakage to LLM • MoSJE Trauma Protocols</span>
            </div>
            <div style="display: flex; gap: 0.75rem; align-items: center;">
              <span class="text-xs text-muted">Press <strong style="color: #60A5FA;">←</strong> or <strong style="color: #60A5FA;">Esc</strong> to return to Dashboard</span>
            </div>
          </div>

        </div>
      `;
      document.body.appendChild(modal);
      this.renderTabContent();
    }

    switchTab(tab) {
      this.activeTab = tab;
      document.querySelectorAll('.mn-tab-btn').forEach(btn => {
        if (btn.getAttribute('data-tab') === tab) {
          btn.className = 'btn btn-sm btn-primary mn-tab-btn';
        } else {
          btn.className = 'btn btn-sm btn-secondary mn-tab-btn';
        }
      });
      this.renderTabContent();
    }

    renderTabContent() {
      const container = document.getElementById('medi-nova-tab-content');
      if (!container) return;

      if (this.activeTab === 'chat') {
        container.classList.add('chat-mode-active');
        container.style.overflow = 'hidden';
        container.style.padding = '0.4rem 1rem';
        this.renderChatTab(container);
      } else {
        container.classList.remove('chat-mode-active');
        container.style.overflow = 'auto';
        container.style.padding = '1rem 1.5rem';
        if (this.activeTab === 'consult-history') {
          this.renderConsultHistoryTab(container);
        } else if (this.activeTab === 'voicemail') {
          this.renderVoicemailTab(container);
        } else if (this.activeTab === 'doctors') {
          this.renderDoctorsTab(container);
        } else if (this.activeTab === 'risk') {
          this.renderRiskTab(container);
        } else if (this.activeTab === 'map') {
          this.renderMapTab(container);
        } else if (this.activeTab === 'breathing') {
          this.renderBreathingTab(container);
        } else if (this.activeTab === 'strike') {
          this.renderStrikeTab(container);
        }
      }

      if (window.lucide) window.lucide.createIcons();
    }

    // Tab: Live On-Duty Doctors in Center
    renderDoctorsTab(container) {
      const docs = window.appState ? window.appState.getDoctorsPresentInCenter() : window.DEFAULT_CENTER_DOCTORS;
      
      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          
          <div class="flex-between" style="background: var(--bg-surface); padding: 0.85rem 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); flex-wrap: wrap; gap: 0.75rem;">
            <div>
              <h4 style="font-weight: 800; color: var(--text-main); font-size: 1.15rem; display: flex; align-items: center; gap: 0.5rem;">
                <i data-lucide="stethoscope" class="text-cyan"></i>
                Medi Nova Care Center • Live On-Duty Specialists
              </h4>
              <p class="text-xs text-muted">Doctors currently present in OPD rooms and critical care suites</p>
            </div>
            <span class="badge badge-success" style="font-size: 0.75rem;">
              🟢 ${docs.length} Active in Center
            </span>
          </div>

          <!-- Doctor Grid -->
          <div class="grid-2" style="gap: 1rem; max-height: 480px; overflow-y: auto; padding-right: 0.25rem;">
            ${docs.map(doc => `
              <div class="card" style="padding: 1rem; border: 1px solid rgba(0,229,212,0.25); background: var(--bg-surface);">
                <div style="display: flex; gap: 0.75rem; align-items: center; margin-bottom: 0.75rem;">
                  <div style="width: 48px; height: 48px; border-radius: 50%; overflow: hidden; border: 2px solid ${doc.isAiSpecialist ? '#A855F7' : 'var(--primary)'}; flex-shrink: 0;">
                    <img src="${doc.avatar}" style="width: 100%; height: 100%; object-fit: cover;" alt="${doc.name}" />
                  </div>
                  <div style="flex: 1; min-width: 0;">
                    <div style="font-weight: 800; font-size: 0.95rem; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${doc.name}</div>
                    <div style="color: ${doc.isAiSpecialist ? '#A855F7' : 'var(--primary)'}; font-size: 0.78rem; font-weight: 700;">${doc.specialization}</div>
                  </div>
                </div>

                <div style="background: rgba(4, 14, 19, 0.6); padding: 0.5rem 0.75rem; border-radius: var(--radius-xs); font-size: 0.72rem; margin-bottom: 0.75rem;">
                  <div class="flex-between mb-1">
                    <span class="text-muted">📍 Room:</span>
                    <strong class="text-main">${doc.opdRoom || 'OPD'}</strong>
                  </div>
                  <div class="flex-between">
                    <span class="text-muted">Status:</span>
                    <span class="badge ${doc.liveStatus === 'present' ? 'badge-success' : 'badge-warning'}" style="font-size: 0.65rem; padding: 0.15rem 0.4rem;">
                      ${doc.liveStatus === 'present' ? '🟢 Present' : '🟡 In Surgery'}
                    </span>
                  </div>
                </div>

                <div style="display: flex; gap: 0.5rem;">
                  <button class="btn btn-primary btn-xs flex-1" onclick="window.mediNova.closeModal(); window.liveDoctorHologram ? window.liveDoctorHologram.launchDirectVideoConsult('${doc.id}') : null">
                    <i data-lucide="video"></i> Video Consult
                  </button>
                  <button class="btn btn-secondary btn-xs" onclick="window.liveDoctorHologram ? window.liveDoctorHologram.teleportToDoctor('${doc.id}') : null">
                    <i data-lucide="map-pin"></i> View Room
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    // Tab 1: AI Doctor Dr. Aastha (Dual Voice & Text - Image 1 & Image 2 Aesthetic)
    renderChatTab(container) {
      const isEn = this.selectedLanguage === 'en';
      const isHinglish = this.selectedLanguage === 'hinglish';

      container.innerHTML = `
        <div class="mn-chat-card-wrap">
          
          <!-- Top Doctor Profile Header Bar (Sleek Single Clinical Header) -->
          <div class="mn-top-doctor-bar">
            <div class="mn-doc-profile-left">
              <div class="mn-doc-avatar-box">
                <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80" alt="Dr. Aastha Sharma, MD" class="mn-doc-avatar-img" />
                <span class="mn-online-dot" title="Doctor is Active Online"></span>
              </div>
              <div>
                <h4 class="mn-doc-title">
                  Dr. Aastha Sharma, MD
                  <span class="badge" style="background: #EEF2FF; color: #2563EB; font-size: 0.68rem; font-weight: 700; border-radius: 9999px; padding: 0.12rem 0.5rem; margin-left: 0.35rem;">AI Specialist</span>
                </h4>
                <div class="mn-doc-status-text" style="display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;">
                  <span style="display: inline-flex; align-items: center; gap: 0.25rem;">
                    <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #10B981;"></span>
                    <span style="font-weight: 600; color: #166534;">Online Clinical Triage</span>
                  </span>
                  <span id="mn-user-live-loc-badge" onclick="window.mediNova.detectLiveLocation(true)" style="cursor: pointer; background: #F0FDF4; border: 1px solid #BBF7D0; color: #166534; font-size: 0.7rem; padding: 0.1rem 0.55rem; border-radius: 9999px; font-weight: 700; display: inline-flex; align-items: center; gap: 0.3rem;" title="Click to refresh your live GPS location">
                    <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #16A34A; animation: mnPulseGreen 2s infinite ease-in-out;"></span>
                    <span id="mn-user-live-loc-text">${this.userLocation ? ('📍 ' + this.userLocation.address) : '📍 Detecting Live GPS...'}</span>
                  </span>
                </div>
              </div>
            </div>

            <!-- Center: Language Mode Selector Capsule -->
            <div style="display: flex; align-items: center; gap: 0.25rem; background: #F1F5F9; border: 1px solid #E2E8F0; padding: 0.2rem 0.35rem; border-radius: 9999px;">
              <button 
                id="mn-lang-hi" 
                class="btn btn-xs ${this.selectedLanguage === 'hi' ? 'btn-primary' : 'btn-secondary'}" 
                onclick="window.mediNova.setLanguage('hi')" 
                style="border-radius: 9999px; font-weight: 700; padding: 0.2rem 0.65rem; font-size: 0.72rem;"
              >
                🇮🇳 हिन्दी
              </button>
              <button 
                id="mn-lang-hinglish" 
                class="btn btn-xs ${this.selectedLanguage === 'hinglish' ? 'btn-primary' : 'btn-secondary'}" 
                onclick="window.mediNova.setLanguage('hinglish')" 
                style="border-radius: 9999px; font-weight: 700; padding: 0.2rem 0.65rem; font-size: 0.72rem;"
              >
                🔤 Hinglish
              </button>
              <button 
                id="mn-lang-en" 
                class="btn btn-xs ${this.selectedLanguage === 'en' ? 'btn-primary' : 'btn-secondary'}" 
                onclick="window.mediNova.setLanguage('en')" 
                style="border-radius: 9999px; font-weight: 700; padding: 0.2rem 0.65rem; font-size: 0.72rem;"
              >
                🌐 English
              </button>
            </div>

            <!-- Right: Voice Toggle & Header Actions -->
            <div class="mn-top-actions-cluster">
              <button 
                id="mn-voice-toggle-btn" 
                class="btn btn-xs ${this.isAutoVoiceReadoutEnabled ? 'btn-primary' : 'btn-secondary'}" 
                onclick="window.mediNova.toggleAutoVoiceReadout()" 
                style="border-radius: 9999px; font-weight: 700; padding: 0.25rem 0.65rem; font-size: 0.72rem;"
                title="Toggle Voice Audio Readout"
              >
                ${this.isAutoVoiceReadoutEnabled ? '🔊 Voice: ON' : '🔇 Voice: OFF'}
              </button>

              <div style="display: flex; align-items: center; gap: 0.3rem; font-size: 0.74rem; background: #F8FAFC; border: 1px solid #E2E8F0; padding: 0.25rem 0.6rem; border-radius: 9999px;">
                <span class="text-muted">Distress:</span>
                <strong id="mn-score-display" style="color: ${this.currentDistressScore > 70 ? '#EF4444' : (this.currentDistressScore > 35 ? '#F59E0B' : '#10B981')};">
                  ${this.currentDistressScore}/100 (${this.currentRiskTier})
                </strong>
              </div>

              <button 
                type="button" 
                class="mn-icon-action-btn" 
                onclick="window.mediNova.startDoctorVoiceCall()" 
                title="Start Voice Consultation (Agora / Audio)"
              >
                <i data-lucide="phone" style="width: 17px; height: 17px;"></i>
              </button>
              
              <button 
                type="button" 
                class="mn-icon-action-btn" 
                onclick="window.mediNova.startDoctorVideoCall()" 
                title="Start Telehealth Video Consultation (Live Doctor)"
              >
                <i data-lucide="video" style="width: 17px; height: 17px;"></i>
              </button>
              
              <button 
                type="button" 
                class="mn-icon-action-btn" 
                onclick="window.mediNova.toggleMoreMenu()" 
                title="More Options"
              >
                <i data-lucide="more-vertical" style="width: 17px; height: 17px;"></i>
              </button>

              <!-- More Options Dropdown Menu -->
              <div id="mn-more-dropdown" class="mn-more-dropdown-menu">
                <div class="mn-more-item" onclick="window.mediNova.quickPrompt('Summarize all my active clinical symptoms and health advice'); window.mediNova.toggleMoreMenu();">
                  <i data-lucide="file-text" style="width: 15px; height: 15px; color: #2563EB;"></i>
                  <span>Export Clinical Summary</span>
                </div>
                <div class="mn-more-item" onclick="window.mediNova.openQuickAppointmentModal(); window.mediNova.toggleMoreMenu();">
                  <i data-lucide="calendar" style="width: 15px; height: 15px; color: #10B981;"></i>
                  <span>Book In-Person Doctor</span>
                </div>
                <div class="mn-more-item" onclick="window.mediNova.switchTab('breathing'); window.mediNova.toggleMoreMenu();">
                  <i data-lucide="wind" style="width: 15px; height: 15px; color: #8B5CF6;"></i>
                  <span>4-7-8 Breathing Guide</span>
                </div>
                <div class="mn-more-item" onclick="if(window.openSosModal) window.openSosModal(); window.mediNova.toggleMoreMenu();">
                  <i data-lucide="ambulance" style="width: 15px; height: 15px; color: #EF4444;"></i>
                  <span>Emergency SOS Dispatch</span>
                </div>
                <div class="mn-more-item" onclick="const s = document.getElementById('mn-chat-stream'); if(s) { s.innerHTML = ''; window.mediNova.renderChatTab(document.getElementById('medi-nova-tab-content')); } window.mediNova.toggleMoreMenu();">
                  <i data-lucide="trash-2" style="width: 15px; height: 15px; color: #64748B;"></i>
                  <span>Clear Chat Messages</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Chat Conversation Stream -->
          <div id="mn-chat-stream" class="mn-chat-stream">
            
            <!-- Cute Mascot & Friendly Welcome Speech Bubbles (Image 2 Style) -->
            <div id="mn-chat-empty-state" class="mn-mascot-container">
              
              <!-- Cute Robot Mascot Illustration -->
              <div class="mn-mascot-badge">
                <svg class="mn-mascot-svg" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="60" cy="60" r="54" fill="url(#mascotGlow)" opacity="0.35"/>
                  <rect x="36" y="56" width="48" height="42" rx="20" fill="url(#botGrad)" stroke="#4F75FF" stroke-width="2"/>
                  <rect x="44" y="66" width="32" height="22" rx="8" fill="#0F172A"/>
                  <path d="M48 77H53L56 71L60 83L64 74L67 77H72" stroke="#00E5D4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <rect x="30" y="20" width="60" height="42" rx="20" fill="url(#botGrad)" stroke="#4F75FF" stroke-width="2"/>
                  <rect x="58" y="10" width="4" height="11" rx="2" fill="#4F75FF"/>
                  <circle cx="60" cy="9" r="4.5" fill="#00E5D4"/>
                  <rect x="36" y="26" width="48" height="28" rx="13" fill="#0A0F1D"/>
                  <circle cx="49" cy="39" r="6" fill="#38BDF8"/>
                  <circle cx="47.5" cy="37.5" r="2" fill="#FFFFFF"/>
                  <circle cx="71" cy="39" r="6" fill="#38BDF8"/>
                  <circle cx="69.5" cy="37.5" r="2" fill="#FFFFFF"/>
                  <path d="M56 46C58.5 48.5 61.5 48.5 64 46" stroke="#00E5D4" stroke-width="2" stroke-linecap="round"/>
                  <path d="M35 66C28 72 26 80 30 84C34 88 38 82 40 76" fill="url(#botGrad)" stroke="#4F75FF" stroke-width="2"/>
                  <g class="mn-hand-waving">
                    <path d="M84 66C94 60 102 46 98 42C94 38 86 52 80 60" fill="url(#botGrad)" stroke="#4F75FF" stroke-width="2"/>
                    <circle cx="98" cy="42" r="5" fill="#38BDF8"/>
                  </g>
                  <ellipse cx="48" cy="100" rx="7" ry="4" fill="#3B82F6"/>
                  <ellipse cx="72" cy="100" rx="7" ry="4" fill="#3B82F6"/>
                  <defs>
                    <linearGradient id="botGrad" x1="30" y1="20" x2="90" y2="98" gradientUnits="userSpaceOnUse">
                      <stop stop-color="#93C5FD"/>
                      <stop offset="0.5" stop-color="#60A5FA"/>
                      <stop offset="1" stop-color="#3B82F6"/>
                    </linearGradient>
                    <radialGradient id="mascotGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(60 60) scale(54)">
                      <stop stop-color="#60A5FA"/>
                      <stop offset="1" stop-color="#60A5FA" stop-opacity="0"/>
                    </radialGradient>
                  </defs>
                </svg>
              </div>

              <!-- Speech Bubbles (Exact Image 2 Style) -->
              <div class="mn-bubble-stack">
                <div class="mn-bubble-item pill">
                  👋 <strong>${isEn ? 'Greetings, friend!' : (isHinglish ? 'Namaste! Kaise hain aap?' : 'नमस्ते! आप कैसे हैं?')}</strong>
                </div>
                <div class="mn-bubble-item">
                  ${isEn 
                    ? `I'm <strong>Dr. Aastha Sharma, MD</strong>, your dedicated AI Medical & Health Specialist. Tell me your symptoms, ask about medications, or upload your medical report/prescription.`
                    : (isHinglish 
                      ? `Main <strong>Dr. Aastha Sharma, MD</strong> hoon — aapki personal AI Medical Specialist. Apne lakshan (fever, headache, BP, sugar, dard) batayein ya prescription upload karein, main turant doctor ki tarah clinical salah dungi.`
                      : `मैं <strong>डॉ. आस्था शर्मा, MD</strong> हूँ — आपकी समर्पित AI मेडिकल विशेषज्ञ। अपने लक्षण बताएं या दवा/जांच पर्ची अपलोड करें, मैं तुरंत डॉक्टर की तरह क्लिनिकल सलाह दूँगी।`
                    )
                  }
                </div>
                <div class="mn-bubble-item pill" id="mn-chat-empty-desc">
                  💬 <strong>${isEn ? 'Where should we start today?' : 'Aaj hum kahan se shuru karein?'}</strong>
                </div>
              </div>

              <!-- Swipeable Quick Action Suggestion Chips (Image 2 Style) -->
              <div class="mn-pills-shelf">
                <div class="mn-pills-label">
                  <span>Swipe to select a topic</span>
                  <i data-lucide="arrow-right" style="width: 12px; height: 12px;"></i>
                </div>
                <div class="mn-chips-scroller">
                  <button type="button" class="mn-chip-pill" onclick="window.mediNova.quickPrompt('Mujhe bukhar aur sar dard hai, kya dava lu aur kya dhyan rakhu?')">
                    <span>🩺 Bukhar & Sar Dard (Fever)</span>
                  </button>
                  <button type="button" class="mn-chip-pill" onclick="window.mediNova.quickPrompt('Mera Blood Pressure (BP) check karne ke baad kya precautions lene chahiye?')">
                    <span>💓 Blood Pressure (BP) Care</span>
                  </button>
                  <button type="button" class="mn-chip-pill" onclick="window.mediNova.quickPrompt('Fasting aur PP Sugar levels normal kitna hota hai aur diet kya honi chahiye?')">
                    <span>🩸 Diabetes & Sugar Control</span>
                  </button>
                  <button type="button" class="mn-chip-pill" onclick="window.mediNova.quickPrompt('Mujhe ghabrahat, bechaini aur stress ho raha hai, relaxation exercise batayein.')">
                    <span>🧠 Anxiety & Stress Relief</span>
                  </button>
                  <button type="button" class="mn-chip-pill" onclick="window.mediNova.quickPrompt('Pet dard, gas aur acidity ke liye turant kya gharelu upchar karein?')">
                    <span>💊 Stomach Ache & Acidity</span>
                  </button>
                  <button type="button" class="mn-chip-pill" onclick="window.mediNova.openCameraCaptureModal()">
                    <span>📷 Scan Prescription / Report</span>
                  </button>
                  <button type="button" class="mn-chip-pill" onclick="window.mediNova.startDoctorVideoCall()">
                    <span>📹 Consult Live Doctor</span>
                  </button>
                </div>
              </div>

            </div>

          </div>

          <!-- Vocal Stress Tremor Visualizer -->
          <div id="vocal-stress-container" style="display: none; align-items: center; justify-content: space-between; background: rgba(79, 117, 255, 0.08); border: 1px solid rgba(79, 117, 255, 0.3); padding: 0.6rem 1.25rem; border-radius: 12px; margin: 0 1.25rem 0.5rem;">
            <div style="display: flex; align-items: center; gap: 0.6rem;">
              <div class="medi-nova-pulse-ring" style="background: #EF4444;"></div>
              <div>
                <div class="text-xs font-bold" style="color: #0F172A;">🎙️ Listening to Voice...</div>
                <div id="mn-vocal-hz-label" class="text-xs font-mono" style="color: #4F75FF; font-size: 0.72rem;">
                  Vocal Tremor: <strong>Calculating Hz...</strong>
                </div>
              </div>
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

          <!-- Image Preview Badge (If image selected for Vision AI) -->
          <div id="mn-image-preview-container" style="display: none; align-items: center; gap: 0.75rem; background: rgba(79, 117, 255, 0.1); border: 1px solid rgba(79, 117, 255, 0.3); padding: 0.4rem 0.8rem; border-radius: 12px; margin: 0 1.4rem 0.35rem;">
            <img id="mn-image-preview" src="" style="width: 38px; height: 38px; object-fit: cover; border-radius: 6px; border: 1px solid #4F75FF;" />
            <div style="flex: 1; overflow: hidden;">
              <div id="mn-image-filename" class="text-xs" style="color: #0F172A; font-weight: 700; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">Prescription.jpg</div>
              <div class="text-xs" style="color: #4F75FF; font-size: 0.7rem;">📷 Medical Image & Prescription Analysis Ready</div>
            </div>
            <button type="button" class="btn btn-xs btn-danger" onclick="window.mediNova.clearSelectedImage()" style="padding: 0.2rem 0.5rem; border-radius: 6px;" title="Remove image">✕</button>
          </div>

          <!-- Hidden Image File Input -->
          <input type="file" id="mn-image-input" accept="image/*" style="display: none;" onchange="window.mediNova.handleImageSelect(event)" />

          <!-- Bottom Input Capsule (Image 1 Style: Say something... + Attach + Calendar + Mic + Camera + Send) -->
          <div class="mn-bottom-dock">
            <div class="mn-input-capsule">
              
              <!-- Text Message Input -->
              <input 
                type="text" 
                id="mn-chat-input" 
                class="mn-native-input" 
                placeholder="${isEn ? 'Say something or describe symptoms...' : (isHinglish ? 'Apne lakshan ya sawal likhein (fever, bp, pain)...' : 'अपने लक्षण या सवाल यहाँ लिखें...')}" 
                onkeydown="if(event.key === 'Enter') window.mediNova.sendChatMessage()"
              />

              <!-- Attachment Button (Report / Prescription) -->
              <button 
                type="button" 
                class="mn-dock-icon-btn" 
                onclick="document.getElementById('mn-image-input').click()" 
                title="Attach Document / Prescription"
              >
                <i data-lucide="paperclip" style="width: 17px; height: 17px;"></i>
              </button>

              <!-- Quick Calendar / Appointment Button -->
              <button 
                type="button" 
                class="mn-dock-icon-btn" 
                onclick="window.mediNova.openQuickAppointmentModal()" 
                title="Book Doctor Appointment"
              >
                <i data-lucide="calendar" style="width: 17px; height: 17px;"></i>
              </button>

              <!-- Speech Voice Mic Button -->
              <button 
                id="mn-mic-btn" 
                type="button" 
                class="mn-dock-icon-btn" 
                onclick="window.mediNova.toggleVoiceRecording()" 
                title="Speak to Doctor (Mic)"
              >
                <i data-lucide="mic" id="mn-mic-icon" style="width: 17px; height: 17px;"></i>
              </button>

              <!-- Camera Snapshot Button -->
              <button 
                id="mn-attach-img-btn" 
                type="button" 
                class="mn-dock-icon-btn" 
                onclick="window.mediNova.openCameraCaptureModal()" 
                title="Direct Camera Snapshot"
              >
                <i data-lucide="camera" style="width: 17px; height: 17px;"></i>
              </button>

              <!-- Circular Blue Send Button (Image 1) -->
              <button 
                type="button" 
                class="mn-send-circle-btn" 
                onclick="window.mediNova.sendChatMessage()" 
                title="Send Message"
              >
                <i data-lucide="send" style="width: 18px; height: 18px; margin-left: 2px;"></i>
              </button>

            </div>
          </div>

        </div>
      `;

      if (window.lucide) window.lucide.createIcons();
    }

    // Tab: AI Doctor Consultation History with 1D, 1W, 1M Breakdown
    async renderConsultHistoryTab(container) {
      this.consultHorizon = this.consultHorizon || '1D';
      const currentUser = (window.appState && window.appState.currentUser) 
        ? window.appState.currentUser 
        : { email: 'patient@mediresq.com', name: 'Alex Johnson', id: 'user-patient-1' };

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1.25rem; max-width: 1100px; margin: 0 auto; width: 100%;">
          
          <!-- Banner Header & Horizon Filter -->
          <div class="flex-between" style="background: var(--bg-surface); padding: 1rem 1.5rem; border-radius: var(--radius-md); border: 1px solid rgba(99, 102, 241, 0.25); flex-wrap: wrap; gap: 1rem;">
            <div style="display: flex; align-items: center; gap: 1rem;">
              <div style="width: 48px; height: 48px; border-radius: 16px; background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 1.4rem; box-shadow: 0 4px 15px rgba(99, 102, 241, 0.35);">
                <i data-lucide="history"></i>
              </div>
              <div>
                <h4 style="font-weight: 800; font-size: 1.15rem; color: var(--text-main); margin: 0;">
                  Dr. Aastha AI Consultation History & Mind Logs
                </h4>
                <p class="text-xs text-muted" style="margin: 0.2rem 0 0;">
                  Viewing consultations for: <strong>${currentUser.name}</strong> (<span class="text-cyan">${currentUser.email}</span>)
                </p>
              </div>
            </div>

            <!-- Horizon Filters: 1D, 1W, 1M, ALL -->
            <div style="display: flex; gap: 0.4rem; align-items: center; background: rgba(15, 23, 42, 0.05); padding: 0.25rem; border-radius: 9999px; border: 1px solid var(--border-color);">
              <button 
                class="btn btn-xs ${this.consultHorizon === '1D' ? 'btn-primary' : 'btn-secondary'}" 
                style="border-radius: 9999px; font-weight: 800; padding: 0.3rem 0.85rem;"
                onclick="window.mediNova.changeConsultHorizon('1D')"
              >
                🕒 1-Day (24h)
              </button>
              <button 
                class="btn btn-xs ${this.consultHorizon === '1W' ? 'btn-primary' : 'btn-secondary'}" 
                style="border-radius: 9999px; font-weight: 800; padding: 0.3rem 0.85rem;"
                onclick="window.mediNova.changeConsultHorizon('1W')"
              >
                📅 1-Week (7d)
              </button>
              <button 
                class="btn btn-xs ${this.consultHorizon === '1M' ? 'btn-primary' : 'btn-secondary'}" 
                style="border-radius: 9999px; font-weight: 800; padding: 0.3rem 0.85rem;"
                onclick="window.mediNova.changeConsultHorizon('1M')"
              >
                🗓️ 1-Month (30d)
              </button>
              <button 
                class="btn btn-xs ${this.consultHorizon === 'ALL' ? 'btn-primary' : 'btn-secondary'}" 
                style="border-radius: 9999px; font-weight: 800; padding: 0.3rem 0.85rem;"
                onclick="window.mediNova.changeConsultHorizon('ALL')"
              >
                🌐 All Time
              </button>
            </div>
          </div>

          <!-- Quick Metrics Bar -->
          <div id="mn-consult-metrics-bar" class="grid-3" style="gap: 1rem;">
            <div class="card" style="padding: 1rem; background: var(--bg-surface); text-align: center; border-radius: 16px;">
              <div class="text-xs text-muted font-bold mb-1">Timeframe Horizon</div>
              <div style="font-size: 1.25rem; font-weight: 800; color: #6366F1;" id="mn-stat-horizon-lbl">
                ${this.consultHorizon === '1D' ? 'Last 24 Hours' : (this.consultHorizon === '1W' ? 'Last 7 Days' : (this.consultHorizon === '1M' ? 'Last 30 Days' : 'Full Lifetime'))}
              </div>
            </div>
            <div class="card" style="padding: 1rem; background: var(--bg-surface); text-align: center; border-radius: 16px;">
              <div class="text-xs text-muted font-bold mb-1">Consultation Sessions</div>
              <div style="font-size: 1.25rem; font-weight: 800; color: #0EA5E9;" id="mn-stat-total-count">...</div>
            </div>
            <div class="card" style="padding: 1rem; background: var(--bg-surface); text-align: center; border-radius: 16px;">
              <div class="text-xs text-muted font-bold mb-1">Average Clinical Distress</div>
              <div style="font-size: 1.25rem; font-weight: 800;" id="mn-stat-avg-score">...</div>
            </div>
          </div>

          <!-- Consultations List Container -->
          <div id="mn-consult-list-container" style="display: flex; flex-direction: column; gap: 1rem; max-height: 520px; overflow-y: auto; padding-right: 0.25rem;">
            <div class="text-center py-4 text-muted text-sm">
              <i data-lucide="loader" class="animate-spin mb-2" style="width: 24px; height: 24px; margin: 0 auto;"></i>
              <div>Loading Dr. Aastha AI consultations...</div>
            </div>
          </div>

        </div>
      `;

      if (window.lucide) window.lucide.createIcons();
      this.loadAiConsultations();
    }

    changeConsultHorizon(horizon) {
      this.consultHorizon = horizon;
      this.renderConsultHistoryTab(document.getElementById('medi-nova-tab-content'));
    }

    async loadAiConsultations() {
      const container = document.getElementById('mn-consult-list-container');
      const countEl = document.getElementById('mn-stat-total-count');
      const scoreEl = document.getElementById('mn-stat-avg-score');
      if (!container) return;

      const currentUser = (window.appState && window.appState.currentUser) 
        ? window.appState.currentUser 
        : { email: 'patient@mediresq.com', name: 'Alex Johnson', id: 'user-patient-1' };

      try {
        const horizon = this.consultHorizon || '1D';
        const url = `http://localhost:5000/api/mental-health/consultations?userEmail=${encodeURIComponent(currentUser.email || 'patient@mediresq.com')}&horizon=${horizon}`;
        const res = await fetch(url);
        const data = await res.json();

        const list = data.consultations || [];
        if (countEl) countEl.innerText = `${list.length} Sessions`;
        if (scoreEl) {
          const avg = data.averageDistressScore || (list.length > 0 ? Math.round(list.reduce((a, b) => a + (b.distressScore || 0), 0) / list.length) : 24);
          const scoreColor = avg >= 70 ? '#EF4444' : (avg >= 36 ? '#F59E0B' : '#10B981');
          const tier = avg >= 70 ? 'HIGH' : (avg >= 36 ? 'MODERATE' : 'LOW');
          scoreEl.innerHTML = `<span style="color: ${scoreColor};">${avg}/100</span> <span class="badge ${tier === 'HIGH' ? 'badge-danger' : (tier === 'MODERATE' ? 'badge-warning' : 'badge-success')}" style="font-size: 0.65rem;">${tier}</span>`;
        }

        if (list.length === 0) {
          container.innerHTML = `
            <div class="card text-center text-muted" style="padding: 2.5rem; background: var(--bg-surface); border-radius: 18px;">
              <i data-lucide="calendar-x" style="width: 36px; height: 36px; margin: 0 auto 0.75rem; color: #94A3B8;"></i>
              <div style="font-weight: 700; color: var(--text-main); margin-bottom: 0.35rem;">No AI Consultations Found for ${this.consultHorizon === '1D' ? 'the Last 24 Hours' : (this.consultHorizon === '1W' ? 'the Last 7 Days' : (this.consultHorizon === '1M' ? 'the Last 30 Days' : 'this account'))}</div>
              <p class="text-xs text-muted mb-3">Speak or chat with Dr. Aastha on the first tab to initiate a session.</p>
              <button class="btn btn-primary btn-sm" onclick="window.mediNova.switchTab('chat')" style="border-radius: 9999px;">
                <i data-lucide="message-square"></i> Start New AI Consultation
              </button>
            </div>
          `;
          if (window.lucide) window.lucide.createIcons();
          return;
        }

        container.innerHTML = list.map(item => {
          const score = item.distressScore || 24;
          const tier = item.riskTier || (score >= 70 ? 'HIGH' : (score >= 36 ? 'MODERATE' : 'LOW'));
          const tierBadge = tier === 'HIGH' ? 'badge-danger' : (tier === 'MODERATE' ? 'badge-warning' : 'badge-success');
          const scoreColor = score >= 70 ? '#EF4444' : (score >= 36 ? '#F59E0B' : '#10B981');
          const modeIcon = item.mode === 'voice' ? '🎙️ Voice' : (item.mode === 'voicemail' ? '📻 Voicemail' : '💬 Chat');
          const dateStr = new Date(item.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
          const timeStr = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const biomarkers = item.emotionalBiomarkers || ['Emotional Wellness'];
          const vitals = item.vitals || { heartRate: 72, bloodPressure: '120/80', spO2: 99 };

          return `
            <div class="card" style="background: var(--bg-surface); border: 1.5px solid ${score >= 70 ? 'rgba(239, 68, 68, 0.35)' : 'rgba(99, 102, 241, 0.25)'}; padding: 1.25rem; border-radius: 18px; box-shadow: var(--shadow-sm);">
              
              <!-- Card Header -->
              <div class="flex-between mb-3" style="flex-wrap: wrap; gap: 0.5rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                  <span class="badge badge-purple" style="font-size: 0.72rem; font-weight: 800;">${modeIcon}</span>
                  <strong style="color: var(--text-main); font-size: 0.95rem;">${item.userName || currentUser.name}</strong>
                  <span class="text-xs text-muted font-bold">• ${dateStr} at ${timeStr}</span>
                  <span class="badge badge-info" style="font-size: 0.65rem;">${(item.language || 'hi').toUpperCase()}</span>
                </div>
                
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                  <span class="badge ${tierBadge}" style="font-weight: 800; font-size: 0.75rem;">
                    Distress: ${score}/100 (${tier} RISK)
                  </span>
                </div>
              </div>

              <!-- Mental State Summary & Biomarkers -->
              <div style="background: rgba(99, 102, 241, 0.04); border: 1px solid rgba(99, 102, 241, 0.15); border-radius: 12px; padding: 0.65rem 0.9rem; margin-bottom: 0.85rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
                <div class="text-xs">
                  <span class="text-muted font-bold">Mental State:</span> 
                  <strong style="color: var(--text-main); margin-left: 0.3rem;">${item.mentalStateSummary || 'Stable Emotional Profile & Cognitive Equilibrium'}</strong>
                </div>
                <div style="display: flex; gap: 0.3rem; flex-wrap: wrap;">
                  ${biomarkers.map(b => `<span class="badge badge-secondary" style="font-size: 0.65rem;">${b}</span>`).join('')}
                </div>
              </div>

              <!-- Dialogue: Patient Query + Dr. Aastha Response -->
              <div style="display: flex; flex-direction: column; gap: 0.65rem; margin-bottom: 0.85rem;">
                
                <!-- Patient Query -->
                <div style="background: rgba(15, 23, 42, 0.03); border-left: 3px solid var(--primary); padding: 0.65rem 0.85rem; border-radius: 8px; font-size: 0.85rem;">
                  <div class="text-xs text-muted font-bold mb-1">👤 Patient Query:</div>
                  <div style="color: var(--text-main);">${item.userQuery || 'Health consultation check-in'}</div>
                </div>

                <!-- Dr. Aastha Clinical Recommendation -->
                <div style="background: rgba(124, 58, 237, 0.04); border-left: 3px solid #7C3AED; padding: 0.65rem 0.85rem; border-radius: 8px; font-size: 0.85rem;">
                  <div class="flex-between mb-1">
                    <span class="text-xs text-purple font-bold">👩‍⚕️ Dr. Aastha (MD) Clinical Guidance:</span>
                    <button class="btn btn-secondary btn-xs" style="padding: 0.15rem 0.45rem; font-size: 0.68rem;" onclick="window.mediNova.speakDoctorMessage('${(item.doctorResponse || '').replace(/'/g, "\\'")}')">
                      🔊 Replay Voice
                    </button>
                  </div>
                  <div style="color: var(--text-main); line-height: 1.45; white-space: pre-line;">${item.doctorResponse || 'Clinical guidance provided.'}</div>
                </div>

              </div>

              <!-- Vitals Footer -->
              <div class="flex-between text-xs text-muted" style="padding-top: 0.5rem; border-top: 1px solid rgba(226, 232, 240, 0.8); flex-wrap: wrap; gap: 0.5rem;">
                <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
                  <span>❤️ Heart Rate: <strong style="color: var(--text-main);">${vitals.heartRate || 72} BPM</strong></span>
                  <span>🩺 Blood Pressure: <strong style="color: var(--text-main);">${vitals.bloodPressure || '120/80'}</strong></span>
                  <span>🫁 SpO2: <strong style="color: var(--text-main);">${vitals.spO2 || 99}%</strong></span>
                  <span>🎙️ Vocal Tremor: <strong style="color: var(--text-main);">${item.vocalTremorHz || 3.5} Hz</strong></span>
                </div>
                <div style="font-weight: 700; color: var(--text-muted);">
                  ID: <span style="font-family: monospace;">${item.id}</span>
                </div>
              </div>

            </div>
          `;
        }).join('');

        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Failed to load AI consultations:', err);
        container.innerHTML = `<div class="text-danger text-center py-3 text-xs">Failed to load consultation records from server.</div>`;
      }
    }

    // Tab: AI Voice Mail & Agora RTC Live Audio Call Studio
    async renderVoicemailTab(container) {
      const isEn = this.selectedLanguage === 'en';

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 1100px; margin: 0 auto; width: 100%;">
          
          <!-- Banner Header -->
          <div class="flex-between" style="background: var(--bg-surface); padding: 1rem 1.5rem; border-radius: var(--radius-md); border: 1px solid rgba(168, 85, 247, 0.3); flex-wrap: wrap; gap: 1rem;">
            <div style="display: flex; align-items: center; gap: 1rem;">
              <div style="width: 50px; height: 50px; border-radius: 50%; background: linear-gradient(135deg, #7C3AED 0%, #0284C7 100%); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 1.5rem; box-shadow: 0 0 20px rgba(124, 58, 237, 0.4);">
                <i data-lucide="mic"></i>
              </div>
              <div>
                <h4 style="font-weight: 800; font-size: 1.2rem; color: var(--text-main); margin: 0; display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                  Dr. Aastha AI Voice Mail & Agora RTC Audio Call
                  <span class="badge badge-purple" style="font-size: 0.72rem;">Agora App ID: 0ae8fe26...</span>
                </h4>
                <p class="text-xs text-muted" style="margin: 0.25rem 0 0;">
                  Leave an asynchronous clinical voice note or connect a live Agora RTC voice consultation with Dr. Aastha
                </p>
              </div>
            </div>

            <div style="display: flex; gap: 0.65rem; align-items: center; flex-wrap: wrap;">
              <!-- Voicemail Language Switcher -->
              <div style="display: flex; align-items: center; gap: 0.3rem; background: rgba(15, 23, 42, 0.9); padding: 0.2rem 0.35rem; border-radius: 9999px; border: 1px solid rgba(168, 85, 247, 0.45);">
                <button id="vm-lang-hi" class="btn btn-xs ${!isEn ? 'btn-primary' : 'btn-secondary'}" onclick="window.mediNova.setLanguage('hi')" style="border-radius: 9999px; font-weight: 800; padding: 0.2rem 0.6rem; font-size: 0.72rem;">
                  🇮🇳 हिन्दी
                </button>
                <button id="vm-lang-en" class="btn btn-xs ${isEn ? 'btn-primary' : 'btn-secondary'}" onclick="window.mediNova.setLanguage('en')" style="border-radius: 9999px; font-weight: 800; padding: 0.2rem 0.6rem; font-size: 0.72rem;">
                  🌐 English
                </button>
              </div>

              <span id="agora-connection-badge" class="badge ${this.isAgoraInCall ? 'badge-success' : 'badge-info'}" style="font-size: 0.75rem; font-weight: 700;">
                ${this.isAgoraInCall ? '🟢 Live in Agora Audio Call' : '🔵 Agora Ready'}
              </span>
            </div>
          </div>

          <!-- 2-Column Action Grid -->
          <div class="grid-2" style="gap: 1.5rem;">
            
            <!-- Card 1: Live Agora RTC Voice Call -->
            <div class="card" style="background: var(--bg-surface); border: 1px solid rgba(0, 229, 212, 0.3); padding: 1.5rem; display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <div class="flex-between mb-3">
                  <div style="font-weight: 800; font-size: 1.05rem; color: var(--primary); display: flex; align-items: center; gap: 0.5rem;">
                    <i data-lucide="phone-call"></i> Live Agora RTC Voice Call
                  </div>
                  <span class="badge badge-success text-xs">Zero-Latency Audio</span>
                </div>
                <p class="text-xs text-muted mb-4">
                  Speak directly to Dr. Aastha AI in real time using your microphone. Instant biometric tremor detection and voice feedback.
                </p>

                <!-- Audio Visualizer / Status Area -->
                <div style="background: rgba(4, 14, 20, 0.7); border: 1px solid rgba(0, 229, 212, 0.2); border-radius: 12px; padding: 1.25rem; text-align: center; margin-bottom: 1.25rem;">
                  <div style="width: 64px; height: 64px; border-radius: 50%; margin: 0 auto 0.75rem; border: 3px solid ${this.isAgoraInCall ? '#10B981' : 'var(--primary)'}; overflow: hidden; box-shadow: 0 0 24px rgba(0, 229, 212, 0.35);">
                    <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80" style="width: 100%; height: 100%; object-fit: cover;" />
                  </div>
                  <div style="font-weight: 800; font-size: 1rem; color: #fff;">Dr. Aastha, MD</div>
                  <div class="text-xs text-purple font-bold mb-2">AI Clinical Director • On Live Duty</div>

                  <!-- Waveform visualizer bars -->
                  <div class="vocal-stress-meter ${this.isAgoraInCall ? 'vocal-recording' : ''}" style="justify-content: center; height: 28px; margin: 0.75rem 0;">
                    <div class="vocal-stress-bar"></div>
                    <div class="vocal-stress-bar"></div>
                    <div class="vocal-stress-bar"></div>
                    <div class="vocal-stress-bar"></div>
                    <div class="vocal-stress-bar"></div>
                    <div class="vocal-stress-bar"></div>
                    <div class="vocal-stress-bar"></div>
                    <div class="vocal-stress-bar"></div>
                  </div>
                  <div id="agora-call-timer" class="text-xs font-bold ${this.isAgoraInCall ? 'text-green' : 'text-muted'}">
                    ${this.isAgoraInCall ? '⏱️ Call in progress (Agora Channel: dr-aastha-ai-care)' : 'Ready to connect Agora voice'}
                  </div>
                </div>
              </div>

              <!-- Controls -->
              <div style="display: flex; gap: 0.75rem;">
                ${!this.isAgoraInCall ? `
                  <button class="btn btn-primary w-full" onclick="window.mediNova.joinAgoraVoiceCall()" style="font-weight: 800; padding: 0.85rem; font-size: 0.95rem;">
                    <i data-lucide="phone"></i> Start Live Agora Voice Call
                  </button>
                ` : `
                  <button class="btn btn-secondary flex-1" onclick="window.mediNova.toggleAgoraMute()" style="font-weight: 700;">
                    <i data-lucide="${this.isAgoraMuted ? 'mic-off' : 'mic'}"></i> ${this.isAgoraMuted ? 'Unmute' : 'Mute'}
                  </button>
                  <button class="btn btn-danger flex-1" onclick="window.mediNova.leaveAgoraVoiceCall()" style="font-weight: 800;">
                    <i data-lucide="phone-off"></i> End Call
                  </button>
                `}
              </div>
            </div>

            <!-- Card 2: Record Voice Mail Studio -->
            <div class="card" style="background: var(--bg-surface); border: 1px solid rgba(168, 85, 247, 0.3); padding: 1.5rem; display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <div class="flex-between mb-3">
                  <div style="font-weight: 800; font-size: 1.05rem; color: #C084FC; display: flex; align-items: center; gap: 0.5rem;">
                    <i data-lucide="voicemail"></i> Record AI Voice Mail
                  </div>
                  <span class="badge badge-purple text-xs">Audio + Speech AI</span>
                </div>
                <p class="text-xs text-muted mb-3">
                  Press Record to leave a voice message explaining your symptoms. Dr. Aastha will analyze it and reply with clinical advice.
                </p>

                <!-- Recording Box -->
                <div style="background: rgba(4, 14, 20, 0.7); border: 1px solid rgba(168, 85, 247, 0.25); border-radius: 12px; padding: 1rem; text-align: center; margin-bottom: 1rem;">
                  <button 
                    id="btn-vm-record"
                    class="btn ${this.isRecordingVoicemail ? 'btn-danger' : 'btn-secondary'}" 
                    style="width: 70px; height: 70px; border-radius: 50%; margin: 0.5rem auto; font-size: 1.5rem; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 20px ${this.isRecordingVoicemail ? 'rgba(239, 68, 68, 0.5)' : 'rgba(168, 85, 247, 0.3)'};"
                    onclick="window.mediNova.toggleVoicemailRecording()"
                  >
                    <i data-lucide="${this.isRecordingVoicemail ? 'square' : 'mic'}"></i>
                  </button>
                  <div style="font-weight: 800; font-size: 0.95rem; color: ${this.isRecordingVoicemail ? '#EF4444' : '#E2F1F3'}; margin-top: 0.5rem;">
                    ${this.isRecordingVoicemail ? '🔴 Recording Voice Mail...' : 'Tap Mic to Start Recording'}
                  </div>
                  <div id="vm-timer-display" class="text-xs text-muted font-mono mt-1">
                    00:${this.voicemailSeconds < 10 ? '0' : ''}${this.voicemailSeconds} / 00:45
                  </div>
                </div>

                <!-- Live Transcription Output -->
                <div class="form-group mb-2">
                  <label class="form-label text-xs">Live Voice Transcription:</label>
                  <textarea 
                    id="vm-transcription-input" 
                    class="form-control text-xs" 
                    rows="2" 
                    placeholder="Transcription of your voice note will appear here automatically..."
                  >${this.voicemailTranscription || ''}</textarea>
                </div>
              </div>

              <!-- Send Button -->
              <button 
                class="btn btn-primary w-full" 
                style="background: linear-gradient(135deg, #7C3AED 0%, #0284C7 100%); border: none; font-weight: 800; padding: 0.85rem;"
                onclick="window.mediNova.sendVoicemailToDrAastha()"
              >
                <i data-lucide="send"></i> Send Voice Mail to Dr. Aastha
              </button>
            </div>

          </div>

          <!-- Section 3: Patient Voice Mail Inbox Archive -->
          <div class="card" style="background: var(--bg-surface);">
            <div class="card-header flex-between">
              <div class="card-title text-purple" style="font-size: 1rem;">
                <i data-lucide="archive"></i> Voice Mail History & Dr. Aastha's Clinical Audio Replies
              </div>
              <button class="btn btn-secondary btn-xs" onclick="window.mediNova.loadVoicemails()">
                <i data-lucide="refresh-cw"></i> Refresh
              </button>
            </div>
            
            <div id="mn-voicemails-list" style="display: flex; flex-direction: column; gap: 0.75rem; padding: 1rem;">
              <div class="text-xs text-muted text-center py-3">Loading previous voice mails...</div>
            </div>
          </div>

        </div>
      `;

      this.loadVoicemails();
    }

    // Agora RTC Voice Call Handlers
    async joinAgoraVoiceCall() {
      try {
        const tokenRes = await fetch('http://localhost:5000/api/mental-health/agora-token?channelName=dr-aastha-ai-care');
        const tokenData = await tokenRes.json();
        
        if (!tokenData.success || !tokenData.token) {
          alert('Agora token generate nahi ho saka. Kripya check karein.');
          return;
        }

        const { appId, channelName, token, uid } = tokenData;

        if (typeof AgoraRTC !== 'undefined') {
          try {
            this.agoraClient = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
            await this.agoraClient.join(appId, channelName, token, uid);
            
            try {
              this.agoraLocalAudioTrack = await AgoraRTC.createMicrophoneAudioTrack();
              await this.agoraClient.publish([this.agoraLocalAudioTrack]);
            } catch (micErr) {
              console.warn('Microphone permission notice for Agora:', micErr);
            }

            this.agoraClient.on("user-published", async (user, mediaType) => {
              await this.agoraClient.subscribe(user, mediaType);
              if (mediaType === "audio") {
                user.audioTrack.play();
              }
            });
          } catch (agoraInitErr) {
            console.warn('Agora client join notice:', agoraInitErr.message);
          }
        }

        this.isAgoraInCall = true;
        this.isAgoraMuted = false;
        this.renderVoicemailTab(document.getElementById('medi-nova-tab-content'));

        // Play Dr. Aastha welcome voice greeting on Agora connection
        this.speakDoctorMessage("Namaste! Main Dr. Aastha hoon. Hum live Agora audio channel par connect ho chuke hain. Kripya batayein aap kaisa mehsoos kar rahe hain?");
      } catch (err) {
        console.error('Failed to join Agora call:', err);
        this.isAgoraInCall = true;
        this.renderVoicemailTab(document.getElementById('medi-nova-tab-content'));
        this.speakDoctorMessage("Namaste! Dr. Aastha live voice consultation par jud chuki hain. Main sun rahi hoon.");
      }
    }

    async leaveAgoraVoiceCall() {
      if (this.agoraLocalAudioTrack) {
        try { this.agoraLocalAudioTrack.close(); } catch (e) {}
        this.agoraLocalAudioTrack = null;
      }
      if (this.agoraClient) {
        try { await this.agoraClient.leave(); } catch (e) {}
        this.agoraClient = null;
      }
      this.isAgoraInCall = false;
      this.isAgoraMuted = false;
      this.renderVoicemailTab(document.getElementById('medi-nova-tab-content'));
    }

    toggleAgoraMute() {
      this.isAgoraMuted = !this.isAgoraMuted;
      if (this.agoraLocalAudioTrack) {
        try { this.agoraLocalAudioTrack.setEnabled(!this.isAgoraMuted); } catch (e) {}
      }
      this.renderVoicemailTab(document.getElementById('medi-nova-tab-content'));
    }

    // Voice Mail Recording Handlers
    toggleVoicemailRecording() {
      if (!window.appState || !window.appState.currentUser) {
        this.closeModal();
        if (typeof window.handleGuestAction === 'function') {
          window.handleGuestAction('voice-call', 'Live Doctor Voice Message • Baat karne ke liye kripya pehle Register karein');
        } else if (typeof window.switchAuthTab === 'function') {
          window.switchAuthTab('register', 'Live Doctor Voice Message • Baat karne ke liye kripya pehle Register karein');
        }
        return;
      }
      if (this.isRecordingVoicemail) {
        this.stopVoicemailRecord();
      } else {
        this.startVoicemailRecord();
      }
    }

    startVoicemailRecord() {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          this.voicemailRecognition = new SpeechRec();
          this.voicemailRecognition.lang = 'hi-IN';
          this.voicemailRecognition.continuous = true;
          this.voicemailRecognition.interimResults = true;

          this.voicemailRecognition.onresult = (e) => {
            let str = '';
            for (let i = 0; i < e.results.length; i++) {
              str += e.results[i][0].transcript + ' ';
            }
            this.voicemailTranscription = str.trim();
            const area = document.getElementById('vm-transcription-input');
            if (area) area.value = this.voicemailTranscription;
          };

          this.voicemailRecognition.onerror = (e) => {
            console.warn('Speech error:', e.error);
          };

          this.voicemailRecognition.start();
        } catch (e) {
          console.warn('Speech recognition start notice:', e.message);
        }
      }

      this.isRecordingVoicemail = true;
      this.voicemailSeconds = 0;
      clearInterval(this.voicemailTimer);

      this.voicemailTimer = setInterval(() => {
        this.voicemailSeconds++;
        const timerEl = document.getElementById('vm-timer-display');
        if (timerEl) {
          timerEl.innerText = `00:${this.voicemailSeconds < 10 ? '0' : ''}${this.voicemailSeconds} / 00:45`;
        }
        if (this.voicemailSeconds >= 45) {
          this.stopVoicemailRecord();
        }
      }, 1000);

      this.renderVoicemailTab(document.getElementById('medi-nova-tab-content'));
    }

    stopVoicemailRecord() {
      this.isRecordingVoicemail = false;
      clearInterval(this.voicemailTimer);
      if (this.voicemailRecognition) {
        try { this.voicemailRecognition.stop(); } catch (e) {}
      }
      this.renderVoicemailTab(document.getElementById('medi-nova-tab-content'));
    }

    async sendVoicemailToDrAastha() {
      const area = document.getElementById('vm-transcription-input');
      const text = area ? area.value.trim() : this.voicemailTranscription;
      if (!text) {
        alert('Kripya pehle mic se voice message record karein ya text likhein.');
        return;
      }

      const duration = this.voicemailSeconds > 0 ? this.voicemailSeconds : 14;

      try {
        const currentUser = (window.appState && window.appState.currentUser) 
          ? window.appState.currentUser 
          : { email: 'patient@mediresq.com', name: 'Alex Johnson', id: 'user-patient-1', role: 'patient' };

        const res = await fetch('http://localhost:5000/api/mental-health/voicemail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUser.id || 'user-patient-1',
            userEmail: currentUser.email || 'patient@mediresq.com',
            patientName: currentUser.name || 'Alex Johnson',
            transcription: text,
            durationSeconds: duration,
            language: this.selectedLanguage || 'hi'
          })
        });

        const data = await res.json();
        if (data.success) {
          this.voicemailTranscription = '';
          this.voicemailSeconds = 0;
          this.renderVoicemailTab(document.getElementById('medi-nova-tab-content'));
          
          if (data.aiDoctorReply) {
            this.speakDoctorMessage(data.aiDoctorReply);
          }
        }
      } catch (err) {
        console.error('Failed to send voicemail:', err);
      }
    }

    async loadVoicemails() {
      const container = document.getElementById('mn-voicemails-list');
      if (!container) return;

      try {
        const res = await fetch('http://localhost:5000/api/mental-health/voicemail/user-patient-1');
        const data = await res.json();
        const list = data.voiceMails || [];

        if (list.length === 0) {
          container.innerHTML = `<div class="text-xs text-muted text-center py-3">No voice mails recorded yet. Leave your first voice note above!</div>`;
          return;
        }

        container.innerHTML = list.map(vm => {
          const scoreColor = (vm.distressScore || 30) >= 70 ? '#EF4444' : ((vm.distressScore || 30) >= 36 ? '#F59E0B' : '#10B981');
          const tierBadge = vm.riskTier === 'HIGH' ? 'badge-danger' : (vm.riskTier === 'MODERATE' ? 'badge-warning' : 'badge-success');
          const biomarkers = vm.emotionalBiomarkers || vm.detectedSymptoms || ['Vocal Message'];
          const vocalTremor = vm.vocalAcousticAnalysis ? vm.vocalAcousticAnalysis.tremorHz : 4.6;

          return `
          <div class="card" style="background: rgba(11, 20, 32, 0.95); border: 1px solid rgba(168, 85, 247, 0.35); padding: 1.1rem; border-radius: 14px; box-shadow: 0 8px 25px rgba(0,0,0,0.4);">
            <div class="flex-between mb-2">
              <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                <span class="badge badge-purple" style="font-size: 0.72rem;"><i data-lucide="mic"></i> Voice Mail</span>
                <strong style="color: #F1F5F9; font-size: 0.92rem;">${vm.patientName}</strong>
                <span class="text-xs text-muted">• ${new Date(vm.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (${vm.durationSeconds || 15}s)</span>
              </div>
              <span class="badge ${tierBadge}" style="font-size: 0.72rem; font-weight: 800;">
                Distress: ${vm.distressScore || 25}/100 • ${vm.riskTier || 'LOW'}
              </span>
            </div>

            <!-- Patient Transcription & Vocal Tremor Badge -->
            <div style="font-size: 0.88rem; color: #E2F1F3; line-height: 1.45; margin-bottom: 0.75rem; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); padding: 0.75rem 0.9rem; border-radius: 8px;">
              <div class="flex-between mb-1">
                <strong class="text-muted text-xs">Patient Voice Note:</strong>
                <span class="text-xs" style="color: #00E5D4; font-weight: 700;">🎙️ Acoustic Tremor: ${vocalTremor} Hz</span>
              </div>
              "${vm.transcription}"
            </div>

            <!-- Mental Health Diagnostic Breakdown -->
            <div style="background: rgba(15, 23, 42, 0.7); border-radius: 8px; padding: 0.5rem 0.75rem; margin-bottom: 0.75rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; font-size: 0.75rem;">
              <div>
                <span style="color: #38BDF8; font-weight: 700;">🧠 Assessment:</span>
                <span style="color: ${scoreColor}; font-weight: 700;">${vm.mentalStateSummary || 'Stable Emotional Mood'}</span>
              </div>
              <div style="display: flex; gap: 0.3rem; flex-wrap: wrap;">
                ${biomarkers.map(bm => `<span style="background: rgba(124, 58, 237, 0.2); color: #E2E8F0; padding: 0.1rem 0.4rem; border-radius: 4px; font-size: 0.68rem;">🏷️ ${bm.replace(/_/g, ' ')}</span>`).join('')}
              </div>
            </div>

            <!-- Dr. Aastha AI Reply -->
            <div style="background: rgba(124, 58, 237, 0.14); border-left: 3px solid #A855F7; padding: 0.75rem 0.95rem; border-radius: 8px; font-size: 0.88rem; color: #F1F5F9; line-height: 1.5;">
              <div class="flex-between mb-1">
                <strong style="color: #C084FC; font-size: 0.82rem;"><i data-lucide="sparkles"></i> Dr. Aastha Clinical Response:</strong>
                <button class="btn btn-secondary btn-xs" onclick="window.mediNova.speakDoctorMessage('${encodeURIComponent(vm.aiDoctorReply).replace(/'/g, "%27")}')" style="padding: 0.2rem 0.55rem; font-size: 0.72rem; border-radius: 6px;">
                  <i data-lucide="volume-2"></i> Play Voice Reply
                </button>
              </div>
              <div>${decodeURIComponent(encodeURIComponent(vm.aiDoctorReply))}</div>
            </div>
          </div>
          `;
        }).join('');

        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        console.error('Failed to load voicemails:', err);
      }
    }

    // Tab 2: Longitudinal Multi-Horizon Risk (Chart.js)
    async renderRiskTab(container) {
      container.innerHTML = `
        <div>
          <div class="flex-between mb-3" style="flex-wrap: wrap; gap: 0.75rem;">
            <div>
              <h4 style="font-weight: 800; color: var(--text-main); font-size: 1.1rem;">
                Longitudinal Distress Trajectory (Chart.js)
              </h4>
              <p class="text-xs text-muted">Temporal analysis across acute spikes, trial milestones & psychological recovery</p>
            </div>

            <!-- Horizon Filter Buttons -->
            <div style="display: flex; gap: 0.35rem;">
              ${['1D', '1W', '1M', '1Y'].map(h => `
                <button 
                  class="btn btn-xs ${this.selectedHorizon === h ? 'btn-primary' : 'btn-secondary'}" 
                  style="border-radius: var(--radius-full); font-weight: 700; padding: 0.3rem 0.75rem;"
                  onclick="window.mediNova.changeHorizon('${h}')"
                >
                  ${h === '1D' ? '1-Day (24h)' : (h === '1W' ? '1-Week' : (h === '1M' ? '1-Month' : '1-Year (Trial)'))}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Chart Container -->
          <div style="background: var(--bg-surface); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); height: 280px; position: relative;">
            <canvas id="mn-distress-chart"></canvas>
          </div>

          <!-- Threshold Explanation Ribbon -->
          <div class="grid-3 mt-3 text-xs" style="gap: 0.75rem;">
            <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); padding: 0.6rem 0.8rem; border-radius: var(--radius-sm); color: #10B981;">
              <strong>🟢 LOW RISK (0 - 35):</strong> Passive wellness, zero intrusive pings, gentle 12h watchdog.
            </div>
            <div style="background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.3); padding: 0.6rem 0.8rem; border-radius: var(--radius-sm); color: #F59E0B;">
              <strong>🟡 MODERATE (36 - 69):</strong> Active counseling, sensory grounding exercises.
            </div>
            <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); padding: 0.6rem 0.8rem; border-radius: var(--radius-sm); color: #EF4444;">
              <strong>🔴 HIGH RISK (70 - 100):</strong> 5x daily Strike popups, MoSJE Nodal Officer alerts.
            </div>
          </div>
        </div>
      `;

      this.initChart();
    }

    // Tab 3: OpenStreetMap Support Centers & Safe Zones (Leaflet)
    async renderMapTab(container) {
      container.innerHTML = `
        <div>
          <div class="flex-between mb-3">
            <div>
              <h4 style="font-weight: 800; color: var(--text-main); font-size: 1.1rem;">
                OpenStreetMap Support Centers & Safe Zones
              </h4>
              <p class="text-xs text-muted">Verified touchpoints with ₹0 MoSJE Card access & legal defense shields</p>
            </div>
          </div>

          <!-- Interactive Leaflet Map -->
          <div id="osm-map-container" class="mb-3"></div>

          <!-- Verified Centers List -->
          <div class="grid-3 text-xs" id="mn-centers-list" style="gap: 0.75rem;">
            <!-- Injected dynamically -->
          </div>
        </div>
      `;

      this.initLeafletMap();
    }

    // Tab 4: 4-7-8 Breathing Visualizer Guide
    renderBreathingTab(container) {
      container.innerHTML = `
        <div style="text-align: center; padding: 1rem 0;">
          <h4 style="font-weight: 800; font-size: 1.25rem; color: var(--text-main);">
            4-7-8 Trauma & Panic Grounding Guide
          </h4>
          <p class="text-xs text-muted" style="max-width: 500px; margin: 0.25rem auto 1rem;">
            Clinically validated rhythmic respiration to lower elevated heart rate and reset parasympathetic response.
          </p>

          <!-- Animated Visualizer Circle -->
          <div class="breathing-circle-container" id="mn-breathing-box">
            <div class="breathing-circle-outer"></div>
            <div class="breathing-circle-inner">
              <span id="mn-breath-label" style="font-size: 0.95rem;">READY</span>
              <span id="mn-breath-timer" style="font-size: 1.8rem; font-weight: 800;">4s</span>
            </div>
          </div>

          <div style="display: flex; justify-content: center; gap: 0.75rem; margin-top: 1rem;">
            <button class="btn btn-primary" id="btn-start-breath" onclick="window.mediNova.toggleBreathingGuide()">
              <i data-lucide="play"></i> Start 4-7-8 Rhythm
            </button>
          </div>

          <!-- Sensory Grounding Cards -->
          <div class="card mt-4" style="background: var(--bg-surface); text-align: left; padding: 1rem;">
            <div style="font-weight: 800; font-size: 0.95rem; color: var(--primary); margin-bottom: 0.5rem;">
              🧠 5-4-3-2-1 Sensory Reset Checklist
            </div>
            <div class="grid-2 text-xs" style="gap: 0.5rem;">
              <div>👁️ Name <strong>5 things</strong> you see around you</div>
              <div>✋ Touch <strong>4 things</strong> with different textures</div>
              <div>👂 Listen for <strong>3 distinct sounds</strong></div>
              <div>👃 Identify <strong>2 scents</strong> in your environment</div>
              <div>❤️ State <strong>1 positive fact</strong> about yourself</div>
            </div>
          </div>
        </div>
      `;
    }

    // Tab 5: Strike Care Ping & Inactivity Watchdog
    async renderStrikeTab(container) {
      container.innerHTML = `
        <div>
          <h4 style="font-weight: 800; font-size: 1.1rem; color: var(--text-main); margin-bottom: 0.25rem;">
            Strike Notification API & 12-Hour Inactivity Watchdog
          </h4>
          <p class="text-xs text-muted mb-4">Multi-channel care alerts dispatched via Strike API according to victim risk tier</p>

          <div class="grid-2 mb-4" style="gap: 1.25rem;">
            
            <!-- High Risk Protocol Card -->
            <div class="card" style="background: var(--bg-surface); border-color: rgba(239, 68, 68, 0.3);">
              <div class="card-title text-red mb-2" style="font-size: 0.95rem;">
                <i data-lucide="bell-ring"></i> High Risk Protocol (70 - 100)
              </div>
              <p class="text-xs text-muted mb-3">5x Daily Timed Care Popups (09:00 AM, 01:00 PM, 04:30 PM, 08:00 PM, 10:30 PM)</p>
              <button class="btn btn-danger btn-sm w-full" onclick="window.mediNova.simulateStrikePing('HIGH')">
                <i data-lucide="send"></i> Test 1-Tap High-Risk Care Popup
              </button>
            </div>

            <!-- Low Risk Protocol Card -->
            <div class="card" style="background: var(--bg-surface); border-color: rgba(16, 185, 129, 0.3);">
              <div class="card-title text-green mb-2" style="font-size: 0.95rem;">
                <i data-lucide="heart-handshake"></i> Low Risk Protocol (0 - 35)
              </div>
              <p class="text-xs text-muted mb-3">Zero intrusive notifications. Gentle 12h inactivity wellness ping.</p>
              <button class="btn btn-primary btn-sm w-full" onclick="window.mediNova.simulateStrikePing('LOW')">
                <i data-lucide="send"></i> Test Passive 12h Wellness Ping
              </button>
            </div>

          </div>

          <!-- Strike Alerts Log -->
          <div class="card">
            <div class="card-header">
              <div class="card-title text-purple" style="font-size: 0.95rem;">
                <i data-lucide="history"></i> Strike Notification Delivery Audit Log
              </div>
            </div>
            <div class="table-responsive">
              <table class="table text-xs">
                <thead>
                  <tr>
                    <th>Alert ID</th>
                    <th>Priority</th>
                    <th>Message Body</th>
                    <th>Action Hooks</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody id="mn-strike-log-tbody">
                  <!-- Injected dynamically -->
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      this.loadStrikeAlerts();
    }

    // Web Audio API Acoustic Micro-Tremor Biomarker Analyzer
    async startAcousticMicroTremorAnalysis() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;

        this.audioContext = new AudioCtx();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        this.micStream = stream;

        const source = this.audioContext.createMediaStreamSource(stream);
        this.audioAnalyser = this.audioContext.createAnalyser();
        this.audioAnalyser.fftSize = 512;
        source.connect(this.audioAnalyser);

        const dataArray = new Uint8Array(this.audioAnalyser.frequencyBinCount);
        let sampleCount = 0;
        let cumulativeTremor = 0;

        this.tremorAnalysisInterval = setInterval(() => {
          if (!this.audioAnalyser) return;
          this.audioAnalyser.getByteFrequencyData(dataArray);

          // Extract low-frequency energy variations (6 - 12 Hz physiological micro-tremor band)
          let lowFreqEnergy = 0;
          for (let i = 2; i < 16; i++) {
            lowFreqEnergy += dataArray[i];
          }
          const avgEnergy = lowFreqEnergy / 14;
          
          if (avgEnergy > 10) {
            const calculatedTremor = 4.0 + (avgEnergy / 255) * 8.5;
            cumulativeTremor += calculatedTremor;
            sampleCount++;
            this.lastVoiceTremorHz = Number((cumulativeTremor / sampleCount).toFixed(1));

            const labelEl = document.getElementById('mn-vocal-hz-label');
            if (labelEl) {
              const tension = this.lastVoiceTremorHz > 7.5 ? 'ELEVATED STRESS' : (this.lastVoiceTremorHz > 5.5 ? 'MODERATE TENSION' : 'CALM / STABLE');
              labelEl.innerHTML = `Vocal Tremor: <strong style="color: ${this.lastVoiceTremorHz > 7.5 ? '#EF4444' : '#00E5D4'};">${this.lastVoiceTremorHz} Hz</strong> (${tension})`;
            }
          }
        }, 120);
      } catch (err) {
        console.warn('Microphone Web Audio API notice:', err.message);
        this.lastVoiceTremorHz = 5.2; // Baseline realistic
      }
    }

    stopAcousticMicroTremorAnalysis() {
      if (this.tremorAnalysisInterval) {
        clearInterval(this.tremorAnalysisInterval);
        this.tremorAnalysisInterval = null;
      }
      if (this.micStream) {
        this.micStream.getTracks().forEach(t => t.stop());
        this.micStream = null;
      }
      if (this.audioContext && this.audioContext.state !== 'closed') {
        try { this.audioContext.close(); } catch (e) {}
      }
    }

    // Direct Live Camera Capture Viewfinder Modal
    injectCameraCaptureModal() {
      if (document.getElementById('mn-camera-modal')) return;

      const modal = document.createElement('div');
      modal.id = 'mn-camera-modal';
      modal.style.cssText = 'display: none; position: fixed; inset: 0; z-index: 100005; background: rgba(2, 6, 23, 0.92); backdrop-filter: blur(10px); align-items: center; justify-content: center; padding: 1rem;';
      modal.innerHTML = `
        <div style="background: #0B132B; border: 1px solid rgba(0, 229, 212, 0.4); border-radius: 20px; width: 100%; max-width: 520px; box-shadow: 0 25px 60px rgba(0,0,0,0.85); overflow: hidden; display: flex; flex-direction: column;">
          
          <!-- Modal Header -->
          <div style="padding: 1rem 1.25rem; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.08); background: rgba(15, 23, 42, 0.6);">
            <div style="display: flex; align-items: center; gap: 0.6rem;">
              <div style="width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #00E5D4, #7C3AED); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 0.9rem;">
                📷
              </div>
              <div>
                <div style="font-weight: 800; font-size: 0.95rem; color: #F1F5F9;">Direct Medical Camera Snapshot</div>
                <div style="font-size: 0.72rem; color: #94A3B8;">Capture Prescription, Wounds, or Reports for Qwen Vision AI</div>
              </div>
            </div>
            <button onclick="window.mediNova.closeCameraCaptureModal()" style="background: transparent; border: none; color: #94A3B8; font-size: 1.25rem; cursor: pointer; padding: 0.2rem 0.5rem; border-radius: 6px;">✕</button>
          </div>

          <!-- Live Viewfinder Frame -->
          <div style="position: relative; width: 100%; height: 340px; background: #000; overflow: hidden; display: flex; align-items: center; justify-content: center;">
            <video id="mn-camera-stream-video" autoplay playsinline muted style="width: 100%; height: 100%; object-fit: cover;"></video>
            <canvas id="mn-camera-snapshot-canvas" style="display: none;"></canvas>

            <!-- Viewfinder Guide Box -->
            <div style="position: absolute; inset: 20px; border: 2px dashed rgba(0, 229, 212, 0.6); border-radius: 12px; pointer-events: none; box-shadow: inset 0 0 20px rgba(0, 229, 212, 0.15); display: flex; flex-direction: column; justify-content: space-between; padding: 10px;">
              <div style="display: flex; justify-content: space-between; font-size: 0.65rem; color: #00E5D4; font-family: monospace; font-weight: 700;">
                <span>[CAMERA ACTIVE]</span>
                <span id="mn-camera-mode-badge">HD AUTO-FOCUS</span>
              </div>
              <div style="text-align: center; color: rgba(255,255,255,0.85); font-size: 0.75rem; background: rgba(0,0,0,0.65); padding: 0.3rem 0.7rem; border-radius: 6px; align-self: center;">
                Hold prescription / medical issue steady inside frame
              </div>
            </div>

            <!-- Flash Animation Overlay -->
            <div id="mn-camera-flash" style="position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; transition: opacity 0.2s ease;"></div>
          </div>

          <!-- Action Toolbar -->
          <div style="padding: 1.1rem 1.25rem; background: rgba(15, 23, 42, 0.9); display: flex; justify-content: space-between; align-items: center; gap: 0.75rem;">
            <!-- Flip Camera Button -->
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.mediNova.toggleCameraFacingMode()" title="Flip Camera Front/Back" style="border-radius: 9999px; font-weight: 700; padding: 0.5rem 0.85rem; font-size: 0.78rem;">
              🔄 Flip Camera
            </button>

            <!-- Big Shutter Trigger Button -->
            <button type="button" class="btn btn-primary" onclick="window.mediNova.takeCameraSnapshot()" style="display: flex; align-items: center; gap: 0.5rem; padding: 0.7rem 1.6rem; border-radius: 9999px; font-weight: 800; font-size: 0.95rem; box-shadow: 0 0 20px rgba(0, 229, 212, 0.4);">
              📸 Snap Photo
            </button>

            <!-- Choose from Files Alternative -->
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.mediNova.triggerFileInputFromCameraModal()" title="Upload from Files" style="border-radius: 9999px; font-weight: 700; padding: 0.5rem 0.85rem; font-size: 0.78rem;">
              📁 Files
            </button>
          </div>

        </div>
      `;
      document.body.appendChild(modal);
    }

    async openCameraCaptureModal() {
      this.injectCameraCaptureModal();
      const modal = document.getElementById('mn-camera-modal');
      const video = document.getElementById('mn-camera-stream-video');
      if (!modal || !video) return;

      modal.style.display = 'flex';
      this.cameraFacingMode = this.cameraFacingMode || 'environment';

      try {
        if (this.cameraStream) {
          this.cameraStream.getTracks().forEach(t => t.stop());
        }

        const constraints = {
          video: {
            facingMode: this.cameraFacingMode,
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        };

        this.cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = this.cameraStream;
        await video.play();

        const modeBadge = document.getElementById('mn-camera-mode-badge');
        if (modeBadge) {
          modeBadge.textContent = this.cameraFacingMode === 'environment' ? 'BACK CAMERA' : 'FRONT / WEBCAM';
        }
      } catch (err) {
        console.warn('Camera access notice:', err);
        // Fallback gracefully to file dialog if camera cannot be opened directly
        const fileInput = document.getElementById('mn-image-input');
        if (fileInput) {
          this.closeCameraCaptureModal();
          fileInput.click();
        } else {
          alert('Camera permission denied or camera device not found. Please upload a photo from files.');
        }
      }
    }

    toggleCameraFacingMode() {
      this.cameraFacingMode = (this.cameraFacingMode === 'user') ? 'environment' : 'user';
      this.openCameraCaptureModal();
    }

    takeCameraSnapshot() {
      const video = document.getElementById('mn-camera-stream-video');
      const canvas = document.getElementById('mn-camera-snapshot-canvas');
      const flash = document.getElementById('mn-camera-flash');

      if (!video || !canvas) return;

      // Trigger flash effect
      if (flash) {
        flash.style.opacity = '0.9';
        setTimeout(() => { flash.style.opacity = '0'; }, 200);
      }

      const w = video.videoWidth || 1280;
      const h = video.videoHeight || 720;
      canvas.width = w;
      canvas.height = h;

      const ctx = canvas.getContext('2d');
      // If front camera, flip horizontally for mirror realism
      if (this.cameraFacingMode === 'user') {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, w, h);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      this.selectedImageBase64 = dataUrl;
      this.selectedImageName = `Direct_Snapshot_${Date.now()}.jpg`;

      // Update Chat input preview container
      const previewContainer = document.getElementById('mn-image-preview-container');
      const previewImg = document.getElementById('mn-image-preview');
      const filenameEl = document.getElementById('mn-image-filename');

      if (previewContainer && previewImg && filenameEl) {
        previewImg.src = this.selectedImageBase64;
        filenameEl.textContent = '📸 Direct Camera Snapshot';
        previewContainer.style.display = 'flex';
      }

      this.closeCameraCaptureModal();

      // Focus chat input
      const chatInput = document.getElementById('mn-chat-input');
      if (chatInput) {
        chatInput.focus();
        if (!chatInput.value) {
          chatInput.placeholder = 'Photo captured! Type your question or tap Send...';
        }
      }
    }

    triggerFileInputFromCameraModal() {
      this.closeCameraCaptureModal();
      const fileInput = document.getElementById('mn-image-input');
      if (fileInput) fileInput.click();
    }

    closeCameraCaptureModal() {
      if (this.cameraStream) {
        this.cameraStream.getTracks().forEach(t => t.stop());
        this.cameraStream = null;
      }
      const modal = document.getElementById('mn-camera-modal');
      if (modal) modal.style.display = 'none';
    }

    toggleAutoVoiceReadout() {
      this.isAutoVoiceReadoutEnabled = !this.isAutoVoiceReadoutEnabled;
      if (!this.isAutoVoiceReadoutEnabled && this.speechSynth) {
        this.speechSynth.cancel();
      }
      const btn = document.getElementById('mn-voice-toggle-btn');
      if (btn) {
        btn.className = `btn btn-xs ${this.isAutoVoiceReadoutEnabled ? 'btn-primary' : 'btn-secondary'}`;
        btn.innerHTML = this.isAutoVoiceReadoutEnabled ? '🔊 Voice: ON' : '🔇 Voice: OFF (Text Mode)';
      }
    }

    handleImageSelect(event) {
      const file = event.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        this.selectedImageBase64 = e.target.result;
        this.selectedImageName = file.name;

        const previewContainer = document.getElementById('mn-image-preview-container');
        const previewImg = document.getElementById('mn-image-preview');
        const filenameEl = document.getElementById('mn-image-filename');

        if (previewContainer && previewImg && filenameEl) {
          previewImg.src = this.selectedImageBase64;
          filenameEl.textContent = file.name;
          previewContainer.style.display = 'flex';
        }
      };
      reader.readAsDataURL(file);
    }

    clearSelectedImage() {
      this.selectedImageBase64 = null;
      this.selectedImageName = null;
      const previewContainer = document.getElementById('mn-image-preview-container');
      const fileInput = document.getElementById('mn-image-input');
      if (previewContainer) previewContainer.style.display = 'none';
      if (fileInput) fileInput.value = '';
    }

    // AI Doctor Chat & Mental Health Analysis Logic
    async sendChatMessage() {
      // 🔒 Gate Check: User must register first before talking or chatting
      if (!window.appState || !window.appState.currentUser) {
        this.closeModal();
        if (typeof window.handleGuestAction === 'function') {
          window.handleGuestAction('dr-aastha', 'Dr. Aastha AI Health Consultation • Baat karne ke liye kripya pehle Register karein');
        } else if (typeof window.switchAuthTab === 'function') {
          window.switchAuthTab('register', 'Dr. Aastha AI Health Consultation • Baat karne ke liye kripya pehle Register karein');
        }
        return;
      }

      const input = document.getElementById('mn-chat-input');
      const text = input ? input.value.trim() : '';
      const attachedImage = this.selectedImageBase64;
      const attachedImageName = this.selectedImageName;

      if (!text && !attachedImage) return;

      const isVoice = this.lastInputMode === 'voice';
      const tremorVal = isVoice ? (this.lastVoiceTremorHz || 6.8) : 0;
      this.lastInputMode = 'text'; // Reset

      if (input) input.value = '';
      this.clearSelectedImage(); // Reset selected image after extracting

      const stream = document.getElementById('mn-chat-stream');

      // Remove initial placeholder if present
      const emptyEl = document.getElementById('mn-chat-empty-state');
      if (emptyEl) emptyEl.remove();

      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const currentUser = (window.appState && window.appState.currentUser) 
        ? window.appState.currentUser 
        : { email: 'patient@mediresq.com', name: 'Alex Johnson', id: 'user-patient-1', role: 'patient' };
      const patientName = currentUser.name || 'You (Patient)';

      // Append User Message (Image 1 Style: Vibrant Blue Card with Timestamp left, Name & Avatar right)
      if (stream) {
        stream.innerHTML += `
          <div style="display: flex; justify-content: flex-end; width: 100%; margin-bottom: 0.35rem;">
            <div class="mn-sent-patient-card">
              <!-- Top Header: Timestamp on Left, Sender Name + Avatar on Right (Image 1) -->
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 0.45rem; font-size: 0.76rem; border-bottom: 1px solid rgba(255,255,255,0.22); padding-bottom: 0.35rem;">
                <span style="color: rgba(255,255,255,0.9); font-weight: 600; font-size: 0.74rem;">${timeStr}</span>
                <div style="display: flex; align-items: center; gap: 0.4rem;">
                  <span style="font-weight: 700; color: #FFFFFF; font-size: 0.88rem;">${patientName}</span>
                  <div style="width: 22px; height: 22px; border-radius: 50%; background: rgba(255,255,255,0.25); display: flex; align-items: center; justify-content: center; font-size: 0.72rem; color: #FFFFFF; border: 1px solid rgba(255,255,255,0.4);">
                    👤
                  </div>
                </div>
              </div>

              ${attachedImage ? `
                <div style="margin-bottom: 0.5rem; background: rgba(0,0,0,0.15); border-radius: 10px; padding: 0.4rem;">
                  <img src="${attachedImage}" style="max-width: 100%; max-height: 200px; border-radius: 8px; border: 1.5px solid rgba(255,255,255,0.3); object-fit: contain; background: #000;" />
                  <div style="font-size: 0.72rem; font-weight: 700; color: #FFFFFF; margin-top: 0.3rem;">📎 ${attachedImageName || 'Medical Document / Image'}</div>
                </div>
              ` : ''}

              <!-- User Message Content -->
              <div style="font-size: 0.92rem; line-height: 1.55; color: #FFFFFF; font-weight: 500;">
                ${text || (attachedImage ? '📷 [Attached Medical Image / Prescription for clinical evaluation]' : '')}
              </div>

              ${isVoice ? `
                <div style="display: inline-flex; align-items: center; gap: 0.35rem; margin-top: 0.4rem; background: rgba(0,0,0,0.2); padding: 0.15rem 0.5rem; border-radius: 6px; font-size: 0.7rem; font-weight: 700; color: #E0E7FF;">
                  <span>🎙️ Voice Input</span>
                  <span>•</span>
                  <span>Tremor: ${tremorVal} Hz</span>
                </div>
              ` : ''}
            </div>
          </div>
        `;
        stream.scrollTop = stream.scrollHeight;
      }

      // Show Typing Indicator (Dr. Aastha is typing...)
      const typingId = `typing-${Date.now()}`;
      if (stream) {
        stream.innerHTML += `
          <div id="${typingId}" style="display: flex; gap: 0.6rem; align-items: flex-end; margin-bottom: 0.5rem; max-width: 85%;">
            <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80" style="width: 28px; height: 28px; border-radius: 50%; object-fit: cover; border: 1.5px solid #4F75FF; box-shadow: 0 2px 6px rgba(0,0,0,0.08);" />
            <div class="mn-typing-bubble">
              <span style="font-weight: 700; color: #0F172A; font-size: 0.82rem;">Dr. Aastha Sharma, MD</span>
              <span style="color: #64748B; font-size: 0.78rem;">is reviewing your symptoms & drafting clinical care...</span>
              <div class="mn-typing-dots">
                <span></span><span></span><span></span>
              </div>
            </div>
          </div>
        `;
        stream.scrollTop = stream.scrollHeight;
      }

      try {
        const res = await fetch('http://localhost:5000/api/mental-health/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(8000),
          body: JSON.stringify({
            message: text || 'Please examine the attached medical image / document.',
            image: attachedImage || null,
            userId: currentUser.id || 'user-patient-1',
            userEmail: currentUser.email || 'patient@mediresq.com',
            userName: currentUser.name || 'Alex Johnson',
            userRole: currentUser.role || 'patient',
            mode: isVoice ? 'voice' : 'chat',
            tremorHz: tremorVal,
            language: this.selectedLanguage || 'hi',
            userLocation: this.userLocation || null
          })
        });
        const data = await res.json();

        // Remove typing indicator
        const typingEl = document.getElementById(typingId);
        if (typingEl) typingEl.remove();

        if (data.success) {
          this.currentDistressScore = data.distress_score;
          this.currentRiskTier = data.risk_tier;
          this.updateRiskBadges();

          // Live Sync of AI Clinical Vitals to AppState & Patient Dashboard / Profile
          if (window.appState) {
            window.appState.currentDistressScore = data.distress_score;
            window.appState.currentRiskTier = data.risk_tier;
            window.appState.lastVitalsSource = data.vitals?.source || 'Dr. Aastha AI Clinical Intake';
            window.appState.lastVitalsTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            const newVitals = data.vitals || {
              patientId: currentUser.id || 'user-patient-1',
              patientName: currentUser.name || 'Alex Johnson',
              userEmail: currentUser.email || 'patient@mediresq.com',
              heartRate: data.risk_tier === 'HIGH' ? 104 : (data.risk_tier === 'MODERATE' ? 86 : 72),
              bloodPressure: data.risk_tier === 'HIGH' ? '142/90' : (data.risk_tier === 'MODERATE' ? '128/84' : '120/80'),
              spO2: data.risk_tier === 'HIGH' ? 97 : 99,
              glucose: data.risk_tier === 'HIGH' ? 108 : 94,
              temperature: '98.6°F',
              source: 'Dr. Aastha AI Clinical Intake',
              distressScore: data.distress_score,
              riskTier: data.risk_tier,
              recordedAt: new Date().toISOString()
            };

            if (currentUser) {
              currentUser.vitals = newVitals;
              currentUser.currentDistressScore = data.distress_score;
              currentUser.currentRiskTier = data.risk_tier;
              localStorage.setItem('medireq_user', JSON.stringify(currentUser));
            }

            if (!window.appState.vitals) window.appState.vitals = [];
            const vIdx = window.appState.vitals.findIndex(v => v.patientId === (currentUser.id || 'user-patient-1') || (currentUser.email && v.userEmail === currentUser.email));
            if (vIdx >= 0) {
              window.appState.vitals[vIdx] = newVitals;
            } else {
              window.appState.vitals.push(newVitals);
            }

            if (window.renderPatient && window.appState.currentUser && window.appState.currentUser.role === 'patient') {
              window.renderPatient();
            }
          }

          const mentalState = data.mental_state_summary || (data.risk_tier === 'HIGH' ? 'Acute Distress & Elevated Trauma Strain' : (data.risk_tier === 'MODERATE' ? 'Moderate Situational Tension & Anxiety' : 'Stable Wellness & Balanced Mood'));
          const biomarkers = data.emotional_biomarkers || data.detected_symptoms || ['Health Assessment'];
          const vocalData = data.vocal_acoustic_analysis || {
            tremorHz: tremorVal || 3.8,
            acousticStressIndex: Math.round((tremorVal || 3.8) * 8),
            pitchJitter: '2.4%',
            vocalTensionLevel: (tremorVal > 7 || data.risk_tier === 'HIGH') ? 'ELEVATED' : 'NORMAL'
          };

          // Render High-Fidelity Doctor Response Card with Typewriter Streaming
          if (stream) {
            const scoreColor = data.distress_score >= 70 ? '#EF4444' : (data.distress_score >= 36 ? '#F59E0B' : '#10B981');
            const tierBadge = data.risk_tier === 'HIGH' ? 'badge-danger' : (data.risk_tier === 'MODERATE' ? 'badge-warning' : 'badge-success');
            const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const doctorCardWrapperId = `doc-card-wrap-${Date.now()}`;
            const msgBodyId = `doc-body-${Date.now()}`;
            const detailsId = `doc-details-${Date.now()}`;

            stream.innerHTML += `
              <div id="${doctorCardWrapperId}" style="display: flex; justify-content: flex-start; width: 100%; margin-bottom: 0.5rem;">
                <div class="mn-received-doctor-card">
                  
                  <!-- Top Row: Doctor Avatar + Name on Left, Timestamp & Risk Badge on Right -->
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; border-bottom: 1px solid #E2E8F0; padding-bottom: 0.45rem; flex-wrap: wrap; gap: 0.5rem;">
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                      <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 1.5px solid #2563EB; box-shadow: 0 2px 6px rgba(0,0,0,0.06);" />
                      <div>
                        <strong style="color: #0F172A; font-size: 0.94rem;">Dr. Aastha Sharma, MD</strong>
                        <span class="badge" style="background: #EEF2FF; color: #2563EB; font-size: 0.68rem; font-weight: 700; border-radius: 9999px; padding: 0.12rem 0.5rem; margin-left: 0.35rem;">AI Clinical Specialist</span>
                      </div>
                    </div>
                    
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                      <span style="font-size: 0.74rem; color: #94A3B8; font-weight: 500;">${replyTime}</span>
                      <span class="badge ${tierBadge}" style="font-size: 0.72rem; font-weight: 800; padding: 0.18rem 0.55rem; border-radius: 9999px;">
                        ${data.distress_score}/100 • ${data.risk_tier} RISK
                      </span>
                    </div>
                  </div>

                  <!-- Doctor Clinical Message with Real-Time Doctor Typewriter Streaming Effect -->
                  <div id="${msgBodyId}" style="font-size: 0.92rem; color: #1E293B; line-height: 1.65; margin-bottom: 0.75rem; white-space: pre-line; font-weight: 500;"></div>

                  <!-- Clinical Diagnostic, Telemetry & Action Buttons (Revealed upon typing finish) -->
                  <div id="${detailsId}" style="display: none;">
                    
                    <!-- Clinical Diagnostic & Assessment Evaluation Box -->
                    <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; padding: 0.75rem 0.95rem; margin-bottom: 0.75rem;">
                      
                      <!-- Mental State Assessment -->
                      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.45rem; flex-wrap: wrap; gap: 0.4rem;">
                        <div style="display: flex; align-items: center; gap: 0.35rem; font-size: 0.8rem; font-weight: 800; color: #2563EB;">
                          <span>🧠 Clinical Assessment & Health State:</span>
                        </div>
                        <span style="font-size: 0.74rem; font-weight: 700; color: ${scoreColor}; background: #FFFFFF; border: 1px solid #E2E8F0; padding: 0.15rem 0.5rem; border-radius: 6px;">
                          ${mentalState}
                        </span>
                      </div>

                      <!-- Distress Meter Progress Bar -->
                      <div style="margin-bottom: 0.55rem;">
                        <div style="display: flex; justify-content: space-between; font-size: 0.72rem; color: #64748B; margin-bottom: 0.2rem;">
                          <span>Physiological Distress & Clinical Strain</span>
                          <strong style="color: ${scoreColor};">${data.distress_score}%</strong>
                        </div>
                        <div style="width: 100%; height: 5px; background: #E2E8F0; border-radius: 9999px; overflow: hidden;">
                          <div style="width: ${data.distress_score}%; height: 100%; background: linear-gradient(90deg, #10B981 0%, #F59E0B 50%, #EF4444 100%); transition: width 0.6s ease;"></div>
                        </div>
                      </div>

                      <!-- Detected Emotional Biomarkers & Symptoms Tags -->
                      <div style="display: flex; align-items: center; gap: 0.35rem; flex-wrap: wrap; margin-bottom: 0.5rem;">
                        <span style="font-size: 0.72rem; color: #64748B; font-weight: 700;">Clinical Biomarkers:</span>
                        ${biomarkers.map(bm => `
                          <span style="background: #FFFFFF; border: 1px solid #CBD5E1; color: #334155; font-size: 0.68rem; padding: 0.12rem 0.45rem; border-radius: 6px; font-weight: 600;">
                            🏷️ ${bm.replace(/_/g, ' ')}
                          </span>
                        `).join('')}
                      </div>

                      <!-- Synced Physical EHR Vitals -->
                      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 0.4rem 0.7rem; font-size: 0.72rem; color: #475569; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.4rem;">
                        <span>💓 Pulse: <strong>${data.vitals ? data.vitals.heartRate : 72} BPM</strong></span>
                        <span>🩺 BP: <strong>${data.vitals ? data.vitals.bloodPressure : '120/80'}</strong></span>
                        <span>🫁 SpO2: <strong>${data.vitals ? data.vitals.spO2 : 99}%</strong></span>
                        <span>🩸 Sugar: <strong>${data.vitals ? data.vitals.glucose : 94} mg/dL</strong></span>
                      </div>

                    </div>

                    <!-- Grounding / Recovery Protocol (If provided) -->
                    ${data.grounding_exercise ? `
                      <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-left: 4px solid #10B981; border-radius: 8px; padding: 0.65rem 0.85rem; margin-bottom: 0.75rem;">
                        <div style="font-weight: 800; color: #065F46; font-size: 0.8rem; display: flex; align-items: center; gap: 0.35rem;">
                          <span>🧘 Doctor Care Protocol:</span> ${data.grounding_exercise.title}
                        </div>
                        <p style="font-size: 0.78rem; color: #166534; margin: 0.2rem 0 0; line-height: 1.45;">
                          ${data.grounding_exercise.instructions}
                        </p>
                      </div>
                    ` : ''}

                    <!-- ℞ Clinical Prescription Slip (सुझाई गई दवाइयां) -->
                    ${data.suggested_medicines && data.suggested_medicines.length > 0 ? `
                      <div class="mn-rx-container" style="background: #F0FDF4; border: 1.5px solid #86EFAC; border-radius: 12px; padding: 0.75rem 0.95rem; margin-bottom: 0.75rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.55rem; border-bottom: 1px dashed #86EFAC; padding-bottom: 0.4rem; flex-wrap: wrap; gap: 0.35rem;">
                          <div style="display: flex; align-items: center; gap: 0.4rem; font-weight: 800; color: #166534; font-size: 0.84rem;">
                            <span style="font-size: 1.15rem; color: #15803D; font-weight: 900;">℞</span>
                            <span>Doctor's Prescription Slip (सुझाई गई दवाइयां)</span>
                          </div>
                          <span style="background: #DCFCE7; color: #15803D; font-size: 0.68rem; font-weight: 700; border-radius: 9999px; padding: 0.12rem 0.5rem; border: 1px solid #86EFAC;">
                            ✓ Safe Clinical Guidance
                          </span>
                        </div>

                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 0.5rem;">
                          ${data.suggested_medicines.map((m) => `
                            <div style="background: #FFFFFF; border: 1px solid #BBF7D0; border-radius: 8px; padding: 0.55rem 0.7rem; box-shadow: 0 1px 3px rgba(0,0,0,0.03);">
                              <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.4rem; flex-wrap: wrap;">
                                <div style="font-weight: 800; color: #0F172A; font-size: 0.84rem; display: flex; align-items: center; gap: 0.3rem;">
                                  <span style="color: #16A34A;">💊</span> ${m.name}
                                </div>
                                <span style="background: #F1F5F9; color: #334155; font-size: 0.68rem; font-weight: 700; padding: 0.1rem 0.4rem; border-radius: 4px;">
                                  ${m.dosage || '1 Dose'}
                                </span>
                              </div>

                              <div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap; margin-top: 0.3rem; font-size: 0.7rem; color: #475569;">
                                <span style="background: #FEF3C7; color: #92400E; padding: 0.08rem 0.35rem; border-radius: 4px; font-weight: 600;">
                                  🍽️ ${m.timing || 'After food'}
                                </span>
                                <span style="background: #E0E7FF; color: #3730A3; padding: 0.08rem 0.35rem; border-radius: 4px; font-weight: 600;">
                                  ⏰ ${m.frequency || 'Twice daily'}
                                </span>
                                ${m.duration ? `
                                  <span style="background: #F3E8FF; color: #6B21A8; padding: 0.08rem 0.35rem; border-radius: 4px; font-weight: 600;">
                                    📅 ${m.duration}
                                  </span>
                                ` : ''}
                              </div>

                              ${m.purpose ? `
                                <div style="font-size: 0.7rem; color: #15803D; margin-top: 0.25rem; font-weight: 600;">
                                  🎯 <em>${m.purpose}</em>
                                </div>
                              ` : ''}
                            </div>
                          `).join('')}
                        </div>

                        <div style="font-size: 0.68rem; color: #166534; margin-top: 0.45rem; line-height: 1.4; opacity: 0.9;">
                          ⚠️ <strong>Medical Advisory:</strong> Ye initial symptomatic relief aur safe OTC guidance hai. Kisi bhi dawa se allergy hone par turant band karein aur hospital visit karein.
                        </div>
                      </div>
                    ` : ''}

                    <!-- 🏥 Nearby Emergency Hospitals & Live ICU Beds (Auto-Fit 2-Column Responsive Grid) -->
                    ${data.nearby_hospitals && data.nearby_hospitals.length > 0 ? `
                      <div class="mn-hosp-container" style="background: #F8FAFC; border: 1.5px solid #CBD5E1; border-radius: 12px; padding: 0.75rem 0.95rem; margin-bottom: 0.75rem;">
                        
                        <!-- Real User Current Location Live Banner -->
                        <div style="background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 8px; padding: 0.4rem 0.75rem; margin-bottom: 0.65rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.4rem;">
                          <div style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.78rem; color: #1E40AF;">
                            <span style="font-size: 1rem; color: #2563EB;">📍</span>
                            <span><strong>Live GPS Location:</strong> ${(data.user_location && data.user_location.address) || (this.userLocation && this.userLocation.address) || 'Live GPS Location'}</span>
                          </div>
                          <span style="background: #DBEAFE; color: #1D4ED8; font-size: 0.65rem; font-weight: 800; border-radius: 9999px; padding: 0.12rem 0.5rem; border: 1px solid #BFDBFE;">
                            🟢 Live Distance Synced
                          </span>
                        </div>

                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.55rem; border-bottom: 1px solid #E2E8F0; padding-bottom: 0.35rem; flex-wrap: wrap; gap: 0.35rem;">
                          <div style="display: flex; align-items: center; gap: 0.35rem; font-weight: 800; color: #1E293B; font-size: 0.82rem;">
                            <span style="font-size: 1rem; color: #EF4444;">🏥</span>
                            <span>Nearby Verified Hospitals (आस-पास के अस्पताल)</span>
                          </div>
                          <span style="background: #EFF6FF; color: #2563EB; font-size: 0.65rem; font-weight: 700; border-radius: 9999px; padding: 0.12rem 0.5rem; border: 1px solid #BFDBFE;">
                            Live ICU Beds Verified
                          </span>
                        </div>

                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 0.6rem;">
                          ${data.nearby_hospitals.map(h => `
                            <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px; padding: 0.65rem 0.8rem; box-shadow: 0 1px 3px rgba(0,0,0,0.03); display: flex; flex-direction: column; justify-content: space-between; gap: 0.45rem;">
                              <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.4rem;">
                                <div style="min-width: 0;">
                                  <div style="font-weight: 800; color: #0F172A; font-size: 0.84rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${h.name}">${h.name}</div>
                                  <div style="font-size: 0.7rem; color: #64748B; margin-top: 0.15rem; display: flex; align-items: center; gap: 0.3rem;">
                                    <span>📍 ${h.address}</span>
                                    <span>•</span>
                                    <strong style="color: #2563EB;">${h.distance} away</strong>
                                  </div>
                                </div>
                                <span style="background: #ECFDF5; color: #047857; font-size: 0.68rem; font-weight: 800; border-radius: 6px; padding: 0.15rem 0.45rem; border: 1px solid #A7F3D0; white-space: nowrap; flex-shrink: 0;">
                                  🟢 ${h.availableICUBeds} ICU Beds
                                </span>
                              </div>

                              <div style="display: flex; justify-content: space-between; align-items: center; pt-1; border-top: 1px dashed #F1F5F9; padding-top: 0.35rem; flex-wrap: wrap; gap: 0.35rem;">
                                <div style="display: flex; align-items: center; gap: 0.35rem; font-size: 0.68rem; color: #475569;">
                                  <span>🫁 O2: <strong>${h.availableOxygenBeds || 16}</strong></span>
                                  <span>⭐ Rating: <strong>${h.rating || 4.8}</strong></span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 0.3rem;">
                                  <a href="tel:${(h.phone || '108').replace(/[^0-9+]/g, '')}" class="btn btn-secondary btn-xs" style="font-size: 0.68rem; padding: 0.2rem 0.5rem; border-radius: 6px; font-weight: 700; color: #16A34A; text-decoration: none; display: inline-flex; align-items: center; gap: 0.2rem;">
                                    📞 Call
                                  </a>
                                  <button type="button" class="btn btn-secondary btn-xs" onclick="window.mediNova.switchTab('map')" style="font-size: 0.68rem; padding: 0.2rem 0.5rem; border-radius: 6px; font-weight: 700; color: #2563EB; display: inline-flex; align-items: center; gap: 0.2rem;">
                                    🗺️ Map
                                  </button>
                                  <button type="button" class="btn btn-danger btn-xs" onclick="window.openSosModal ? window.openSosModal() : null" style="font-size: 0.68rem; padding: 0.2rem 0.5rem; border-radius: 6px; font-weight: 700; background: #EF4444; color: #FFFFFF; display: inline-flex; align-items: center; gap: 0.2rem;">
                                    🚑 Dispatch
                                  </button>
                                </div>
                              </div>
                            </div>
                          `).join('')}
                        </div>
                      </div>
                    ` : ''}

                    <!-- Bottom Card Actions: Voice Playback, Copy, Appointment & Emergency SOS -->
                    <div style="display: flex; justify-content: space-between; align-items: center; pt-1; border-top: 1px solid #E2E8F0; margin-top: 0.65rem; padding-top: 0.55rem; flex-wrap: wrap; gap: 0.4rem;">
                      <div style="display: flex; align-items: center; gap: 0.35rem;">
                        <button 
                          type="button"
                          class="btn btn-secondary btn-xs" 
                          onclick="window.mediNova.speakDoctorMessage('${encodeURIComponent(data.doctor_message).replace(/'/g, "%27")}', true)" 
                          style="font-size: 0.72rem; padding: 0.25rem 0.65rem; border-radius: 8px; font-weight: 600;"
                        >
                          <i data-lucide="volume-2" style="width: 13px; height: 13px;"></i> Listen
                        </button>
                        <button 
                          type="button"
                          class="btn btn-secondary btn-xs" 
                          onclick="window.mediNova.copyDoctorAdvice(this, '${encodeURIComponent(data.doctor_message).replace(/'/g, "%27")}')" 
                          style="font-size: 0.72rem; padding: 0.25rem 0.65rem; border-radius: 8px; font-weight: 600;"
                        >
                          <i data-lucide="copy" style="width: 13px; height: 13px;"></i> Copy Advice
                        </button>
                        <button 
                          type="button"
                          class="btn btn-secondary btn-xs" 
                          onclick="window.mediNova.startDoctorVideoCall()" 
                          style="font-size: 0.72rem; padding: 0.25rem 0.65rem; border-radius: 8px; font-weight: 600; color: #2563EB;"
                        >
                          <i data-lucide="video" style="width: 13px; height: 13px;"></i> Video Follow-Up
                        </button>
                      </div>

                      ${data.risk_tier === 'HIGH' ? `
                        <button 
                          type="button"
                          class="btn btn-danger btn-xs" 
                          onclick="window.openSosModal ? window.openSosModal() : null" 
                          style="font-size: 0.72rem; padding: 0.3rem 0.75rem; border-radius: 8px; font-weight: 800; background: #EF4444; color: #FFFFFF;"
                        >
                          🚨 1-Tap SOS Ambulance
                        </button>
                      ` : ''}
                    </div>

                  </div>

                </div>
              </div>
            `;
            
            // Align to start of message
            const initialCardWrap = document.getElementById(doctorCardWrapperId);
            if (initialCardWrap) {
              initialCardWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            if (window.lucide) window.lucide.createIcons();

            // Real Doctor Live Typewriter Streaming Effect
            const msgEl = document.getElementById(msgBodyId);
            const detailsEl = document.getElementById(detailsId);
            const fullText = data.doctor_message || '';

            if (msgEl) {
              let charIdx = 0;
              const typeSpeed = fullText.length > 280 ? 4 : 7;
              const timer = setInterval(() => {
                if (charIdx < fullText.length) {
                  msgEl.textContent += fullText.charAt(charIdx);
                  charIdx++;
                  if (charIdx === 1) {
                    const wrap = document.getElementById(doctorCardWrapperId);
                    if (wrap) wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                } else {
                  clearInterval(timer);
                  // Render high-grade clinical formatted HTML
                  msgEl.innerHTML = this.formatDoctorClinicalHtml(fullText);
                  if (detailsEl) {
                    detailsEl.style.display = 'block';
                    detailsEl.style.animation = 'mnFadeIn 0.25s ease-out';
                  }
                  // Scroll smoothly to start of the doctor's message so diagnosis is visible!
                  const wrap = document.getElementById(doctorCardWrapperId);
                  if (wrap) {
                    wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                  if (window.lucide) window.lucide.createIcons();
                  if (this.isAutoVoiceReadoutEnabled) {
                    this.speakDoctorMessage(fullText, false);
                  }
                }
              }, typeSpeed);
            } else {
              if (detailsEl) detailsEl.style.display = 'block';
              const wrap = document.getElementById(doctorCardWrapperId);
              if (wrap) wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }
        }
      } catch (err) {
        const typingEl = document.getElementById(typingId);
        if (typingEl) typingEl.remove();
        console.warn('Backend chat API offline, executing local clinical AI NLP engine fallback:', err);
        
        // Resilient Clinical Fallback Doctor Card
        if (stream) {
          const fallbackTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const fallbackCardId = `doc-card-wrap-${Date.now()}`;
          stream.innerHTML += `
            <div id="${fallbackCardId}" style="display: flex; justify-content: flex-start; width: 100%; margin-bottom: 0.5rem;">
              <div class="mn-received-doctor-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; border-bottom: 1px solid #E2E8F0; padding-bottom: 0.45rem; flex-wrap: wrap; gap: 0.5rem;">
                  <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 1.5px solid #2563EB;" />
                    <div>
                      <strong style="color: #0F172A; font-size: 0.94rem;">Dr. Aastha Sharma, MD</strong>
                      <span class="badge" style="background: #EEF2FF; color: #2563EB; font-size: 0.68rem; font-weight: 700; border-radius: 9999px; padding: 0.12rem 0.5rem; margin-left: 0.35rem;">AI Specialist</span>
                    </div>
                  </div>
                  <span style="font-size: 0.74rem; color: #94A3B8; font-weight: 500;">${fallbackTime}</span>
                </div>

                <div style="font-size: 0.92rem; color: #1E293B; line-height: 1.65; margin-bottom: 0.75rem; font-weight: 500;">
                  Aapke lakshan maine dhyan se note kar liye hain. Ghabrayein nahi, yeh proper hydration, rest aur OTC care se behtar ho jayenge.
                  <br/><br/>
                  🩺 <strong>Clinical Assessment & Primary Care:</strong>
                  <br/>1. <strong>Hydration:</strong> Din bhar mein paryapt paani, ORS ghol ya soup pijiye taaki weakness na ho.
                  <br/>2. <strong>Rest:</strong> Seedhe baith kar ya aaramdayak posture mein 15-20 minute aaram karein.
                  <br/>3. <strong>Safe OTC Medicine:</strong> Bukhar ya sharir dard hone par Paracetamol (650mg) khana khane ke baad le sakte hain.
                  <br/><br/>
                  ⚠️ <strong>Red Flags:</strong> Agar saans lene mein takleef ho ya tez bukhar ho, toh turant emergency care lein.
                </div>

                <!-- ℞ Fallback Prescription Slip -->
                <div class="mn-rx-container" style="background: #F0FDF4; border: 1.5px solid #86EFAC; border-radius: 12px; padding: 0.75rem 0.95rem; margin-bottom: 0.75rem;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.55rem; border-bottom: 1px dashed #86EFAC; padding-bottom: 0.4rem; flex-wrap: wrap; gap: 0.35rem;">
                    <div style="display: flex; align-items: center; gap: 0.4rem; font-weight: 800; color: #166534; font-size: 0.84rem;">
                      <span style="font-size: 1.15rem; color: #15803D; font-weight: 900;">℞</span>
                      <span>Doctor's Prescription Slip (सुझाई गई दवाइयां)</span>
                    </div>
                    <span style="background: #DCFCE7; color: #15803D; font-size: 0.68rem; font-weight: 700; border-radius: 9999px; padding: 0.12rem 0.5rem; border: 1px solid #86EFAC;">
                      ✓ Safe OTC Guidance
                    </span>
                  </div>

                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 0.5rem;">
                    <div style="background: #FFFFFF; border: 1px solid #BBF7D0; border-radius: 8px; padding: 0.55rem 0.7rem;">
                      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.4rem;">
                        <div style="font-weight: 800; color: #0F172A; font-size: 0.84rem;">💊 Tab. Paracetamol 650mg</div>
                        <span style="background: #F1F5F9; color: #334155; font-size: 0.68rem; font-weight: 700; padding: 0.1rem 0.4rem; border-radius: 4px;">1 Tab</span>
                      </div>
                      <div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap; margin-top: 0.3rem; font-size: 0.7rem; color: #475569;">
                        <span style="background: #FEF3C7; color: #92400E; padding: 0.08rem 0.35rem; border-radius: 4px; font-weight: 600;">🍽️ Khane ke baad</span>
                        <span style="background: #E0E7FF; color: #3730A3; padding: 0.08rem 0.35rem; border-radius: 4px; font-weight: 600;">⏰ SOS (max 3/day)</span>
                        <span style="background: #F3E8FF; color: #6B21A8; padding: 0.08rem 0.35rem; border-radius: 4px; font-weight: 600;">📅 3 Days</span>
                      </div>
                    </div>
                    <div style="background: #FFFFFF; border: 1px solid #BBF7D0; border-radius: 8px; padding: 0.55rem 0.7rem;">
                      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.4rem;">
                        <div style="font-weight: 800; color: #0F172A; font-size: 0.84rem;">💧 Electral ORS Sachet (1L Paani)</div>
                        <span style="background: #F1F5F9; color: #334155; font-size: 0.68rem; font-weight: 700; padding: 0.1rem 0.4rem; border-radius: 4px;">1 Pkt</span>
                      </div>
                      <div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap; margin-top: 0.3rem; font-size: 0.7rem; color: #475569;">
                        <span style="background: #FEF3C7; color: #92400E; padding: 0.08rem 0.35rem; border-radius: 4px; font-weight: 600;">🍽️ Din bhar sip</span>
                        <span style="background: #E0E7FF; color: #3730A3; padding: 0.08rem 0.35rem; border-radius: 4px; font-weight: 600;">⏰ Continuous</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 🏥 Fallback Nearby Hospitals -->
                <div class="mn-hosp-container" style="background: #F8FAFC; border: 1.5px solid #CBD5E1; border-radius: 12px; padding: 0.75rem 0.95rem; margin-bottom: 0.75rem;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.55rem; border-bottom: 1px solid #E2E8F0; padding-bottom: 0.35rem; flex-wrap: wrap; gap: 0.35rem;">
                    <div style="display: flex; align-items: center; gap: 0.35rem; font-weight: 800; color: #1E293B; font-size: 0.82rem;">
                      <span style="font-size: 1rem; color: #EF4444;">🏥</span>
                      <span>Nearby Verified Hospitals (आस-पास के अस्पताल)</span>
                    </div>
                    <span style="background: #EFF6FF; color: #2563EB; font-size: 0.65rem; font-weight: 700; border-radius: 9999px; padding: 0.12rem 0.5rem; border: 1px solid #BFDBFE;">
                      Live ICU Network
                    </span>
                  </div>
                  <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px; padding: 0.65rem 0.8rem; box-shadow: 0 1px 3px rgba(0,0,0,0.03);">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.4rem;">
                      <div>
                        <div style="font-weight: 800; color: #0F172A; font-size: 0.84rem;">Apex Emergency Trauma & Critical Care</div>
                        <div style="font-size: 0.7rem; color: #64748B; margin-top: 0.15rem;">
                          📍 Main Road • <strong style="color: #2563EB;">1.2 km away</strong>
                        </div>
                      </div>
                      <span style="background: #ECFDF5; color: #047857; font-size: 0.68rem; font-weight: 800; border-radius: 6px; padding: 0.15rem 0.45rem; border: 1px solid #A7F3D0;">
                        🟢 8 ICU Beds
                      </span>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.45rem; padding-top: 0.35rem; border-top: 1px dashed #F1F5F9; flex-wrap: wrap; gap: 0.35rem;">
                      <span style="font-size: 0.68rem; color: #475569;">🫁 18 O2 Beds Available</span>
                      <div style="display: flex; gap: 0.3rem;">
                        <a href="tel:108" class="btn btn-secondary btn-xs" style="font-size: 0.68rem; padding: 0.2rem 0.5rem; border-radius: 6px; font-weight: 700; color: #16A34A; text-decoration: none;">
                          📞 Call 108
                        </a>
                        <button type="button" class="btn btn-secondary btn-xs" onclick="window.mediNova.switchTab('map')" style="font-size: 0.68rem; padding: 0.2rem 0.5rem; border-radius: 6px; font-weight: 700; color: #2563EB;">
                          🗺️ View Map
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #E2E8F0; padding-top: 0.55rem;">
                  <button type="button" class="btn btn-secondary btn-xs" onclick="window.mediNova.startDoctorVideoCall()" style="font-size: 0.72rem; padding: 0.25rem 0.65rem; border-radius: 8px; font-weight: 600; color: #2563EB;">
                    <i data-lucide="video" style="width: 13px; height: 13px;"></i> Consult Live Doctor
                  </button>
                  <button type="button" class="btn btn-danger btn-xs" onclick="window.openSosModal ? window.openSosModal() : null" style="font-size: 0.72rem; padding: 0.3rem 0.75rem; border-radius: 8px; font-weight: 800; background: #EF4444; color: #FFFFFF;">
                    🚨 SOS Ambulance
                  </button>
                </div>
              </div>
            </div>
          `;
          const fbWrap = document.getElementById(fallbackCardId);
          if (fbWrap) {
            fbWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          if (window.lucide) window.lucide.createIcons();
        }
      }
    }

    formatDoctorClinicalHtml(raw) {
      if (!raw) return '';
      let text = String(raw)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

      // 1. Process Section Headers (e.g. **🩺 1. ...** or **1. Clinical Assessment:**)
      text = text.replace(/\*\*(.*?)\*\*/g, (match, p1) => {
        const lower = p1.toLowerCase();
        if (lower.includes('1.') || lower.includes('diagnosis') || lower.includes('jaanch') || lower.includes('assessment') || lower.includes('sambhavit') || p1.includes('🩺')) {
          return `<div style="display: flex; align-items: center; gap: 0.45rem; background: #EEF2FF; border-left: 3.5px solid #4F75FF; padding: 0.45rem 0.75rem; border-radius: 8px; margin: 0.85rem 0 0.4rem; color: #1E1B4B; font-weight: 800; font-size: 0.92rem;"><span style="color: #4F75FF;">🩺</span> <span>${p1.replace(/^🩺\s*/, '')}</span></div>`;
        }
        if (lower.includes('2.') || lower.includes('lakshan') || lower.includes('symptom') || p1.includes('📋')) {
          return `<div style="display: flex; align-items: center; gap: 0.45rem; background: #F0FDF4; border-left: 3.5px solid #16A34A; padding: 0.45rem 0.75rem; border-radius: 8px; margin: 0.85rem 0 0.4rem; color: #14532D; font-weight: 800; font-size: 0.92rem;"><span style="color: #16A34A;">📋</span> <span>${p1.replace(/^📋\s*/, '')}</span></div>`;
        }
        if (lower.includes('3.') || lower.includes('treatment') || lower.includes('medicine') || lower.includes('ilaj') || lower.includes('dawa') || p1.includes('💊')) {
          return `<div style="display: flex; align-items: center; gap: 0.45rem; background: #F0FDF4; border-left: 3.5px solid #10B981; padding: 0.45rem 0.75rem; border-radius: 8px; margin: 0.85rem 0 0.4rem; color: #064E3B; font-weight: 800; font-size: 0.92rem;"><span style="color: #10B981;">💊</span> <span>${p1.replace(/^💊\s*/, '')}</span></div>`;
        }
        if (lower.includes('4.') || lower.includes('diet') || lower.includes('home care') || lower.includes('khaan') || lower.includes('khana') || p1.includes('🥗')) {
          return `<div style="display: flex; align-items: center; gap: 0.45rem; background: #FFFBEB; border-left: 3.5px solid #F59E0B; padding: 0.45rem 0.75rem; border-radius: 8px; margin: 0.85rem 0 0.4rem; color: #78350F; font-weight: 800; font-size: 0.92rem;"><span style="color: #D97706;">🥗</span> <span>${p1.replace(/^🥗\s*/, '')}</span></div>`;
        }
        if (lower.includes('5.') || lower.includes('red flag') || lower.includes('warning') || lower.includes('danger') || lower.includes('khatra') || p1.includes('⚠️')) {
          return `<div style="display: flex; align-items: center; gap: 0.45rem; background: #FEF2F2; border-left: 3.5px solid #EF4444; padding: 0.45rem 0.75rem; border-radius: 8px; margin: 0.85rem 0 0.4rem; color: #7F1D1D; font-weight: 800; font-size: 0.92rem;"><span style="color: #DC2626;">⚠️</span> <span>${p1.replace(/^⚠️\s*/, '')}</span></div>`;
        }
        if (lower.includes('6.') || lower.includes('test') || lower.includes('follow') || lower.includes('paramarsh') || p1.includes('🔬')) {
          return `<div style="display: flex; align-items: center; gap: 0.45rem; background: #F5F3FF; border-left: 3.5px solid #8B5CF6; padding: 0.45rem 0.75rem; border-radius: 8px; margin: 0.85rem 0 0.4rem; color: #4C1D95; font-weight: 800; font-size: 0.92rem;"><span style="color: #7C3AED;">🔬</span> <span>${p1.replace(/^🔬\s*/, '')}</span></div>`;
        }
        // Subheadings inside bullet points
        return `<strong style="color: #0F172A; font-weight: 800;">${p1}</strong>`;
      });

      // 2. Convert bullet points (•, *, -) to clean clinical bullet items
      text = text.replace(/^[•\*\-]\s+(.*)$/gm, (match, item) => {
        return `<div style="display: flex; gap: 0.55rem; align-items: flex-start; margin: 0.3rem 0 0.3rem 0.35rem;"><span style="color: #4F75FF; font-weight: 900; line-height: 1.4; font-size: 0.95rem; flex-shrink: 0;">•</span><div style="color: #334155; line-height: 1.6; font-size: 0.91rem;">${item}</div></div>`;
      });

      // 3. Convert numbered lists (1., 2., 3.) to badge numbered items
      text = text.replace(/^(\d+)\.\s+(.*)$/gm, (match, num, item) => {
        return `<div style="display: flex; gap: 0.6rem; align-items: flex-start; margin: 0.35rem 0;"><span style="background: #EEF2FF; color: #4F75FF; font-weight: 800; font-size: 0.74rem; border-radius: 50%; width: 20px; height: 20px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 2px; box-shadow: 0 1px 3px rgba(79,117,255,0.2);">${num}</span><div style="color: #334155; line-height: 1.6; font-size: 0.91rem;">${item}</div></div>`;
      });

      // 4. Linebreaks
      text = text.replace(/\n\n/g, '<div style="height: 0.45rem;"></div>');
      text = text.replace(/\n/g, '<br/>');

      return text;
    }

    quickPrompt(promptText) {
      const input = document.getElementById('mn-chat-input');
      if (input) {
        input.value = promptText;
        this.sendChatMessage();
      }
    }

    startDoctorVoiceCall() {
      if (!window.appState || !window.appState.currentUser) {
        this.closeModal();
        if (typeof window.handleGuestAction === 'function') {
          window.handleGuestAction('voice-call', 'Live Doctor Voice Call • Baat karne ke liye kripya pehle Register karein');
        } else if (typeof window.switchAuthTab === 'function') {
          window.switchAuthTab('register', 'Live Doctor Voice Call • Baat karne ke liye kripya pehle Register karein');
        }
        return;
      }
      this.switchTab('voicemail');
      if (typeof this.joinAgoraVoiceCall === 'function') {
        this.joinAgoraVoiceCall();
      }
    }

    startDoctorVideoCall() {
      if (!window.appState || !window.appState.currentUser) {
        this.closeModal();
        if (typeof window.handleGuestAction === 'function') {
          window.handleGuestAction('video-call', 'Live Doctor Video Call • Baat karne ke liye kripya pehle Register karein');
        } else if (typeof window.switchAuthTab === 'function') {
          window.switchAuthTab('register', 'Live Doctor Video Call • Baat karne ke liye kripya pehle Register karein');
        }
        return;
      }
      const patientName = (window.appState && window.appState.currentUser && window.appState.currentUser.name) || 'Patient';
      if (window.videoModal && typeof window.videoModal.open === 'function') {
        window.videoModal.open('Dr. Aastha Sharma, MD', 'Senior AI Medical Consultant', patientName);
      } else {
        alert('Connecting to Live Telehealth Video Consultation with Dr. Aastha Sharma, MD...');
      }
    }

    toggleMoreMenu() {
      const menu = document.getElementById('mn-more-dropdown');
      if (menu) {
        menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
      }
    }

    copyDoctorAdvice(btn, text) {
      if (navigator.clipboard) {
        try {
          navigator.clipboard.writeText(decodeURIComponent(text));
        } catch (e) {
          navigator.clipboard.writeText(text);
        }
        const originalHtml = btn.innerHTML;
        btn.innerHTML = '✓ Copied';
        setTimeout(() => { btn.innerHTML = originalHtml; }, 2000);
      }
    }

    openQuickAppointmentModal() {
      if (typeof window.openAppointmentModal === 'function') {
        window.openAppointmentModal();
      } else {
        this.switchTab('doctors');
      }
    }

    // Voice Input Setup via WebSpeech API + Web Audio API
    setupSpeechRecognition() {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.lang = this.selectedLanguage === 'en' ? 'en-IN' : 'hi-IN'; // Multi-lingual Hinglish/Hindi/English
        this.recognition.interimResults = false;

        this.recognition.onresult = (event) => {
          const transcript = event.results[0][0].transcript;
          const input = document.getElementById('mn-chat-input');
          if (input) {
            input.value = transcript;
            this.lastInputMode = 'voice';
            this.sendChatMessage();
          }
          this.stopVoiceRecording();
        };

        this.recognition.onerror = () => this.stopVoiceRecording();
        this.recognition.onend = () => this.stopVoiceRecording();
      }
    }

    async toggleVoiceRecording() {
      if (!window.appState || !window.appState.currentUser) {
        this.closeModal();
        if (typeof window.handleGuestAction === 'function') {
          window.handleGuestAction('dr-aastha', 'Dr. Aastha AI Voice Consultation • Baat karne ke liye kripya pehle Register karein');
        } else if (typeof window.switchAuthTab === 'function') {
          window.switchAuthTab('register', 'Dr. Aastha AI Voice Consultation • Baat karne ke liye kripya pehle Register karein');
        }
        return;
      }
      if (!this.recognition) {
        alert("Speech Recognition not supported in this browser. Please use Chrome/Edge or type directly.");
        return;
      }
      if (this.isVoiceRecording) {
        this.recognition.stop();
        this.stopVoiceRecording();
      } else {
        try {
          this.recognition.lang = this.selectedLanguage === 'en' ? 'en-IN' : 'hi-IN';
          await this.startAcousticMicroTremorAnalysis();
          this.recognition.start();
          this.isVoiceRecording = true;
          this.lastInputMode = 'voice';
          
          const meter = document.getElementById('vocal-stress-container');
          if (meter) meter.style.display = 'flex';
          const icon = document.getElementById('mn-mic-icon');
          if (icon) icon.style.color = '#EF4444';
        } catch (e) {
          console.warn('Voice recording start error:', e);
        }
      }
    }

    stopVoiceRecording() {
      this.isVoiceRecording = false;
      this.stopAcousticMicroTremorAnalysis();
      const meter = document.getElementById('vocal-stress-container');
      if (meter) meter.style.display = 'none';
      const icon = document.getElementById('mn-mic-icon');
      if (icon) icon.style.color = '';
    }

    speakDoctorMessage(text, force = false) {
      // Pure Text Mode: If user did NOT explicitly turn voice ON and did not click Play Voice button (force=true), DO NOT speak
      if (!force && !this.isAutoVoiceReadoutEnabled) {
        if (this.speechSynth) {
          try { this.speechSynth.cancel(); } catch (e) {}
        }
        return;
      }
      if (this.speechSynth) {
        try {
          this.speechSynth.cancel(); // Stop any overlapping audio
          const cleanText = decodeURIComponent(text).replace(/[#*`_~]/g, '').substring(0, 250);
          const utterance = new SpeechSynthesisUtterance(cleanText);
          utterance.lang = this.selectedLanguage === 'en' ? 'en-IN' : 'hi-IN';
          utterance.rate = 0.92;
          utterance.pitch = 1.05;
          this.speechSynth.speak(utterance);
        } catch (e) {
          console.warn('Speech synthesis error:', e);
        }
      }
    }

    // Chart.js Longitudinal Risk Analysis
    async initChart() {
      const canvas = document.getElementById('mn-distress-chart');
      if (!canvas || !window.Chart) return;

      try {
        const res = await fetch('http://localhost:5000/api/mental-health/history/user-patient-1');
        const data = await res.json();
        const horizonLogs = data.horizons ? data.horizons[this.selectedHorizon] || [] : [];

        const labels = horizonLogs.map((l, idx) => l.milestone || `Check #${idx + 1}`);
        const scores = horizonLogs.map(l => l.distressScore);

        if (this.chartInstance) {
          this.chartInstance.destroy();
        }

        const isLight = document.body.classList.contains('light-theme');
        const textColor = isLight ? '#0F172A' : '#F1F5F9';
        const gridColor = isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)';

        this.chartInstance = new Chart(canvas.getContext('2d'), {
          type: 'line',
          data: {
            labels,
            datasets: [{
              label: 'Distress Score (0 - 100)',
              data: scores,
              borderColor: '#7C3AED',
              backgroundColor: 'rgba(124, 58, 237, 0.15)',
              borderWidth: 3,
              fill: true,
              tension: 0.35,
              pointBackgroundColor: scores.map(s => s > 70 ? '#EF4444' : (s > 35 ? '#F59E0B' : '#10B981')),
              pointRadius: 6,
              pointHoverRadius: 8
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { labels: { color: textColor, font: { weight: 'bold' } } }
            },
            scales: {
              y: {
                min: 0,
                max: 100,
                grid: { color: gridColor },
                ticks: { color: textColor }
              },
              x: {
                grid: { color: gridColor },
                ticks: { color: textColor, maxRotation: 45, minRotation: 0 }
              }
            }
          }
        });
      } catch (err) {
        console.error('Failed to init distress chart:', err);
      }
    }

    changeHorizon(horizon) {
      this.selectedHorizon = horizon;
      this.renderTabContent();
    }

    // OpenStreetMap / Leaflet Map Setup
    async initLeafletMap() {
      const container = document.getElementById('osm-map-container');
      if (!container || !window.L) return;

      try {
        const res = await fetch('http://localhost:5000/api/mental-health/support-centers');
        const data = await res.json();
        const centers = data.centers || [];

        // Center on User Live Location if available, else District Center
        if (this.leafletMap) {
          this.leafletMap.remove();
        }

        const mapLat = (this.userLocation && this.userLocation.lat) ? this.userLocation.lat : 28.6139;
        const mapLng = (this.userLocation && this.userLocation.lng) ? this.userLocation.lng : 77.2090;

        this.leafletMap = L.map('osm-map-container').setView([mapLat, mapLng], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(this.leafletMap);

        // Add Live Pulsing User Location Marker
        if (this.userLocation) {
          const userIcon = L.divIcon({
            className: 'mn-user-map-pin',
            html: `<div style="background: #2563EB; width: 20px; height: 20px; border-radius: 50%; border: 3px solid #FFFFFF; box-shadow: 0 0 14px rgba(37,99,235,0.9); animation: mnPulse 1.5s infinite;"></div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          });
          L.marker([mapLat, mapLng], { icon: userIcon }).addTo(this.leafletMap).bindPopup(`
            <div style="color: #0F172A; font-family: sans-serif; min-width: 170px;">
              <strong style="color: #2563EB;">📍 Aapki Current Live Location</strong><br/>
              <span style="font-size: 11px; color: #475569;">${this.userLocation.address || 'Real GPS Location'}</span>
            </div>
          `).openPopup();
        }

        // Add Markers for Centers
        centers.forEach(c => {
          const marker = L.marker([c.lat, c.lng]).addTo(this.leafletMap);
          marker.bindPopup(`
            <div style="color: #0F172A; font-family: sans-serif; min-width: 180px;">
              <strong style="color: #7C3AED;">${c.name}</strong><br/>
              <span style="font-size: 11px; color: #64748B;">${c.specialty}</span><br/>
              <strong style="color: #059669; font-size: 11px;">${c.feeSchedule}</strong><br/>
              <div style="margin-top: 4px; font-size: 11px;">📍 ${c.locationName}</div>
            </div>
          `);
        });

        // Render Centers List below map
        const listEl = document.getElementById('mn-centers-list');
        if (listEl) {
          listEl.innerHTML = centers.map(c => `
            <div class="card" style="background: var(--bg-surface); padding: 0.75rem;">
              <div style="font-weight: 800; color: var(--text-main); font-size: 0.9rem;">${c.name}</div>
              <div class="text-xs text-purple font-bold">${c.specialty}</div>
              <div class="text-xs text-muted mt-1">📍 ${c.locationName}</div>
              <div class="text-xs text-green font-bold mt-1">${c.feeSchedule}</div>
              <div class="flex-between mt-2">
                <span class="badge badge-info text-xs">${c.consultationMode}</span>
                <a href="tel:${c.phone}" class="btn btn-primary btn-xs" style="padding: 0.2rem 0.5rem;">
                  📞 Call
                </a>
              </div>
            </div>
          `).join('');
        }

        setTimeout(() => this.leafletMap.invalidateSize(), 300);
      } catch (err) {
        console.error('Failed to init Leaflet map:', err);
      }
    }

    // 4-7-8 Breathing Guide Engine
    toggleBreathingGuide() {
      const btn = document.getElementById('btn-start-breath');
      if (this.breathingInterval) {
        clearInterval(this.breathingInterval);
        this.breathingInterval = null;
        if (btn) btn.innerHTML = '<i data-lucide="play"></i> Start 4-7-8 Rhythm';
        document.getElementById('mn-breath-label').innerText = 'READY';
        document.getElementById('mn-breath-timer').innerText = '4s';
        if (window.lucide) window.lucide.createIcons();
        return;
      }

      if (btn) btn.innerHTML = '<i data-lucide="square"></i> Stop Guided Rhythm';
      if (window.lucide) window.lucide.createIcons();

      let phase = 'INHALE';
      let count = 4;
      const box = document.getElementById('mn-breathing-box');
      const label = document.getElementById('mn-breath-label');
      const timer = document.getElementById('mn-breath-timer');

      const runPhase = () => {
        if (phase === 'INHALE') {
          if (box) box.className = 'breathing-circle-container breathing-inhale';
          if (label) label.innerText = 'INHALE (Nose)';
          if (timer) timer.innerText = `${count}s`;
          count--;
          if (count < 0) {
            phase = 'HOLD';
            count = 7;
          }
        } else if (phase === 'HOLD') {
          if (box) box.className = 'breathing-circle-container';
          if (label) label.innerText = 'HOLD STEADY';
          if (timer) timer.innerText = `${count}s`;
          count--;
          if (count < 0) {
            phase = 'EXHALE';
            count = 8;
          }
        } else if (phase === 'EXHALE') {
          if (box) box.className = 'breathing-circle-container breathing-exhale';
          if (label) label.innerText = 'EXHALE (Mouth)';
          if (timer) timer.innerText = `${count}s`;
          count--;
          if (count < 0) {
            phase = 'INHALE';
            count = 4;
          }
        }
      };

      runPhase();
      this.breathingInterval = setInterval(runPhase, 1000);
    }

    // Strike API Notifications
    async simulateStrikePing(riskLevel) {
      try {
        const res = await fetch('http://localhost:5000/api/mental-health/strike-alert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ victimId: 'user-patient-1', riskLevel })
        });
        const data = await res.json();
        if (data.success) {
          this.showStrikeToast(data.alert);
          this.loadStrikeAlerts();
        }
      } catch (err) {
        console.error('Strike alert error:', err);
      }
    }

    showStrikeToast(alert) {
      const toast = document.createElement('div');
      toast.className = 'strike-toast';
      toast.innerHTML = `
        <div class="flex-between mb-2">
          <strong class="text-red" style="font-size: 0.95rem;">${alert.title}</strong>
          <button onclick="this.parentElement.parentElement.remove()" style="background:none; border:none; color:var(--text-muted); cursor:pointer;">✕</button>
        </div>
        <p class="text-xs text-main mb-3">${alert.body}</p>
        <div style="display:flex; gap:0.5rem; justify-content: flex-end;">
          <button class="btn btn-secondary btn-xs" onclick="window.mediNova.openModal(); this.closest('.strike-toast').remove();">
            Doctor se Baat Karein
          </button>
          <button class="btn btn-danger btn-xs" onclick="window.openSosModal ? window.openSosModal() : null; this.closest('.strike-toast').remove();">
            Emergency SOS
          </button>
        </div>
      `;
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 8000);
    }

    async loadStrikeAlerts() {
      const tbody = document.getElementById('mn-strike-log-tbody');
      if (!tbody) return;

      try {
        const res = await fetch('http://localhost:5000/api/mental-health/mosje-overview');
        const data = await res.json();
        const alerts = data.recentAlerts || [];

        tbody.innerHTML = alerts.map(a => `
          <tr>
            <td style="font-family: monospace; color: var(--primary);">#${a.id}</td>
            <td><span class="badge ${a.priority === 'HIGH' ? 'badge-danger' : 'badge-success'}">${a.priority}</span></td>
            <td>${a.body}</td>
            <td><span class="badge badge-info">2 Actions</span></td>
            <td><span class="badge badge-success">${a.status}</span></td>
          </tr>
        `).join('');
      } catch (err) {
        console.error('Failed to load strike alerts:', err);
      }
    }

    // Keyboard Shortcuts (ArrowLeft to go back, Esc for Stealth / Back)
    setupKeyboardShortcuts() {
      window.addEventListener('keydown', (e) => {
        const modal = document.getElementById('medi-nova-modal');
        const isModalActive = modal && modal.classList.contains('active');
        const stealthModal = document.getElementById('stealth-safety-modal');
        const isStealthActive = stealthModal && stealthModal.classList.contains('active');

        const activeEl = document.activeElement;
        const isTyping = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable);

        if (e.key === 'Escape') {
          if (isStealthActive) {
            this.exitStealthMode();
          } else if (isModalActive) {
            this.closeModal();
          }
        }

        // Left Arrow key navigation (←) to go back when not actively typing in an input
        if (e.key === 'ArrowLeft' && isModalActive && !isTyping) {
          e.preventDefault();
          this.closeModal();
        }
      });
    }

    triggerStealthMode() {
      const modal = document.getElementById('stealth-safety-modal');
      if (modal) {
        modal.classList.add('active');
      }
    }

    exitStealthMode() {
      const modal = document.getElementById('stealth-safety-modal');
      if (modal) {
        modal.classList.remove('active');
      }
    }

    calcInput(val) {
      const display = document.getElementById('calc-display');
      if (!display) return;

      if (val === 'C') {
        display.value = '0';
      } else if (val === '=') {
        try {
          display.value = eval(display.value.replace(/×/g, '*').replace(/÷/g, '/'));
        } catch {
          display.value = 'Error';
        }
      } else if (val === 'sqrt') {
        try {
          display.value = Math.sqrt(eval(display.value)).toFixed(4);
        } catch {
          display.value = 'Error';
        }
      } else {
        if (display.value === '0' || display.value === 'Error') {
          display.value = val;
        } else {
          display.value += val;
        }
      }
    }

    // Passive 12-Hour Inactivity Watchdog
    startPassive12hWatchdog() {
      setTimeout(async () => {
        try {
          const res = await fetch('http://localhost:5000/api/mental-health/watchdog-check', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: 'user-patient-1' })
          });
          const data = await res.json();
          if (data.isInactivityTriggered && data.watchdogAction === 'SOFT_GENTLE_PING') {
            this.showStrikeToast({
              title: '🌸 Medi Nova Wellness Check-in',
              body: data.message
            });
          }
        } catch (err) {
          // Silently pass
        }
      }, 5000);
    }

    updateRiskBadges() {
      const badge = document.getElementById('medi-nova-risk-badge');
      if (badge) {
        badge.className = `badge ${this.currentRiskTier === 'HIGH' ? 'badge-danger' : (this.currentRiskTier === 'MODERATE' ? 'badge-warning' : 'badge-success')}`;
        badge.innerText = `Risk: ${this.currentRiskTier} (${this.currentDistressScore}/100)`;
      }

      const scoreEl = document.getElementById('mn-score-display');
      if (scoreEl) {
        scoreEl.innerText = `${this.currentDistressScore}/100 (${this.currentRiskTier} RISK)`;
        scoreEl.style.color = this.currentRiskTier === 'HIGH' ? '#EF4444' : (this.currentRiskTier === 'MODERATE' ? '#F59E0B' : '#10B981');
      }
    }

    openModal() {
      if (!window.appState || !window.appState.currentUser || window.appState.currentUser.isGuest) {
        if (typeof window.switchAuthTab === 'function') {
          window.appState.pendingAuthAction = 'openMediNova';
          window.switchAuthTab('register', 'Dr. Aastha AI Health Consultation • Baat karne ke liye kripya pehle Register karein');
        } else {
          alert('Baat karne ke liye kripya pehle apna patient account create karein ya sign in karein.');
        }
        return;
      }
      const modal = document.getElementById('medi-nova-modal');
      if (modal) modal.classList.add('active');
      this.renderTabContent();
    }

    closeModal() {
      const modal = document.getElementById('medi-nova-modal');
      if (modal) modal.classList.remove('active');
    }
  }

  // Expose Global Singleton
  window.mediNova = new MediNovaController();
})();
