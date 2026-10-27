/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Routes: Appointment & Telehealth Routes
 * ============================================================================
 */

const express = require('express');
const router = express.Router();
const AppointmentController = require('../controllers/appointmentController');

// GET /api/appointments/doctors
router.get('/doctors', AppointmentController.getDoctors);

// GET /api/appointments
router.get('/', AppointmentController.getAll);

// GET /api/appointments/:id
router.get('/:id', AppointmentController.getById);

// POST /api/appointments
router.post('/', AppointmentController.create);

// PUT /api/appointments/:id/status
router.put('/:id/status', AppointmentController.updateStatus);

module.exports = router;
