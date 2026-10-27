/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Routes: System Admin & Operations Command Routes
 * ============================================================================
 */

const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');

// GET /api/admin/stats & /api/admin/metrics
router.get('/stats', AdminController.getDashboardStats);
router.get('/metrics', AdminController.getDashboardStats);

// GET & PUT /api/admin/settings
router.get('/settings', AdminController.getSettings);
router.put('/settings', AdminController.updateSettings);

// PUT /api/admin/users/:id/verify
router.put('/users/:id/verify', AdminController.verifyUser);

// POST /api/admin/broadcast
router.post('/broadcast', AdminController.setBroadcast);

// POST /api/admin/doctors (Register new Specialist Doctor)
router.post('/doctors', AdminController.createDoctor);

// PUT /api/admin/doctors/:id (Update Doctor Profile & Credentials)
router.put('/doctors/:id', AdminController.updateDoctor);

// DELETE /api/admin/doctors/:id (Remove Doctor from Registry)
router.delete('/doctors/:id', AdminController.deleteDoctor);

// GET /api/admin/doctors/:id/overview (Full Real-time Doctor Dossier & Consultations)
router.get('/doctors/:id/overview', AdminController.getDoctorOverview);

// POST /api/admin/patients (Register new Patient into EHR Directory)
router.post('/patients', AdminController.createPatient);

// PUT /api/admin/patients/:id (Update Patient Record & Clinical Info)
router.put('/patients/:id', AdminController.updatePatient);

// DELETE /api/admin/patients/:id (Remove Patient from EHR Directory)
router.delete('/patients/:id', AdminController.deletePatient);

// GET /api/admin/patients/:id/overview (Full Patient EHR Dossier, Vitals & Timeline)
router.get('/patients/:id/overview', AdminController.getPatientOverview);

module.exports = router;
