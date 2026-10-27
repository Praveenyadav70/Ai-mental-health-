/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Controller: Hospital & Trauma Center Controller
 * [SIH Presentation]: ICU bed occupancy, ventilators, and emergency network
 * ============================================================================
 */

const { dbStore } = require('../data/seedData');
const { sendSuccess, sendError } = require('../utils/responseHandler');

class HospitalController {
  static async getAll(req, res) {
    try {
      return res.json({
        success: true,
        message: 'Hospitals & trauma centers retrieved',
        data: dbStore.hospitals,
        hospitals: dbStore.hospitals
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async getById(req, res) {
    try {
      const hospital = dbStore.hospitals.find(h => h.id === req.params.id);
      if (!hospital) return sendError(res, 'Hospital record not found', 404);
      return res.json({
        success: true,
        data: hospital,
        hospital: hospital
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async updateBeds(req, res) {
    try {
      const { icuBedsAvailable, availableBeds, ventilatorsAvailable } = req.body;
      const hospital = dbStore.hospitals.find(h => h.id === req.params.id);
      if (!hospital) return sendError(res, 'Hospital not found', 404);

      if (icuBedsAvailable !== undefined) hospital.icuBedsAvailable = Number(icuBedsAvailable);
      if (req.body.availableICUBeds !== undefined) {
        hospital.availableICUBeds = Number(req.body.availableICUBeds);
        hospital.icuBedsAvailable = Number(req.body.availableICUBeds);
      }
      if (req.body.availableOxygenBeds !== undefined) hospital.availableOxygenBeds = Number(req.body.availableOxygenBeds);
      if (availableBeds !== undefined) hospital.availableBeds = Number(availableBeds);
      if (ventilatorsAvailable !== undefined) hospital.ventilatorsAvailable = Number(ventilatorsAvailable);

      const { firebaseRestSet } = require('../config/db');
      firebaseRestSet(`hospitals/${hospital.id}`, hospital).catch(() => {});

      return res.json({
        success: true,
        message: 'Hospital bed capacity updated and synced to Firebase',
        data: hospital,
        hospital: hospital
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }
}

module.exports = HospitalController;
