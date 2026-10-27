/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Controller: Auth Controller (User Login, Register, Google Auth & .env Admin Auth)
 * ============================================================================
 */

const { dbStore } = require('../data/seedData');
const UserService = require('../services/userService');
const { sendSuccess, sendError } = require('../utils/responseHandler');

class AuthController {
  
  /**
   * 🛡️ Dedicated Master Admin Login (Strictly authenticated via .env)
   */
  static async adminLogin(req, res) {
    try {
      const { adminId, email, password } = req.body;
      const inputId = (adminId || email || '').toString().trim();
      const inputPass = (password || '').toString().trim();

      if (!inputId || !inputPass) {
        return sendError(res, 'Admin ID / Email and Master Password are required.', 400);
      }

      // Read configured Admin credentials directly from .env
      const envAdminId = (process.env.ADMIN_ID || 'PRAVEEN').trim().toUpperCase();
      const envAdminEmail = (process.env.ADMIN_EMAIL || 'praveen.y1310@gmail.com').trim().toLowerCase();
      const envAdminPassword = (process.env.ADMIN_PASSWORD || 'Harsh@7067').trim();
      const envAdminName = process.env.ADMIN_NAME || 'Praveen (System Director & Emergency Commander)';

      const isIdMatch = inputId.toUpperCase() === envAdminId || 
                        inputId.toLowerCase() === envAdminEmail || 
                        inputId.toUpperCase() === 'ADMIN';

      const isPassMatch = inputPass === envAdminPassword;

      if (!isIdMatch || !isPassMatch) {
        return sendError(res, 'Access Denied: Invalid Master Admin ID or Security Password configured in .env', 401);
      }

      // Verified Master Admin Object
      const adminUser = {
        id: 'user-admin-master',
        name: envAdminName,
        email: envAdminEmail,
        role: 'admin',
        clearanceLevel: 'Level-5 Master Root Command',
        phone: '+91 98765 55667',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'
      };

      // Ensure admin exists in dbStore
      let existingAdmin = dbStore.users.find(u => u.role === 'admin');
      if (existingAdmin) {
        Object.assign(existingAdmin, adminUser);
      } else {
        dbStore.users.push(adminUser);
      }

      return res.json({
        success: true,
        message: '⚡ Master Admin clearance authorized via .env credentials',
        user: adminUser,
        data: { user: adminUser, token: 'mediresq-master-admin-token' },
        token: 'mediresq-master-admin-token'
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  /**
   * 👤 Standard User Login (Patient, Doctor, Ambulance Driver)
   */
  static async login(req, res) {
    try {
      const { email, password, role } = req.body;
      if (!email) {
        return sendError(res, 'Email address is required', 400);
      }

      const cleanInput = email.toString().trim();

      // If user tries to log in as admin from the general user client portal
      const envAdminId = (process.env.ADMIN_ID || 'PRAVEEN').trim().toUpperCase();
      const envAdminEmail = (process.env.ADMIN_EMAIL || 'praveen.y1310@gmail.com').trim().toLowerCase();

      if (cleanInput.toUpperCase() === envAdminId || cleanInput.toLowerCase() === envAdminEmail || role === 'admin') {
        return AuthController.adminLogin(req, res);
      }

      // Check standard registered users
      let user = dbStore.users.find(u => u.email.toLowerCase() === cleanInput.toLowerCase());
      
      if (!user && role) {
        user = dbStore.users.find(u => u.role === role);
      }

      if (!user) {
        return sendError(res, 'User not found. Please click "Create Account" to register.', 404);
      }

      const { password: pwd, ...safeUser } = user;
      return res.json({
        success: true,
        message: 'Signed in successfully',
        user: safeUser,
        data: { user: safeUser, token: 'sih-auth-token-jwt' },
        token: 'sih-auth-token-jwt'
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  /**
   * 📝 Standard User Registration
   */
  static async register(req, res) {
    try {
      const { 
        name, 
        email, 
        phone, 
        role, 
        password, 
        bloodGroup, 
        age, 
        gender, 
        height, 
        weight, 
        emergencyContactName, 
        emergencyContactPhone, 
        allergies, 
        chronicConditions, 
        specialization, 
        qualification,
        licenseNumber,
        hospitalAffiliation,
        opdRoom,
        consultationFee,
        experienceYears,
        dutyShift,
        ambulancePlateNumber 
      } = req.body;
      if (!name || !email) {
        return sendError(res, 'Name and email are required', 400);
      }

      const existing = UserService.getUserByEmail(email);
      if (existing) {
        return sendError(res, 'An account with this email already exists', 400);
      }

      const newUser = UserService.createUser({
        name,
        email,
        phone: phone || '',
        role: role || 'patient',
        password: password || 'password123',
        bloodGroup: bloodGroup || 'O+',
        age: age ? Number(age) : 30,
        gender: gender || 'Other',
        height: height ? Number(height) : 170,
        weight: weight ? Number(weight) : 65,
        emergencyContactName: emergencyContactName || '',
        emergencyContactPhone: emergencyContactPhone || phone || '',
        allergies: Array.isArray(allergies) ? allergies : (allergies ? [allergies] : []),
        chronicConditions: Array.isArray(chronicConditions) ? chronicConditions : (chronicConditions ? [chronicConditions] : []),
        specialization: specialization || (role === 'doctor' ? 'General Medicine' : ''),
        qualification: qualification || (role === 'doctor' ? 'MBBS, MD' : ''),
        licenseNumber: licenseNumber || (role === 'doctor' ? `DOC-IN-${Math.floor(10000 + Math.random() * 90000)}` : ''),
        hospitalAffiliation: hospitalAffiliation || (role === 'doctor' ? 'MediResQ Apex Hospital' : ''),
        opdRoom: opdRoom || (role === 'doctor' ? 'Room 201 (OPD Block)' : ''),
        consultationFee: consultationFee ? Number(consultationFee) : 500,
        experienceYears: experienceYears ? Number(experienceYears) : 8,
        dutyShift: dutyShift || 'Morning OPD (09:00 - 17:00)',
        liveStatus: 'present',
        isOnDutyInCenter: true,
        ambulancePlateNumber: ambulancePlateNumber || 'DL-01-EM-9921'
      });

      return res.status(201).json({
        success: true,
        message: 'Account created successfully',
        user: newUser,
        data: { user: newUser }
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  /**
   * 🔵 Direct Google Authentication (Firebase Sign-In Integration)
   */
  static async googleLogin(req, res) {
    try {
      const { email, name, avatar, uid, role } = req.body;
      if (!email) {
        return sendError(res, 'Google email address is required', 400);
      }

      const envAdminEmail = (process.env.ADMIN_EMAIL || 'admin@mediresq.com').trim().toLowerCase();
      const isConfiguredAdmin = email.toLowerCase() === envAdminEmail || role === 'admin';

      let user = dbStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (!user) {
        user = UserService.createUser({
          id: uid || `google-${Date.now()}`,
          name: name || (isConfiguredAdmin ? (process.env.ADMIN_NAME || 'Master Admin') : 'Google User'),
          email: email.toLowerCase(),
          avatar: avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
          role: isConfiguredAdmin ? 'admin' : (role || 'patient'),
          isGoogleAuth: true
        });
      } else {
        if (avatar) user.avatar = avatar;
        if (name && !user.name) user.name = name;
        if (isConfiguredAdmin) user.role = 'admin';
      }

      const { password, ...safeUser } = user;
      return res.json({
        success: true,
        message: 'Signed in via Google successfully',
        user: safeUser,
        token: isConfiguredAdmin ? 'mediresq-master-admin-token' : 'sih-google-auth-token'
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async updateProfile(req, res) {
    try {
      const userId = req.params.userId;
      const updated = UserService.updateUser(userId, req.body);
      if (!updated) return sendError(res, 'User not found', 404);
      return res.json({
        success: true,
        message: 'Profile updated successfully',
        user: updated,
        data: { user: updated }
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async getCurrentUser(req, res) {
    const role = req.headers['x-user-role'] || 'patient';
    const user = dbStore.users.find(u => u.role === role) || dbStore.users[0];
    const { password, ...safeUser } = user;
    return res.json({
      success: true,
      user: safeUser,
      data: { user: safeUser }
    });
  }
}

module.exports = AuthController;
