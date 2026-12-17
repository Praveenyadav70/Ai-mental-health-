// Application State Store (Pure Vanilla JavaScript)

const DEMO_USERS = {
  patient: {
    id: 'user-patient-1',
    name: 'Alex Johnson',
    email: 'patient@mediresq.com',
    role: 'patient',
    phone: '+91 98765 43210',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    bloodGroup: 'O+',
    age: 34,
    gender: 'Male',
    allergies: ['Penicillin', 'Peanuts', 'Sulfa Drugs'],
    chronicConditions: ['Hypertension (Stage 1)', 'Mild Asthma'],
    emergencyContactName: 'Sarah Johnson (Spouse)',
    emergencyContactPhone: '+91 98765 11223',
    address: '742 Evergreen Terrace, Sector 4, Metro Trauma Zone'
  },
  doctor: {
    id: 'user-doctor-1',
    name: 'Dr. Evelyn Vance, MD, FACC',
    email: 'doctor@mediresq.com',
    role: 'doctor',
    phone: '+91 98765 22334',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80',
    specialization: 'Cardiology & Interventional Care',
    qualification: 'MD (Cardiology), MBBS, FACC',
    rating: 4.9,
    hospitalAffiliation: 'Medi Nova Care Center - Cardiology Wing',
    consultationFee: 120,
    licenseNumber: 'DOC-ND-98231',
    isDoctorVerified: true,
    isOnDutyInCenter: true,
    opdRoom: 'Room 102 (Cardiology Wing A)',
    opdQueueCount: 2,
    opdWaitTimeMinutes: 5,
    dutyShift: 'Morning Shift (08:00 - 16:00)',
    liveStatus: 'present'
  },
  driver: {
    id: 'user-driver-1',
    name: 'Capt. David Miller',
    email: 'driver@mediresq.com',
    role: 'driver',
    phone: '+91 98765 44556',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    ambulancePlateNumber: 'DL-01-EM-9921',
    ambulanceType: 'Advanced Cardiac Life Support (ACLS)',
    driverStatus: 'available',
    driverRating: 4.98,
    totalTripsCompleted: 412,
    driverLicenseNumber: 'DL-IND-992011',
    isDriverVerified: true
  }
};

const DEFAULT_CENTER_DOCTORS = [
  {
    id: 'user-doctor-ai-aastha',
    name: 'Dr. Aastha (AI Clinical Director)',
    email: 'dr.aastha@mediresq.com',
    role: 'doctor',
    phone: '+91 1800-MED-NOVA',
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=200&auto=format&fit=crop&q=80',
    specialization: 'AI Trauma Care & Emergency Psychiatry',
    qualification: 'MD, PhD (Psychiatry AI), MoSJE Designated Triage',
    experienceYears: 10,
    hospitalAffiliation: 'Medi Nova Care Center (Apex Level 1)',
    consultationFee: 0,
    bio: 'Empathetic Clinical AI Specialist for trauma recovery, panic de-escalation, rapid triage, and 24/7 emergency response.',
    isDoctorVerified: true,
    licenseNumber: 'AI-MOSJE-9901',
    rating: 4.99,
    totalReviews: 890,
    isOnEmergencyCall: true,
    isOnDutyInCenter: true,
    opdRoom: 'Virtual Care Suite 01 (Medi Nova Hub)',
    opdQueueCount: 0,
    opdWaitTimeMinutes: 0,
    dutyShift: '24/7 Continuous AI Live Duty',
    liveStatus: 'present',
    isAiSpecialist: true
  },
  {
    id: 'user-doctor-1',
    name: 'Dr. Evelyn Vance, MD',
    email: 'doctor@mediresq.com',
    role: 'doctor',
    phone: '+91 98765 22334',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80',
    specialization: 'Adult Psychiatry & Mood Disorders',
    qualification: 'MD (Psychiatry), MBBS, Member Indian Psychiatric Society',
    experienceYears: 14,
    hospitalAffiliation: 'Medi Nova Mind Center - Mood & Anxiety Clinic',
    consultationFee: 120,
    bio: 'Senior Clinical Psychiatrist specializing in major depressive disorder, generalized anxiety, panic syndromes, and evidence-based pharmacotherapy.',
    isDoctorVerified: true,
    licenseNumber: 'DOC-ND-98231',
    rating: 4.9,
    totalReviews: 148,
    isOnEmergencyCall: true,
    isOnDutyInCenter: true,
    opdRoom: 'Room 102 (Psychiatry Suite A)',
    opdQueueCount: 2,
    opdWaitTimeMinutes: 5,
    dutyShift: 'Morning Shift (08:00 - 16:00)',
    liveStatus: 'present'
  },
  {
    id: 'user-doctor-2',
    name: 'Dr. Marcus Thorne, MD, PhD',
    email: 'marcus.thorne@mediresq.com',
    role: 'doctor',
    phone: '+91 98765 33445',
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80',
    specialization: 'Neuropsychiatry & Cognitive Behavioral Therapy (CBT)',
    qualification: 'MD, PhD (Neuroscience & Clinical Psychology), NIMHANS Alum',
    experienceYears: 18,
    hospitalAffiliation: 'Medi Nova Mind Center - CBT & Neuro-Wellness Wing',
    consultationFee: 150,
    bio: 'Lead Neuropsychiatrist dedicated to stress biomarker analysis, CBT-based psychotherapy, insomnia management, and trauma recovery.',
    isDoctorVerified: true,
    licenseNumber: 'DOC-MH-77124',
    rating: 4.95,
    totalReviews: 210,
    isOnEmergencyCall: true,
    isOnDutyInCenter: true,
    opdRoom: 'Room 204 (CBT Therapy Suite B)',
    opdQueueCount: 1,
    opdWaitTimeMinutes: 3,
    dutyShift: 'Morning Shift (09:00 - 17:00)',
    liveStatus: 'present'
  },
  {
    id: 'user-doctor-3',
    name: 'Dr. Priya Nair, MD',
    email: 'priya.nair@mediresq.com',
    role: 'doctor',
    phone: '+91 98765 66778',
    avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&auto=format&fit=crop&q=80',
    specialization: 'Child & Adolescent Psychology & Trauma Care',
    qualification: 'MD (Psychiatry), DNB, Fellowship Adolescent Mental Health',
    experienceYears: 11,
    hospitalAffiliation: 'Medi Nova Mind Center - Youth Mental Health Wing',
    consultationFee: 100,
    bio: 'Adolescent & Youth Mental Health specialist focusing on academic stress, family trauma, anxiety disorders, and behavioral therapy.',
    isDoctorVerified: true,
    licenseNumber: 'DOC-DL-44821',
    rating: 4.88,
    totalReviews: 175,
    isOnEmergencyCall: false,
    isOnDutyInCenter: true,
    opdRoom: 'Room 108 (Youth Counseling Wing)',
    opdQueueCount: 0,
    opdWaitTimeMinutes: 0,
    dutyShift: 'Full Day Shift (08:30 - 16:30)',
    liveStatus: 'present'
  },
  {
    id: 'user-doctor-4',
    name: 'Dr. Rajesh Sharma, MD, DPM',
    email: 'rajesh.sharma@mediresq.com',
    role: 'doctor',
    phone: '+91 98765 77889',
    avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=150&auto=format&fit=crop&q=80',
    specialization: 'Addiction Psychiatry & Acute Crisis Intervention',
    qualification: 'MD (Psychiatry), DPM, Specialist Crisis De-escalation',
    experienceYears: 20,
    hospitalAffiliation: 'Medi Nova Mind Center - 24/7 Crisis & De-addiction Unit',
    consultationFee: 160,
    bio: 'Chief Clinical Specialist for acute psychiatric crisis, suicidal ideation de-escalation, substance rehabilitation, and community distress care.',
    isDoctorVerified: true,
    licenseNumber: 'DOC-MH-11928',
    rating: 5.0,
    totalReviews: 320,
    isOnEmergencyCall: true,
    isOnDutyInCenter: true,
    opdRoom: 'Crisis Suite 01',
    opdQueueCount: 0,
    opdWaitTimeMinutes: 0,
    dutyShift: 'Emergency Night Shift (20:00 - 08:00)',
  },
  {
    id: 'user-doctor-5',
    name: 'Dr. Ananya Sen, M.Phil, PhD',
    email: 'ananya.sen@mediresq.com',
    role: 'doctor',
    phone: '+91 98765 88990',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80',
    specialization: 'Clinical Psychology & Mindfulness Therapy',
    qualification: 'M.Phil (Clinical Psychology), PhD, RCI Registered',
    experienceYears: 9,
    hospitalAffiliation: 'Medi Nova Mind Center - Counseling Block B',
    consultationFee: 90,
    bio: 'Licensed Clinical Psychologist specialized in burnout recovery, workplace anxiety, relationship counseling, and mindfulness-based stress reduction (MBSR).',
    isDoctorVerified: true,
    licenseNumber: 'RCI-WB-66512',
    rating: 4.88,
    totalReviews: 135,
    isOnEmergencyCall: false,
    isOnDutyInCenter: true,
    opdRoom: 'Room 105 (Mindfulness Lounge)',
    opdQueueCount: 1,
    opdWaitTimeMinutes: 4,
    dutyShift: 'Morning Shift (09:00 - 15:00)',
    liveStatus: 'present'
  }
];

class AppState {
  constructor() {
    const savedUser = localStorage.getItem('medireq_user');
    this.currentUser = savedUser ? JSON.parse(savedUser) : {
      id: 'guest-patient',
      name: 'Guest Patient',
      email: 'guest@mediresq.com',
      role: 'patient',
      isGuest: true,
      phone: '+91 98765 00000',
      bloodGroup: 'O+',
      age: 28,
      gender: 'Male',
      height: 172,
      weight: 68,
      emergencyContactName: 'Family Contact',
      emergencyContactPhone: '+91 98765 11223'
    };
    this.currentRole = this.currentUser ? (this.currentUser.role || 'patient') : 'patient';
    this.activeView = 'dashboard';
    this.authMode = null; // null: main page; 'login' | 'register': auth forms
    this.pendingAuthAction = null; // Store pending action to trigger after auth
    this.authNoticeMessage = null; // Banner message when prompted to register
    this.isSidebarOpen = false;

    // Real-time Data Caches
    this.users = [];
    this.emergencies = [];
    this.hospitals = [];
    this.appointments = [];
    this.prescriptions = [];
    this.labReports = [];
    this.vitals = [];
    this.medicalHistory = [];
    this.settings = {
      platformName: 'AURA MIND - Mental Health Support & Distress Monitoring Platform',
      emergencyHotline: '14416 (Tele-MANAS) / 1800-599-0019 (KIRAN)',
      systemNotificationBroadcast: 'AURA MIND Tele-MANAS (14416) crisis lines and real-time distress monitoring radar are active.'
    };

    // Live Telemetry Stream
    this.liveTelemetry = {
      speed: 62,
      heading: 45,
      oxygenLevel: 98,
      defibrillatorArmed: true,
      lastUpdated: new Date().toLocaleTimeString()
    };

    // Video Call State
    this.videoCall = {
      isOpen: false,
      doctorName: 'Dr. Evelyn Vance, MD',
      specialization: 'Cardiology',
      patientName: 'Alex Johnson'
    };

    // Subscribers for reactive UI updates
    this.listeners = [];
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(fn => {
      try {
        fn(this);
      } catch (err) {
        console.warn('State listener error:', err);
      }
    });
  }

  setUser(user) {
    this.currentUser = user;
    this.currentRole = user ? (user.role || 'patient') : 'patient';
    if (user) {
      localStorage.setItem('medireq_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('medireq_user');
    }
    this.notify();
  }

  switchRole(role) {
    // Check if user exists in live state.users
    const liveUser = (this.users || []).find(u => u.role === role);
    if (liveUser) {
      this.setUser(liveUser);
    } else if (DEMO_USERS[role]) {
      this.setUser(DEMO_USERS[role]);
    }
    this.setActiveView('dashboard');
  }

  setActiveView(view) {
    this.activeView = view;
    this.isSidebarOpen = false;
    this.notify();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  toggleSidebar(force) {
    this.isSidebarOpen = force !== undefined ? force : !this.isSidebarOpen;
    const sidebar = document.getElementById('sidebar-container');
    if (sidebar) {
      if (this.isSidebarOpen) {
        sidebar.classList.add('open');
      } else {
        sidebar.classList.remove('open');
      }
    }
  }

  // Helper Getters for Reactive Data Access
  getActiveEmergencyForUser() {
    const u = this.currentUser;
    if (!u) return null;
    if (u.role === 'driver') {
      return (this.emergencies || []).find(e => 
        (e.assignedDriverId === u.id || e.ambulancePlateNumber === u.ambulancePlateNumber || !e.assignedDriverId) &&
        e.status !== 'completed' && e.status !== 'cancelled'
      );
    }
    return (this.emergencies || []).find(e => 
      (e.patientId === u.id || e.patientName === u.name || (u.phone && e.patientPhone === u.phone)) &&
      e.status !== 'completed' && e.status !== 'cancelled'
    );
  }

  getAppointmentsForUser() {
    const u = this.currentUser;
    if (!u) return [];
    if (u.role === 'doctor') {
      return (this.appointments || []).filter(a => a.doctorId === u.id || a.doctorName === u.name);
    }
    return (this.appointments || []).filter(a => a.patientId === u.id || a.patientName === u.name || (u.phone && a.patientPhone === u.phone));
  }

  getPrescriptionsForUser() {
    const u = this.currentUser;
    if (!u) return [];
    if (u.role === 'doctor') {
      return (this.prescriptions || []).filter(p => p.doctorId === u.id || p.doctorName === u.name);
    }
    return (this.prescriptions || []).filter(p => p.patientId === u.id || p.patientName === u.name);
  }

  getLabReportsForUser() {
    const u = this.currentUser;
    if (!u) return [];
    if (u.role === 'doctor') {
      return this.labReports || [];
    }
    return (this.labReports || []).filter(l => l.patientId === u.id || l.patientName === u.name);
  }

  getVitalsForUser() {
    const u = this.currentUser;
    if (!u) return null;
    if (u.vitals) return u.vitals;
    const found = (this.vitals || []).find(v => v.patientId === u.id || (u.email && v.userEmail === u.email) || v.patientName === u.name);
    if (found) return found;
    return {
      patientId: u.id,
      patientName: u.name,
      heartRate: 72,
      bloodPressure: '120/80',
      spO2: 99,
      glucose: 94,
      temperature: '98.6°F',
      source: 'Clinical Telemetry Baseline',
      recordedAt: new Date().toISOString()
    };
  }

  getDoctorsPresentInCenter() {
    // Combine live users from DB + fallback defaults to ensure vibrant live roster
    const liveDoctorsFromUsers = (this.users || []).filter(u => u.role === 'doctor');
    
    // Merge or fallback to DEFAULT_CENTER_DOCTORS
    const merged = [...DEFAULT_CENTER_DOCTORS];
    
    liveDoctorsFromUsers.forEach(d => {
      const idx = merged.findIndex(m => m.id === d.id || m.email === d.email);
      if (idx >= 0) {
        merged[idx] = { ...merged[idx], ...d };
      } else {
        merged.push({
          isOnDutyInCenter: true,
          liveStatus: 'present',
          opdRoom: 'Room 106 (OPD Wing)',
          opdQueueCount: 1,
          opdWaitTimeMinutes: 5,
          dutyShift: 'Active Shift',
          ...d
        });
      }
    });

    return merged;
  }

  getCenterSpecialists(filter = 'all') {
    const all = this.getDoctorsPresentInCenter();
    if (!filter || filter === 'all') return all;
    
    return all.filter(d => {
      const spec = (d.specialization || '').toLowerCase();
      if (filter === 'psychiatry') return spec.includes('psychiatry') || spec.includes('mood');
      if (filter === 'cbt') return spec.includes('cbt') || spec.includes('behavioral') || spec.includes('neuro');
      if (filter === 'psychology') return spec.includes('psycholog') || spec.includes('counsel') || spec.includes('adolescent');
      if (filter === 'crisis') return spec.includes('crisis') || spec.includes('addiction') || spec.includes('de-escalation');
      if (filter === 'ai') return d.isAiSpecialist || spec.includes('ai') || spec.includes('aastha');
      return spec.includes(filter.toLowerCase());
    });
  }

  toggleDoctorPresence(doctorId, status = 'present') {
    const doctor = this.getDoctorsPresentInCenter().find(d => d.id === doctorId);
    if (doctor) {
      doctor.liveStatus = status;
      doctor.isOnDutyInCenter = status !== 'offline';
      
      // If Firebase is available, sync update
      if (typeof firebase !== 'undefined' && firebase.database) {
        try {
          firebase.database().ref(`users/${doctor.id}`).update({
            liveStatus: status,
            isOnDutyInCenter: doctor.isOnDutyInCenter
          });
        } catch (e) {
          console.warn('Firebase sync warning:', e);
        }
      }
      this.notify();
    }
  }

  logout() {
    localStorage.removeItem('medireq_user');
    this.currentUser = {
      id: 'guest-patient',
      name: 'Guest Patient',
      email: 'guest@mediresq.com',
      role: 'patient',
      isGuest: true,
      phone: '+91 98765 00000',
      bloodGroup: 'O+',
      age: 28,
      gender: 'Male',
      height: 172,
      weight: 68,
      emergencyContactName: 'Family Contact',
      emergencyContactPhone: '+91 98765 11223'
    };
    this.currentRole = 'patient';
    this.activeView = 'dashboard';
    this.authMode = null;
    this.notify();
  }
}

window.appState = new AppState();
window.DEMO_USERS = DEMO_USERS;
window.DEFAULT_CENTER_DOCTORS = DEFAULT_CENTER_DOCTORS;


