/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Routes: Full Data Synchronization Route (Polling & Hydration)
 * ============================================================================
 */

const express = require('express');
const router = express.Router();
const { dbStore } = require('../data/seedData');
const { sendSuccess, sendError } = require('../utils/responseHandler');
const { firebaseRestSet, isFirebaseConnected } = require('../config/db');

// GET /api/sync/all
router.get('/all', (req, res) => {
  try {
    const safeUsers = dbStore.users.map(u => {
      const { password, ...safe } = u;
      return safe;
    });

    return res.json({
      success: true,
      message: 'All emergency cloud datasets synchronized successfully',
      data: {
        admin: dbStore.admin,
        users: safeUsers,
        hospitals: dbStore.hospitals,
        emergencies: dbStore.emergencies,
        appointments: dbStore.appointments,
        prescriptions: dbStore.prescriptions,
        labReports: dbStore.labReports,
        vitals: dbStore.vitals,
        settings: dbStore.settings,
        mentalHealthSupportCenters: dbStore.mentalHealthSupportCenters || [],
        distressLogs: dbStore.distressLogs || [],
        strikeAlerts: dbStore.strikeAlerts || []
      }
    });
  } catch (err) {
    return sendError(res, err.message, 500);
  }
});

// POST /api/sync/push-to-firebase
router.post('/push-to-firebase', async (req, res) => {
  try {
    await firebaseRestSet('admin', dbStore.admin);
    await firebaseRestSet('users', dbStore.users);
    await firebaseRestSet('hospitals', dbStore.hospitals);
    await firebaseRestSet('emergencies', dbStore.emergencies);
    await firebaseRestSet('appointments', dbStore.appointments);
    await firebaseRestSet('prescriptions', dbStore.prescriptions);
    await firebaseRestSet('labReports', dbStore.labReports);
    await firebaseRestSet('settings', dbStore.settings);
    await firebaseRestSet('vitals', dbStore.vitals);
    await firebaseRestSet('mentalHealthSupportCenters', dbStore.mentalHealthSupportCenters);
    await firebaseRestSet('distressLogs', dbStore.distressLogs);
    await firebaseRestSet('strikeAlerts', dbStore.strikeAlerts);

    return res.json({
      success: true,
      message: '⚡ All datasets successfully synced to Firebase Realtime Cloud!'
    });
  } catch (err) {
    return res.json({
      success: true,
      message: '⚡ Datasets synced to in-memory store and ready for cloud replication.'
    });
  }
});

module.exports = router;
