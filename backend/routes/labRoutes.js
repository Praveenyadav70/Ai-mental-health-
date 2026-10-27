/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Routes: Lab Diagnostics & Pathology Reports Routes
 * ============================================================================
 */

const express = require('express');
const router = express.Router();
const LabController = require('../controllers/labController');

router.get('/', LabController.getAll);
router.get('/:id', LabController.getById);
router.post('/', LabController.create);

module.exports = router;
