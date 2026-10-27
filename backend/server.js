/**
 * ============================================================================
 * MEDIRESQ - Pure Backend REST API Server (Port 5000)
 * Stack: Node.js + Express + Firebase Realtime Cloud
 * ============================================================================
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const { firebaseConfig, isFirebaseConnected, firebaseRestGet, firebaseRestSet } = require('./config/db');
const { dbStore } = require('./data/seedData');

// Import MVC REST API Routes
const authRoutes = require('./routes/authRoutes');
const emergencyRoutes = require('./routes/emergencyRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const prescriptionRoutes = require('./routes/prescriptionRoutes');
const labRoutes = require('./routes/labRoutes');
const hospitalRoutes = require('./routes/hospitalRoutes');
const adminRoutes = require('./routes/adminRoutes');
const syncRoutes = require('./routes/syncRoutes');
const mentalHealthRoutes = require('./routes/mentalHealthRoutes');

const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;

// Core Middlewares
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health Check Endpoint
app.get('/', (req, res) => {
  res.json({
    message: '🚀 MEDIRESQ Pure Backend REST API Server',
    status: 'online',
    version: '1.0.0',
    port: PORT,
    firebaseConnected: isFirebaseConnected,
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      emergencies: '/api/emergencies',
      hospitals: '/api/hospitals',
      appointments: '/api/appointments',
      prescriptions: '/api/prescriptions',
      labReports: '/api/lab-reports',
      admin: '/api/admin',
      sync: '/api/sync/all',
      mentalHealth: '/api/mental-health'
    }
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    platform: 'MEDIRESQ Emergency Health Cloud Backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    firebaseConnected: isFirebaseConnected,
    activeRecords: {
      users: dbStore.users.length,
      hospitals: dbStore.hospitals.length,
      emergencies: dbStore.emergencies.length,
      appointments: dbStore.appointments.length,
      prescriptions: dbStore.prescriptions.length,
      labReports: dbStore.labReports.length,
      distressLogs: (dbStore.distressLogs || []).length
    }
  });
});

app.get('/api/config', (req, res) => {
  res.json({
    firebase: {
      apiKey: firebaseConfig.apiKey,
      authDomain: firebaseConfig.authDomain,
      databaseURL: firebaseConfig.databaseURL,
      projectId: firebaseConfig.projectId,
      storageBucket: firebaseConfig.storageBucket,
      messagingSenderId: firebaseConfig.messagingSenderId,
      appId: firebaseConfig.appId,
      measurementId: firebaseConfig.measurementId
    },
    status: {
      isFirebaseConnected,
      version: '1.0.0',
      timestamp: new Date().toISOString()
    }
  });
});

// Register REST Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/emergencies', emergencyRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/lab-reports', labRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/sync', syncRoutes);
app.use('/api/mental-health', mentalHealthRoutes);

// Error Middlewares
app.use(notFoundHandler);
app.use(errorHandler);

// Automatic Realtime Cloud Synchronization & Hydration
async function syncDatabaseWithFirebase() {
  if (!isFirebaseConnected) {
    console.log('ℹ️ Operating in local store mode.');
    return;
  }

  try {
    console.log('🔄 Checking Firebase Realtime Cloud for live datasets...');
    const cloudAdmin = await firebaseRestGet('admin');
    if (cloudAdmin && typeof cloudAdmin === 'object' && cloudAdmin.email) {
      dbStore.admin = cloudAdmin;
      console.log('✅ Loaded dedicated Admin profile from Firebase Realtime Database:', cloudAdmin.name);
    } else {
      await firebaseRestSet('admin', dbStore.admin);
      console.log('☁️ Seeded dedicated Admin profile into Firebase Realtime Database.');
    }

    const cloudHospitals = await firebaseRestGet('hospitals');
    if (cloudHospitals && (Array.isArray(cloudHospitals) || typeof cloudHospitals === 'object')) {
      const parsed = Array.isArray(cloudHospitals) ? cloudHospitals : Object.values(cloudHospitals);
      if (parsed.length > 0) {
        dbStore.hospitals = parsed;
        console.log(`✅ Loaded ${parsed.length} hospitals from Firebase Realtime Database.`);
      }
    } else {
      await firebaseRestSet('hospitals', dbStore.hospitals);
      console.log('☁️ Seeded hospitals into Firebase Realtime Database.');
    }

    const cloudEmergencies = await firebaseRestGet('emergencies');
    if (cloudEmergencies && (Array.isArray(cloudEmergencies) || typeof cloudEmergencies === 'object')) {
      const parsed = Array.isArray(cloudEmergencies) ? cloudEmergencies : Object.values(cloudEmergencies);
      if (parsed.length > 0) {
        dbStore.emergencies = parsed;
        console.log(`✅ Loaded ${parsed.length} emergency incidents from Firebase.`);
      }
    } else {
      await firebaseRestSet('emergencies', dbStore.emergencies);
      console.log('☁️ Seeded active emergencies into Firebase Realtime Database.');
    }

    const cloudUsers = await firebaseRestGet('users');
    if (cloudUsers && (Array.isArray(cloudUsers) || typeof cloudUsers === 'object')) {
      const parsed = Array.isArray(cloudUsers) ? cloudUsers : Object.values(cloudUsers);
      if (parsed.length > 0) {
        dbStore.users = parsed;
        console.log(`✅ Loaded ${parsed.length} users from Firebase.`);
      }
    } else {
      await firebaseRestSet('users', dbStore.users);
      console.log('☁️ Seeded registered users into Firebase Realtime Database.');
    }

    const cloudAppointments = await firebaseRestGet('appointments');
    if (cloudAppointments && (Array.isArray(cloudAppointments) || typeof cloudAppointments === 'object')) {
      const parsed = Array.isArray(cloudAppointments) ? cloudAppointments : Object.values(cloudAppointments);
      if (parsed.length > 0) {
        dbStore.appointments = parsed;
      }
    } else {
      await firebaseRestSet('appointments', dbStore.appointments);
    }

    const cloudPrescriptions = await firebaseRestGet('prescriptions');
    if (cloudPrescriptions && (Array.isArray(cloudPrescriptions) || typeof cloudPrescriptions === 'object')) {
      const parsed = Array.isArray(cloudPrescriptions) ? cloudPrescriptions : Object.values(cloudPrescriptions);
      if (parsed.length > 0) {
        dbStore.prescriptions = parsed;
      }
    } else {
      await firebaseRestSet('prescriptions', dbStore.prescriptions);
    }

    const cloudLabReports = await firebaseRestGet('labReports');
    if (cloudLabReports && (Array.isArray(cloudLabReports) || typeof cloudLabReports === 'object')) {
      const parsed = Array.isArray(cloudLabReports) ? cloudLabReports : Object.values(cloudLabReports);
      if (parsed.length > 0) {
        dbStore.labReports = parsed;
      }
    } else {
      await firebaseRestSet('labReports', dbStore.labReports);
    }

    console.log('🔥 [Cloud Sync] All Realtime Database datasets synchronized and live!');
  } catch (err) {
    console.warn('⚠️ Firebase initial sync notice:', err.message);
  }
}

app.listen(PORT, async () => {
  console.log('================================================================');
  console.log(`⚡ MEDIRESQ Backend API running at: http://localhost:${PORT}`);
  console.log(`🔥 Firebase Project: ${firebaseConfig.projectId}`);
  console.log(`📡 Database URL: ${firebaseConfig.databaseURL}`);
  console.log('================================================================');
  await syncDatabaseWithFirebase();
});

module.exports = app;
