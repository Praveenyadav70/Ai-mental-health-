/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Routes: Authentication & Clearance Routes
 * ============================================================================
 */

const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');

// POST /api/auth/login (Standard User Login)
router.post('/login', AuthController.login);

// POST /api/auth/admin-login (Strictly .env Authenticated Admin Login)
router.post('/admin-login', AuthController.adminLogin);

// POST /api/auth/register (Standard User Registration)
router.post('/register', AuthController.register);

// POST /api/auth/google (Google Authentication)
router.post('/google', AuthController.googleLogin);

// PUT /api/auth/profile/:userId
router.put('/profile/:userId', AuthController.updateProfile);

// GET /api/auth/current-user
router.get('/current-user', AuthController.getCurrentUser);

module.exports = router;
