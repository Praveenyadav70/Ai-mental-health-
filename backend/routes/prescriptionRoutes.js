/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Routes: e-Prescription & Pharmacy Routes
 * ============================================================================
 */

const express = require('express');
const router = express.Router();
const PrescriptionController = require('../controllers/prescriptionController');

router.get('/', PrescriptionController.getAll);
router.get('/:id', PrescriptionController.getById);
router.post('/', PrescriptionController.create);

module.exports = router;
