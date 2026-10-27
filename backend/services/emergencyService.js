/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Service: Emergency Service (SOS Dispatch, GPS Radar & Fleet Telemetry)
 * [SIH Presentation]: Real-time SOS dispatch algorithms, IoT GPS & dynamic routing
 * ============================================================================
 */

const { dbStore } = require('../data/seedData');
const Emergency = require('../models/Emergency');
const { calculateDistanceKm, calculateEtaMinutes } = require('../utils/helper');
const { firebaseRestSet } = require('../config/db');

class EmergencyService {
  static getAllEmergencies() {
    return dbStore.emergencies;
  }

  static getEmergencyById(id) {
    return dbStore.emergencies.find(e => e.id === id);
  }

  static getEmergencyByDeviceId(deviceId) {
    if (!deviceId) return null;
    const clean = String(deviceId).trim().toLowerCase();
    return dbStore.emergencies.find(e => 
      (e.gpsDeviceId && e.gpsDeviceId.toLowerCase() === clean) ||
      (e.ambulancePlateNumber && e.ambulancePlateNumber.toLowerCase().replace(/[^a-z0-9]/g, '') === clean.replace(/[^a-z0-9]/g, '')) ||
      (e.id && e.id.toLowerCase() === clean)
    );
  }

  static createEmergency(data) {
    // Find closest available driver
    const driver = dbStore.users.find(u => u.role === 'driver' && u.isDriverAvailable) ||
                   dbStore.users.find(u => u.role === 'driver');
    
    // Default hospital if none passed
    const hospital = dbStore.hospitals.find(h => h.id === data.assignedHospitalId) || dbStore.hospitals[0];

    const newSos = new Emergency({
      ...data,
      assignedHospitalId: hospital.id,
      assignedHospitalName: hospital.name,
      assignedDriverId: driver ? driver.id : null,
      assignedDriverName: driver ? driver.name : 'Emergency Quick Response Squad',
      ambulancePlateNumber: driver ? driver.ambulancePlateNumber : 'DL-01-EM-9921',
      gpsDeviceId: driver ? (driver.gpsDeviceId || 'AIS140-DL-9921') : 'AIS140-DL-9921',
      status: 'pending',
      etaMinutes: 4,
      distanceKm: 2.1
    });

    dbStore.emergencies.unshift(newSos);
    firebaseRestSet(`emergencies/${newSos.id}`, newSos).catch(() => {});
    return newSos;
  }

  static updateEmergencyStatus(id, status, driverId = null) {
    const sos = dbStore.emergencies.find(e => e.id === id);
    if (!sos) return null;

    sos.status = status;
    if (status === 'accepted' || status === 'en_route_to_patient') {
      sos.acceptedAt = new Date().toISOString();
      if (driverId) {
        const driver = dbStore.users.find(u => u.id === driverId);
        if (driver) {
          sos.assignedDriverId = driver.id;
          sos.assignedDriverName = driver.name;
          sos.ambulancePlateNumber = driver.ambulancePlateNumber;
          if (driver.gpsDeviceId) sos.gpsDeviceId = driver.gpsDeviceId;
        }
      }
    } else if (status === 'completed') {
      sos.completedAt = new Date().toISOString();
    }

    firebaseRestSet(`emergencies/${id}`, sos).catch(() => {});
    return sos;
  }

  static updateAmbulanceTelemetry(idOrDeviceId, coords, speedKmh = 58, telemetryMeta = {}) {
    let sos = this.getEmergencyById(idOrDeviceId) || this.getEmergencyByDeviceId(idOrDeviceId);
    
    // Fallback to active non-completed emergency if generic update
    if (!sos) {
      sos = dbStore.emergencies.find(e => e.status !== 'completed' && e.status !== 'cancelled') || dbStore.emergencies[0];
    }

    if (!sos) return null;

    if (coords && coords.lat && coords.lng) {
      sos.ambulanceCoords = {
        lat: Number(coords.lat),
        lng: Number(coords.lng)
      };

      if (sos.pickupCoords) {
        sos.distanceKm = calculateDistanceKm(sos.ambulanceCoords.lat, sos.ambulanceCoords.lng, sos.pickupCoords.lat, sos.pickupCoords.lng);
        sos.etaMinutes = calculateEtaMinutes(sos.distanceKm, speedKmh);
      }
    }

    if (speedKmh !== undefined) sos.speedKmh = Number(speedKmh);
    if (telemetryMeta.headingDeg !== undefined) sos.headingDeg = Number(telemetryMeta.headingDeg);
    if (telemetryMeta.oxygenLevelPercent !== undefined) sos.oxygenLevelPercent = Number(telemetryMeta.oxygenLevelPercent);
    if (telemetryMeta.defibrillatorArmed !== undefined) sos.defibrillatorArmed = Boolean(telemetryMeta.defibrillatorArmed);
    if (telemetryMeta.gpsDeviceId) sos.gpsDeviceId = telemetryMeta.gpsDeviceId;

    sos.telemetryUpdated = new Date().toISOString();

    firebaseRestSet(`emergencies/${sos.id}`, sos).catch(() => {});
    return sos;
  }
}

module.exports = EmergencyService;
