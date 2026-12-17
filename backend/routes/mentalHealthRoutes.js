/**
 * ============================================================================
 * MEDIRESQ - Medi Nova Mental Health & Distress Monitoring Routes
 * Endpoints for Dual Voice/Text AI Doctor, Multi-Horizon Risk, Strike API, OSM
 * ============================================================================
 */

const express = require('express');
const router = express.Router();
const mentalHealthController = require('../controllers/mentalHealthController');

// 1. Dual Voice / Text AI Doctor Consultation (Dr. Aastha)
router.post('/chat', mentalHealthController.consultAiDoctor);

// 2. Longitudinal Multi-Horizon Risk History (1D, 1W, 1M, 1Y)
router.get('/history/:userId?', mentalHealthController.getLongitudinalDistressHistory);

// 3. Strike Notification API Dispatch & Care Pings
router.post('/strike-alert', mentalHealthController.triggerStrikeNotification);

// 4. OpenStreetMap (OSM) Support Centers & Safe Zones
router.get('/support-centers', mentalHealthController.getSupportCentersAndSafeZones);

// 5. Acoustic Voice Stress & Micro-Tremor Biomarker
router.post('/voice-stress', mentalHealthController.analyzeVoiceStress);

// 6. 12-Hour Inactivity Watchdog
router.post('/watchdog-check', mentalHealthController.checkInactivityWatchdog);

// 7. MoSJE Nodal Officer Master Dashboard
router.get('/mosje-overview', mentalHealthController.getMoSJEOverview);

// 8. Agora RTC Live Audio/Video Stream Token Generator
router.get('/agora-token', mentalHealthController.generateAgoraRtcToken);

// 9. AI Dr. Aastha Voice Mail Send & Analyze
router.post('/voicemail', mentalHealthController.saveVoiceMail);

// 10. Retrieve Patient Voice Mails Archive
router.get('/voicemail/:userId?', mentalHealthController.getVoiceMails);

// 11. Retrieve Multi-Horizon AI Consultations (1D, 1W, 1M, ALL) for Patient, Doctor & Admin
router.get('/consultations', mentalHealthController.getAiConsultations);
router.get('/consultations/:userId', mentalHealthController.getAiConsultations);

// 12. Autonomous AI Cognitive Distortion & CBT Reframing Analysis
router.post('/cbt-reframe', mentalHealthController.analyzeCbtDistortions);

// 13. Autonomous AI MindRx™ Care Plan Generator
router.post('/mind-rx', mentalHealthController.generateMindRx);

module.exports = router;

