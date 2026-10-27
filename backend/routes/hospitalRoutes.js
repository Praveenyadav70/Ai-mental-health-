/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Routes: Hospital & Trauma Center Routes
 * ============================================================================
 */

const express = require('express');
const router = express.Router();
const HospitalController = require('../controllers/hospitalController');

router.get('/', HospitalController.getAll);
router.get('/:id', HospitalController.getById);
router.put('/:id/beds', HospitalController.updateBeds);

module.exports = router;
