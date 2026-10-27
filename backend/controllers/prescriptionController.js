/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Controller: Prescription Controller (Digital Rx & Medication Scheduler)
 * ============================================================================
 */

const { dbStore } = require('../data/seedData');
const Prescription = require('../models/Prescription');
const { sendSuccess, sendError } = require('../utils/responseHandler');
const { firebaseRestSet } = require('../config/db');

class PrescriptionController {
  static async getAll(req, res) {
    try {
      return res.json({
        success: true,
        data: dbStore.prescriptions,
        prescriptions: dbStore.prescriptions
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async getById(req, res) {
    try {
      const rx = dbStore.prescriptions.find(p => p.id === req.params.id);
      if (!rx) return sendError(res, 'Prescription not found', 404);
      return res.json({
        success: true,
        data: rx,
        prescription: rx
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async create(req, res) {
    try {
      const {
        patientId,
        patientName,
        doctorId,
        doctorName,
        doctorSpecialization,
        hospitalName,
        diagnosis,
        medicines,
        advice,
        dietaryAdvice,
        followUpDate
      } = req.body;

      const newRx = new Prescription({
        patientId: patientId || 'user-patient-1',
        patientName: patientName || 'Alex Johnson',
        doctorId: doctorId || 'user-doctor-1',
        doctorName: doctorName || 'Dr. Evelyn Vance, MD',
        diagnosis: diagnosis || 'General Clinical Review',
        medicines: typeof medicines === 'string' ? [{ name: medicines, dosage: 'As advised', duration: '5 days' }] : (medicines || []),
        advice: dietaryAdvice || advice || 'Follow healthy diet and rest.',
        validUntil: followUpDate || ''
      });

      newRx.digitalSignatureHash = `SIG-${Math.random().toString(36).substring(2, 9).toUpperCase()}-${Date.now().toString().slice(-4)}`;
      newRx.date = new Date().toISOString().split('T')[0];
      if (doctorSpecialization) newRx.doctorSpecialization = doctorSpecialization;
      if (hospitalName) newRx.hospitalName = hospitalName;

      dbStore.prescriptions.unshift(newRx);
      firebaseRestSet(`prescriptions/${newRx.id}`, newRx).catch(() => {});
      return res.status(201).json({
        success: true,
        message: 'e-Prescription created & signed',
        data: newRx,
        prescription: newRx
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }
}

module.exports = PrescriptionController;
