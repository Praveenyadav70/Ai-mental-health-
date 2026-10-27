/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Routes: Emergency SOS Dispatch & Telemetry Routes
 * [SIH Presentation]: Real-time IoT GPS Feed & Emergency Telemetry
 * ============================================================================
 */

const express = require('express');
const router = express.Router();
const EmergencyController = require('../controllers/emergencyController');

// GET /api/emergencies
router.get('/', EmergencyController.getAll);

// GET /api/emergencies/:id
router.get('/:id', EmergencyController.getById);

// POST /api/emergencies/request & /trigger-sos & /
router.post('/request', EmergencyController.triggerSos);
router.post('/trigger-sos', EmergencyController.triggerSos);
router.post('/', EmergencyController.triggerSos);

// 📡 IoT Hardware & Mobile GPS Telemetry Feed (Dynamic Device ID / AIS-140 Receiver)
router.post('/iot-feed', EmergencyController.ingestIotGpsFeed);
router.post('/gps-feed', EmergencyController.ingestIotGpsFeed);
router.post('/telemetry-stream', EmergencyController.ingestIotGpsFeed);

// POST /api/emergencies/vitals
router.post('/vitals', EmergencyController.logVitals);

// PUT /api/emergencies/:id/status
router.put('/:id/status', EmergencyController.updateStatus);

// PUT /api/emergencies/:id/telemetry & /location
router.put('/:id/telemetry', EmergencyController.updateTelemetry);
router.put('/:id/location', EmergencyController.updateTelemetry);

module.exports = router;
