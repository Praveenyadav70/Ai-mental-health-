# 🏥 MEDIRESQ - Smart India Hackathon (SIH) Master Architecture & Pitch Guide

> **Project Name:** MEDIRESQ (Next-Generation Emergency Healthcare & Real-Time Telemetry Cloud)  
> **Architecture:** Standard Production MVC (Model-View-Controller) with Modular EJS Templates  
> **Tech Stack:** Node.js, Express.js, EJS, Vanilla CSS3 (Custom Dark Health-Tech System), Vanilla JavaScript (Reactive State Store), Firebase Realtime Cloud  

---

## 🌟 1. Project Overview & Problem Statement

### ❌ The Problem in Traditional Emergency Healthcare:
1. **Delayed Ambulance Dispatch:** 108/112 ambulance requests often take 20–45 minutes due to manual phone routing and zero real-time traffic/radar coordination.
2. **Zero Hospital Bed Pre-Allocation:** Ambulances frequently arrive at hospitals only to discover that ICU beds or ventilators are full, causing critical golden-hour loss.
3. **Fragmented Health Records:** Emergency doctors have no instant access to the patient's blood group, allergies (e.g. Penicillin), or chronic heart conditions.
4. **Lack of Encrypted Rural Telehealth:** Patients in remote areas struggle to consult verified specialists without physical travel.

### ✅ The MEDIRESQ Solution:
- **1-Tap Instant SOS Ambulance Dispatch:** Sub-3-second SOS summons with automated nearest ACLS ambulance dispatch and dynamic Haversine ETA calculation.
- **Paramedic Cockpit HUD & Siren Alerts:** Live audio-visual sirens, turn-by-turn route telemetry, and vital signs monitoring on the move.
- **Real-Time Hospital ICU Bed Matrix:** Live tracking of ICU beds, ventilators, and blood bank units before hospital arrival.
- **HIPAA-Compliant Encrypted Telehealth Video Rooms:** High-definition video consultations with digital e-Prescriptions (Rx) and pathology lab tracking.
- **Multi-Role RBAC (Role-Based Access Control):** Dedicated custom portals for **Patient**, **Doctor**, **Ambulance Driver/Paramedic**, and **Master Admin**.

---

## 🏗️ 2. Production MVC Project Structure

```
MEDIREQ/
├── config/
│   └── db.js                    # Firebase Cloud & Database Connection
│
├── controllers/
│   ├── authController.js        # Login, Register & 1-Click Fast Role Switcher
│   ├── emergencyController.js   # SOS Dispatch, Siren Alerts & Radar Telemetry
│   ├── appointmentController.js # In-Person & Telehealth Appointment Manager
│   ├── prescriptionController.js# e-Prescription (Rx) Generation & Signing
│   ├── labController.js         # Pathology & Diagnostic Lab Reports
│   ├── hospitalController.js    # ICU Beds, Ventilators & Blood Bank Allocation
│   └── adminController.js       # Central Operations Command & Broadcasts
│
├── models/
│   ├── User.js                  # User schema & RBAC roles
│   ├── Emergency.js             # SOS Dispatch & GPS coordinates schema
│   ├── Appointment.js           # Consultation schema & room links
│   ├── Prescription.js          # Digital Rx schema & medication schedule
│   ├── LabReport.js             # Diagnostics & pathology schema
│   └── Hospital.js              # Hospital beds & trauma level schema
│
├── routes/
│   ├── authRoutes.js            # /api/auth
│   ├── emergencyRoutes.js       # /api/emergencies
│   ├── appointmentRoutes.js     # /api/appointments
│   ├── prescriptionRoutes.js    # /api/prescriptions
│   ├── labRoutes.js             # /api/lab-reports
│   ├── hospitalRoutes.js        # /api/hospitals
│   ├── adminRoutes.js           # /api/admin
│   └── syncRoutes.js            # /api/sync/all
│
├── middleware/
│   ├── authMiddleware.js        # RBAC role verification middleware
│   └── errorMiddleware.js       # Global 404 & 500 error handler
│
├── services/
│   ├── userService.js           # User profiles & doctor directory operations
│   ├── emergencyService.js      # Haversine distance & dispatch algorithms
│   └── appointmentService.js    # Telehealth room session manager
│
├── utils/
│   ├── helper.js                # Haversine distance, ETA, and ID helpers
│   └── responseHandler.js       # Standardized JSON response handler
│
├── public/
│   ├── css/
│   │   └── style.css            # 860+ lines modern dark glassmorphism CSS
│   ├── js/
│   │   ├── api.js               # REST API client
│   │   ├── state.js             # Reactive State Store (Observer Pattern)
│   │   ├── app.js               # App router & initialization
│   │   ├── components/          # Navbar, Sidebar, Modals
│   │   └── pages/               # Role view renderers
│   └── images/
│       └── logo.svg             # Vector branding asset
│
├── views/
│   ├── index.ejs                # Master App Shell with modular include
│   ├── login.ejs                # Dedicated Auth & 1-Click Role Switcher view
│   ├── dashboard.ejs            # Dynamic Multi-Role Dashboard view
│   ├── partials/
│   │   ├── head.ejs             # Meta tags, Google Fonts, Lucide icons
│   │   ├── navbar.ejs           # Header nav with 1-tap SOS trigger
│   │   ├── sidebar.ejs          # Role-aware navigation menu
│   │   ├── broadcast.ejs        # Emergency alert broadcast banner
│   │   ├── modals.ejs           # SOS, Telehealth Video, Siren & Rx Modals
│   │   └── scripts.ejs          # Script loader & icon hydration
│   └── pages/
│       ├── auth/login.ejs
│       ├── patient/ (8 Views: Dashboard, Radar, Doctors, Appointments, Rx, Labs, EHR, Profile)
│       ├── doctor/ (4 Views: Command Center, Video Lobby, e-Prescriptions, Patient EHR)
│       ├── driver/ (2 Views: Paramedic Cockpit, Fleet Telemetry)
│       ├── admin/ (4 Views: Operations Command, Hospitals, Users, System Logs)
│       └── error.ejs
│
├── uploads/
│   └── .gitkeep
├── data/
│   └── seedData.js              # Seed database for instant hackathon testing
├── .env
├── package.json
└── server.js                    # Central Express Server
```

---

## 🎯 3. Step-by-Step Live Demo Flow for SIH Judges

When presenting to the jury:

### Step 1: Open the Application
- URL: `http://localhost:5000`
- Show the 1-Click Fast Demo Login role switcher (Patient, Doctor, Driver, Admin).

### Step 2: Patient Persona Walkthrough
- Click on **👤 Patient (Alex Johnson)**.
- Highlight:
  1. Live Vitals Telemetry (Heart rate: 72 BPM, SpO2: 99%, BP: 120/80).
  2. Click **🚨 EMERGENCY SOS** in the top navbar.
  3. Show the instant modal with severity levels (Critical Red, Orange, Yellow) and Target Trauma Center selection.
  4. Click **Confirm & Dispatch Ambulance Now**.
  5. Demonstrate the **Live GPS Radar Scanning HUD** with rotating sweep beam, ETA countdown (4 Mins), and driver contact.

### Step 3: Paramedic / Driver Persona Walkthrough
- Switch to **🚑 Paramedic (Capt. David Miller)** via top navbar switch.
- Highlight:
  1. Paramedic HUD displaying active Code Red emergency dispatch.
  2. Click **Simulate Siren Dispatch Alert** to show the incoming emergency siren modal.
  3. Check oxygen level (1800 PSI), defibrillator battery (98%), and route speed.

### Step 4: Doctor Persona Walkthrough
- Switch to **👨‍⚕️ Doctor (Dr. Evelyn Vance, MD)**.
- Highlight:
  1. Today's patient consultation queue.
  2. Click **Launch Encrypted Room** to demo the encrypted Telehealth video consultation.
  3. Click **Issue e-Prescription** to write and digitally sign an electronic prescription with dosage schedules.

### Step 5: Master Admin Persona Walkthrough
- Switch to **🔒 Master Admin (Harsh)**.
- Highlight:
  1. City-Wide emergency status: 3 Connected Trauma Hospitals, 24 Free ICU beds, 3.8 min average response time.
  2. Type a message in the **System-Wide Public Broadcast Ticker** and click Dispatch.
  3. Show the live broadcast updating instantaneously across the platform.

---

## 💬 4. SIH Viva / Judge Questions & Answers (Hinglish & English)

### Q1: "Aapka project existing 108/112 ambulance services se better kaise hai?"
> **Answer:** "Sir, traditional 108 system voice-call based hota hai jisme manual routing aur zero pre-hospital bed coordination hoti hai. MEDIRESQ me:
> 1. Instant 1-tap digital GPS SOS dispatch hota hai.
> 2. Ambulance en-route hote waqt hi destination hospital me ICU bed aur ventilator pre-reserve ho jata hai.
> 3. Emergency doctors patient ki complete allergy aur EHR history real-time dekh sakte hain."

### Q2: "Aapka architecture scale kaise karega?"
> **Answer:** "Hamne standard **Production MVC (Model-View-Controller)** pattern use kiya hai with modular **EJS partials**. REST APIs decoupled hain aur Firebase Realtime NoSQL Cloud ke sath hybrid synchronization enable hai. Isse zero frontend latency aur instantaneous cloud updates milte hain."

### Q3: "Offline ya low connectivity areas me kya hoga?"
> **Answer:** "MEDIRESQ hybrid caching support karta hai. Data local state aur in-memory store me persist rehta hai aur connection aate hi Firebase Realtime Database ke sath auto-sync ho jata hai."

---

## 🚀 5. How to Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start server
npm start
# or for live development
npm run dev

# 3. Access Portal in Browser
http://localhost:5000
```
