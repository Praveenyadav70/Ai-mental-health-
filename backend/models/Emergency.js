/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Model: Emergency Dispatch Model (SOS, GPS Radar & Fleet Telemetry)
 * [SIH Presentation]: Real-time SOS dispatch lifecycle management & IoT GPS
 * ============================================================================
 */

class Emergency {
  constructor({
    id,
    patientId,
    patientName,
    patientPhone,
    patientBloodGroup = 'O+',
    severity = 'Critical (Red)',
    pickupAddress,
    pickupCoords = { lat: 28.6139, lng: 77.2090 },
    assignedHospitalId = '',
    assignedHospitalName = 'Apex Multi-Speciality Trauma Center',
    assignedDriverId = null,
    assignedDriverName = null,
    ambulancePlateNumber = 'DL-01-EM-9921',
    gpsDeviceId = 'AIS140-DL-9921', // IoT AIS-140 GPS Hardware / Mobile Tracker ID
    status = 'pending', // pending, accepted, en_route, arrived, completed, cancelled
    symptoms = '',
    etaMinutes = 5,
    distanceKm = 2.4,
    ambulanceCoords = { lat: 28.6200, lng: 77.2150 },
    speedKmh = 58,
    headingDeg = 142,
    oxygenLevelPercent = 98,
    defibrillatorArmed = true,
    telemetryUpdated = new Date().toISOString(),
    createdAt = new Date().toISOString(),
    acceptedAt = null,
    completedAt = null
  }) {
    this.id = id || `sos-${Date.now()}`;
    this.patientId = patientId;
    this.patientName = patientName;
    this.patientPhone = patientPhone;
    this.patientBloodGroup = patientBloodGroup;
    this.severity = severity;
    this.pickupAddress = pickupAddress;
    this.pickupCoords = pickupCoords;
    this.assignedHospitalId = assignedHospitalId;
    this.assignedHospitalName = assignedHospitalName;
    this.assignedDriverId = assignedDriverId;
    this.assignedDriverName = assignedDriverName;
    this.ambulancePlateNumber = ambulancePlateNumber;
    this.gpsDeviceId = gpsDeviceId;
    this.status = status;
    this.symptoms = symptoms;
    this.etaMinutes = etaMinutes;
    this.distanceKm = distanceKm;
    this.ambulanceCoords = ambulanceCoords;
    this.speedKmh = speedKmh;
    this.headingDeg = headingDeg;
    this.oxygenLevelPercent = oxygenLevelPercent;
    this.defibrillatorArmed = defibrillatorArmed;
    this.telemetryUpdated = telemetryUpdated;
    this.createdAt = createdAt;
    this.acceptedAt = acceptedAt;
    this.completedAt = completedAt;
  }
}

module.exports = Emergency;
