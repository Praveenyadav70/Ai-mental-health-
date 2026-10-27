// Application State Store (Pure Vanilla JavaScript)

const DEMO_USERS = {
  patient: {
    id: 'user-patient-1',
    name: 'Alex Johnson',
    email: 'patient@mediresq.com',
    role: 'patient',
    phone: '+1 (555) 234-5678',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    bloodGroup: 'O+',
    age: 34,
    gender: 'Male',
    allergies: ['Penicillin', 'Peanuts', 'Sulfa Drugs'],
    chronicConditions: ['Hypertension (Stage 1)', 'Mild Asthma'],
    emergencyContactName: 'Sarah Johnson (Spouse)',
    emergencyContactPhone: '+1 (555) 876-5432'
  },
  doctor: {
    id: 'user-doctor-1',
    name: 'Dr. Evelyn Vance, MD, FACC',
    email: 'doctor@mediresq.com',
    role: 'doctor',
    phone: '+1 (555) 345-6789',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80',
    specialization: 'Cardiology & Interventional Care',
    rating: 4.9,
    hospitalAffiliation: 'Apex Trauma & Multi-Specialty Hospital',
    consultationFee: 120,
    isDoctorVerified: true
  },
  driver: {
    id: 'user-driver-1',
    name: 'Captain David Miller',
    email: 'driver@mediresq.com',
    role: 'driver',
    phone: '+1 (555) 678-9012',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    ambulancePlateNumber: 'MED-RESP-09',
    ambulanceType: 'Advanced Cardiac Life Support (ACLS)',
    driverStatus: 'available',
    driverRating: 4.9,
    totalTripsCompleted: 342,
    isDriverVerified: true
  },
  admin: {
    id: 'user-admin-praveen',
    name: 'Praveen (System Director & Emergency Commander)',
    email: 'praveen.y1310@gmail.com',
    role: 'admin',
    phone: '+91 98765 55667',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    title: 'Chief Medical & Emergency Dispatch Operations Command'
  }
};

class AppState {
  constructor() {
    const savedUser = localStorage.getItem('medireq_admin_user') || localStorage.getItem('medireq_user');
    this.currentUser = savedUser ? JSON.parse(savedUser) : null;
    this.currentRole = this.currentUser ? this.currentUser.role : 'admin';
    this.activeView = 'dashboard';
    this.authMode = 'login';
    this.isSidebarOpen = false;

    // Real-time Data Caches
    this.emergencies = [];
    this.hospitals = [];
    this.appointments = [];
    this.prescriptions = [];
    this.labReports = [];
    this.vitals = [];
    this.medicalHistory = [];
    this.settings = {
      platformName: 'MEDIRESQ Emergency & Health Cloud',
      emergencyHotline: '108 / 911',
      systemNotificationBroadcast: 'All trauma center emergency lines and ACLS fleet GPS beacons are operational.'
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
    this.listeners.forEach(fn => fn(this));
  }

  setUser(user) {
    this.currentUser = user;
    this.currentRole = user ? user.role : 'admin';
    if (user) {
      localStorage.setItem('medireq_admin_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('medireq_admin_user');
      localStorage.removeItem('medireq_user');
    }
    this.notify();
  }

  switchRole(role) {
    if (role === 'admin') {
      window.requestAdminAccess();
      return;
    }
    if (DEMO_USERS[role]) {
      this.setUser(DEMO_USERS[role]);
      this.setActiveView('dashboard');
    }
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

  logout() {
    this.currentUser = null;
    this.currentRole = 'admin';
    localStorage.removeItem('medireq_admin_user');
    localStorage.removeItem('medireq_user');
    this.notify();
  }
}

window.requestAdminAccess = function() {
  const adminId = prompt("MEDIRESQ Security Clearance:\nEnter Admin ID (e.g. PRAVEEN):");
  if (!adminId) return;
  const password = prompt("Enter Master Security Password:");
  if (!password) return;

  const cleanId = adminId.trim().toUpperCase();
  const cleanPass = password.trim();

  if ((cleanId === 'PRAVEEN' || cleanId === 'PRAVEEN.Y1310@GMAIL.COM' || cleanId === 'ADMIN') && cleanPass === 'Harsh@7067') {
    window.appState.setUser(DEMO_USERS.admin);
    window.appState.setActiveView('dashboard');
  } else {
    alert("Access Denied: Invalid Admin ID or Security Password.");
  }
};

window.appState = new AppState();
window.DEMO_USERS = DEMO_USERS;
