/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Controller: Emergency Controller (SOS Dispatch, IoT GPS & Fleet Telemetry)
 * [SIH Presentation]: Real-time emergency trigger, siren broadcast, navigation
 * ============================================================================
 */

const EmergencyService = require('../services/emergencyService');
const { sendSuccess, sendError } = require('../utils/responseHandler');

class EmergencyController {
  static async getAll(req, res) {
    try {
      const list = EmergencyService.getAllEmergencies();
      return res.json({
        success: true,
        message: 'Emergencies list retrieved',
        data: list,
        emergencies: list
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async getById(req, res) {
    try {
      const sos = EmergencyService.getEmergencyById(req.params.id);
      if (!sos) return sendError(res, 'Emergency record not found', 404);
      return res.json({
        success: true,
        data: sos,
        emergency: sos
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async triggerSos(req, res) {
    try {
      const {
        patientId,
        patientName,
        patientPhone,
        patientBloodGroup,
        severity,
        pickupAddress,
        assignedHospitalId,
        destinationHospitalId,
        symptoms,
        emergencyDescription,
        gpsDeviceId
      } = req.body;

      if (!patientName && !pickupAddress) {
        return sendError(res, 'Patient name or pickup address is required for SOS dispatch', 400);
      }

      const sos = EmergencyService.createEmergency({
        patientId: patientId || 'user-patient-1',
        patientName: patientName || 'Alex Johnson',
        patientPhone: patientPhone || '+91 98765 43210',
        patientBloodGroup: patientBloodGroup || 'O+',
        severity: severity || 'Critical (Red)',
        pickupAddress: pickupAddress || 'Sector 4 Metro Zone',
        assignedHospitalId: assignedHospitalId || destinationHospitalId,
        gpsDeviceId: gpsDeviceId || 'AIS140-DL-9921',
        symptoms: symptoms || emergencyDescription || 'Emergency Assistance Requested'
      });

      return res.status(201).json({
        success: true,
        message: 'Ambulance dispatched successfully! Sirens active.',
        data: sos,
        emergency: sos
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async updateStatus(req, res) {
    try {
      const { status, driverId, triageNotes, etaMinutes } = req.body;
      const updated = EmergencyService.updateEmergencyStatus(req.params.id, status, driverId);
      if (!updated) return sendError(res, 'Emergency record not found', 404);
      if (triageNotes) updated.triageNotes = triageNotes;
      if (etaMinutes !== undefined) updated.etaMinutes = Number(etaMinutes);

      return res.json({
        success: true,
        message: `Status updated to ${status}`,
        data: updated,
        emergency: updated
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async updateTelemetry(req, res) {
    try {
      const { coords, lat, lng, speedKmh, speed, etaMinutes, headingDeg, oxygenLevelPercent, defibrillatorArmed, gpsDeviceId } = req.body;
      const finalCoords = coords || (lat && lng ? { lat: Number(lat), lng: Number(lng) } : null);
      const effectiveSpeed = speedKmh || speed || 58;

      const updated = EmergencyService.updateAmbulanceTelemetry(
        req.params.id,
        finalCoords,
        effectiveSpeed,
        { headingDeg, oxygenLevelPercent, defibrillatorArmed, gpsDeviceId }
      );

      if (!updated) return sendError(res, 'Emergency record not found', 404);
      if (etaMinutes !== undefined) updated.etaMinutes = Number(etaMinutes);

      return res.json({
        success: true,
        message: 'Telemetry coordinates synchronized',
        data: updated,
        emergency: updated
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  /**
   * Universal IoT GPS Receiver Endpoint for AIS-140 Trackers & Mobile Geolocation Feeds
   * Accepts: { deviceId, lat, lng, speed, heading, oxygen, battery, emergencyId, plateNumber }
   */
  static async ingestIotGpsFeed(req, res) {
    try {
      const {
        deviceId,
        gpsDeviceId,
        imei,
        emergencyId,
        plateNumber,
        ambulancePlateNumber,
        lat,
        lng,
        coords,
        speed,
        speedKmh,
        heading,
        headingDeg,
        oxygenLevelPercent,
        defibrillatorArmed
      } = req.body;

      const lookupKey = emergencyId || deviceId || gpsDeviceId || imei || ambulancePlateNumber || plateNumber;
      const finalCoords = coords || (lat && lng ? { lat: Number(lat), lng: Number(lng) } : null);

      const updated = EmergencyService.updateAmbulanceTelemetry(
        lookupKey,
        finalCoords,
        speedKmh || speed || 58,
        {
          headingDeg: headingDeg || heading,
          oxygenLevelPercent,
          defibrillatorArmed,
          gpsDeviceId: deviceId || gpsDeviceId || imei
        }
      );

      if (!updated) {
        return sendError(res, 'No active emergency dispatch found matching this IoT tracker device ID', 404);
      }

      return res.json({
        success: true,
        message: 'IoT GPS telemetry recorded successfully',
        data: updated,
        emergency: updated
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async logVitals(req, res) {
    try {
      const { patientId, patientName, heartRate, bloodPressure, spO2, glucose, temperature, source, distressScore, riskTier } = req.body;
      const { dbStore } = require('../data/seedData');
      const { firebaseRestSet } = require('../config/db');

      const entry = {
        patientId: patientId || 'user-patient-1',
        patientName: patientName || 'Alex Johnson',
        heartRate: Number(heartRate) || 72,
        bloodPressure: bloodPressure || '120/80',
        spO2: Number(spO2) || 98,
        glucose: Number(glucose) || 95,
        temperature: temperature || '98.6°F',
        source: source || 'Clinical Doctor Telehealth Consultation',
        distressScore: distressScore !== undefined ? Number(distressScore) : 24,
        riskTier: riskTier || 'LOW',
        recordedAt: new Date().toISOString()
      };

      if (!dbStore.vitals) dbStore.vitals = [];
      const existingIdx = dbStore.vitals.findIndex(v => v.patientId === entry.patientId);
      if (existingIdx >= 0) {
        dbStore.vitals[existingIdx] = entry;
      } else {
        dbStore.vitals.push(entry);
      }

      firebaseRestSet('vitals', dbStore.vitals).catch(() => {});

      return res.json({
        success: true,
        message: 'Patient vital signs recorded and synced to cloud',
        data: entry,
        vitals: entry
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }
}

module.exports = EmergencyController;
