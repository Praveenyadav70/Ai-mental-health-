/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Model: Prescription Model (Digital Rx & e-Pharmacy)
 * ============================================================================
 */

class Prescription {
  constructor({
    id,
    patientId,
    patientName,
    doctorId,
    doctorName,
    diagnosis,
    medicines = [],
    advice = '',
    validUntil = '',
    createdAt = new Date().toISOString()
  }) {
    this.id = id || `rx-${Date.now()}`;
    this.patientId = patientId;
    this.patientName = patientName;
    this.doctorId = doctorId;
    this.doctorName = doctorName;
    this.diagnosis = diagnosis;
    this.medicines = medicines;
    this.advice = advice;
    this.validUntil = validUntil || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    this.createdAt = createdAt;
  }
}

module.exports = Prescription;
