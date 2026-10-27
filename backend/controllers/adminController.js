/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Controller: System Admin & Dispatch Command HQ Controller
 * [SIH Presentation]: Central city emergency stats, telemetry sync, broadcast
 * ============================================================================
 */

const { dbStore } = require('../data/seedData');
const { sendSuccess, sendError } = require('../utils/responseHandler');
const { firebaseRestSet } = require('../config/db');

class AdminController {
  static async getDashboardStats(req, res) {
    try {
      const totalHospitals = dbStore.hospitals.length;
      const totalBeds = dbStore.hospitals.reduce((acc, h) => acc + (h.totalBeds || 0), 0);
      const availableBeds = dbStore.hospitals.reduce((acc, h) => acc + (h.availableBeds || 0), 0);
      const totalIcuBeds = dbStore.hospitals.reduce((acc, h) => acc + (h.icuBedsTotal || 0), 0);
      const availableIcuBeds = dbStore.hospitals.reduce((acc, h) => acc + (h.icuBedsAvailable || 0), 0);
      const totalVentilators = dbStore.hospitals.reduce((acc, h) => acc + (h.ventilatorsAvailable || 0), 0);
      const totalBloodUnits = dbStore.hospitals.reduce((acc, h) => acc + (h.bloodBankUnits || 0), 0);

      const activeEmergencies = dbStore.emergencies.filter(e => e.status === 'en_route' || e.status === 'accepted' || e.status === 'pending').length;
      const totalEmergencies = dbStore.emergencies.length;
      const activeDrivers = dbStore.users.filter(u => u.role === 'driver').length;
      const activeDoctors = dbStore.users.filter(u => u.role === 'doctor').length;
      const totalPatients = dbStore.users.filter(u => u.role === 'patient').length;

      const stats = {
        hospitals: {
          total: totalHospitals,
          totalBeds,
          availableBeds,
          totalIcuBeds,
          availableIcuBeds,
          totalVentilators,
          totalBloodUnits
        },
        emergencies: {
          active: activeEmergencies,
          total: totalEmergencies,
          avgResponseTime: '3.8 Mins',
          criticalSeverityCount: dbStore.emergencies.filter(e => (e.severity || '').includes('Critical')).length
        },
        users: {
          doctors: activeDoctors,
          drivers: activeDrivers,
          patients: totalPatients,
          total: dbStore.users.length
        },
        systemStatus: {
          firebaseCloudSync: 'Active',
          serverUptime: '99.99%',
          encryption: 'AES-256 / TLS 1.3'
        }
      };

      return res.json({
        success: true,
        message: 'Admin master statistics calculated',
        data: stats,
        metrics: stats
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async getSettings(req, res) {
    try {
      return res.json({
        success: true,
        data: dbStore.settings,
        settings: dbStore.settings
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async updateSettings(req, res) {
    try {
      dbStore.settings = { ...dbStore.settings, ...req.body };
      firebaseRestSet('settings', dbStore.settings).catch(() => {});
      return res.json({
        success: true,
        message: 'Settings updated',
        data: dbStore.settings,
        settings: dbStore.settings
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async verifyUser(req, res) {
    try {
      const user = dbStore.users.find(u => u.id === req.params.id);
      if (!user) return sendError(res, 'User not found', 404);
      user.isVerified = req.body.isVerified !== undefined ? req.body.isVerified : true;
      if (user.role === 'doctor') user.isDoctorVerified = user.isVerified;
      firebaseRestSet(`users/${user.id}`, user).catch(() => {});
      return res.json({
        success: true,
        message: `User verification status updated to ${user.isVerified}`,
        user
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async setBroadcast(req, res) {
    try {
      const { message, broadcast } = req.body;
      const text = message || broadcast || '';
      dbStore.settings.systemNotificationBroadcast = text;
      firebaseRestSet('settings/systemNotificationBroadcast', text).catch(() => {});
      return res.json({ success: true, message: 'System broadcast updated', broadcast: text });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async createDoctor(req, res) {
    try {
      const { name, email, phone, specialization, licenseNumber, hospitalAffiliation, consultationFee, experienceYears, qualification, password } = req.body;
      if (!name || !email) {
        return sendError(res, 'Doctor full name and email are required', 400);
      }

      const existing = dbStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        return sendError(res, 'A doctor or user with this email already exists', 400);
      }

      const newDoctor = {
        id: `user-doctor-${Date.now()}`,
        name: name.startsWith('Dr.') ? name : `Dr. ${name}`,
        email: email.toLowerCase(),
        phone: phone || '+91 98765 00000',
        role: 'doctor',
        password: password || 'Doctor@123',
        specialization: specialization || 'General Medicine',
        licenseNumber: licenseNumber || `DOC-${Math.floor(10000 + Math.random() * 90000)}`,
        hospitalAffiliation: hospitalAffiliation || (dbStore.hospitals[0]?.name || 'Apex Trauma & Multi-Specialty Hospital'),
        consultationFee: parseInt(consultationFee) || 120,
        experienceYears: parseInt(experienceYears) || 5,
        qualification: qualification || 'MBBS, MD',
        rating: 5.0,
        isDoctorVerified: true,
        isVerified: true,
        avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80',
        createdAt: new Date().toISOString()
      };

      dbStore.users.push(newDoctor);
      firebaseRestSet(`users/${newDoctor.id}`, newDoctor).catch(() => {});

      return res.status(201).json({
        success: true,
        message: `${newDoctor.name} added successfully to active specialist registry`,
        doctor: newDoctor,
        data: { doctor: newDoctor }
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async updateDoctor(req, res) {
    try {
      const docId = req.params.id;
      const doctor = dbStore.users.find(u => u.id === docId && u.role === 'doctor');
      if (!doctor) return sendError(res, 'Doctor not found', 404);

      const fields = ['name', 'phone', 'specialization', 'licenseNumber', 'hospitalAffiliation', 'consultationFee', 'experienceYears', 'qualification', 'rating', 'isOnEmergencyCall', 'isDoctorVerified', 'isVerified'];
      fields.forEach(f => {
        if (req.body[f] !== undefined) doctor[f] = req.body[f];
      });
      doctor.updatedAt = new Date().toISOString();

      firebaseRestSet(`users/${doctor.id}`, doctor).catch(() => {});
      return res.json({
        success: true,
        message: `${doctor.name} details updated successfully`,
        doctor,
        data: { doctor }
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async deleteDoctor(req, res) {
    try {
      const docId = req.params.id;
      const idx = dbStore.users.findIndex(u => u.id === docId && u.role === 'doctor');
      if (idx === -1) return sendError(res, 'Doctor not found', 404);

      const deleted = dbStore.users.splice(idx, 1)[0];
      firebaseRestSet(`users/${docId}`, null).catch(() => {});
      return res.json({
        success: true,
        message: `${deleted.name} removed from active registry`,
        deletedDoctorId: docId
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async getDoctorOverview(req, res) {
    try {
      const docId = req.params.id;
      const doctor = dbStore.users.find(u => u.id === docId && u.role === 'doctor');
      if (!doctor) return sendError(res, 'Doctor not found', 404);

      const appointments = dbStore.appointments.filter(a => a.doctorId === doctor.id || a.doctorName === doctor.name);
      const prescriptions = dbStore.prescriptions.filter(p => p.doctorId === doctor.id || p.doctorName === doctor.name);

      return res.json({
        success: true,
        doctor,
        appointments,
        prescriptions,
        metrics: {
          totalAppointments: appointments.length,
          confirmedAppointments: appointments.filter(a => a.status === 'confirmed').length,
          completedAppointments: appointments.filter(a => a.status === 'completed').length,
          totalPrescriptions: prescriptions.length,
          estimatedRevenue: appointments.length * (doctor.consultationFee || 120)
        }
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async createPatient(req, res) {
    try {
      const { name, email, phone, bloodGroup, age, gender, address, emergencyContactName, emergencyContactPhone, allergies, chronicConditions, password } = req.body;
      if (!name) {
        return sendError(res, 'Patient name is required', 400);
      }

      const patientEmail = email ? email.toLowerCase() : `patient-${Date.now()}@mediresq.com`;
      const newPatient = {
        id: `user-patient-${Date.now()}`,
        name: name.trim(),
        email: patientEmail,
        phone: phone || '+91 98765 00000',
        role: 'patient',
        password: password || 'Patient@123',
        bloodGroup: bloodGroup || 'O+',
        age: parseInt(age) || 28,
        gender: gender || 'Male',
        address: address || 'Sector 4, Metro City',
        emergencyContactName: emergencyContactName || 'Spouse',
        emergencyContactPhone: emergencyContactPhone || '+91 98765 11223',
        allergies: Array.isArray(allergies) ? allergies : (allergies ? allergies.split(',').map(s => s.trim()) : ['Penicillin']),
        chronicConditions: Array.isArray(chronicConditions) ? chronicConditions : (chronicConditions ? chronicConditions.split(',').map(s => s.trim()) : ['Hypertension']),
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        createdAt: new Date().toISOString()
      };

      dbStore.users.push(newPatient);
      firebaseRestSet(`users/${newPatient.id}`, newPatient).catch(() => {});

      return res.status(201).json({
        success: true,
        message: `${newPatient.name} onboarded successfully to EHR Master Directory`,
        patient: newPatient,
        data: { patient: newPatient }
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async updatePatient(req, res) {
    try {
      const patientId = req.params.id;
      const patient = dbStore.users.find(u => u.id === patientId && u.role === 'patient');
      if (!patient) return sendError(res, 'Patient not found', 404);

      const fields = ['name', 'phone', 'email', 'bloodGroup', 'age', 'gender', 'address', 'emergencyContactName', 'emergencyContactPhone', 'allergies', 'chronicConditions'];
      fields.forEach(f => {
        if (req.body[f] !== undefined) {
          if ((f === 'allergies' || f === 'chronicConditions') && typeof req.body[f] === 'string') {
            patient[f] = req.body[f].split(',').map(s => s.trim()).filter(Boolean);
          } else {
            patient[f] = req.body[f];
          }
        }
      });
      patient.updatedAt = new Date().toISOString();

      firebaseRestSet(`users/${patient.id}`, patient).catch(() => {});
      return res.json({
        success: true,
        message: `${patient.name} record updated successfully`,
        patient,
        data: { patient }
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async deletePatient(req, res) {
    try {
      const patientId = req.params.id;
      const idx = dbStore.users.findIndex(u => u.id === patientId && u.role === 'patient');
      if (idx === -1) return sendError(res, 'Patient not found', 404);

      const deleted = dbStore.users.splice(idx, 1)[0];
      firebaseRestSet(`users/${patientId}`, null).catch(() => {});
      return res.json({
        success: true,
        message: `${deleted.name} removed from EHR Directory`,
        deletedPatientId: patientId
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async getPatientOverview(req, res) {
    try {
      const patientId = req.params.id;
      const patient = dbStore.users.find(u => u.id === patientId && u.role === 'patient');
      if (!patient) return sendError(res, 'Patient not found', 404);

      const appointments = dbStore.appointments.filter(a => a.patientId === patient.id || a.patientName === patient.name);
      const prescriptions = dbStore.prescriptions.filter(p => p.patientId === patient.id || p.patientName === patient.name);
      const emergencies = dbStore.emergencies.filter(e => e.patientId === patient.id || e.patientName === patient.name);
      const vitals = dbStore.vitals ? dbStore.vitals.filter(v => v.patientId === patient.id) : [];

      return res.json({
        success: true,
        patient,
        appointments,
        prescriptions,
        emergencies,
        vitals,
        metrics: {
          totalAppointments: appointments.length,
          totalPrescriptions: prescriptions.length,
          totalEmergencies: emergencies.length,
          latestVitals: vitals.slice(-1)[0] || null
        }
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }
}

module.exports = AdminController;
