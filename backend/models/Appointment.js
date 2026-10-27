/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Model: Appointment Model (In-Person & Telehealth Video Consultations)
 * ============================================================================
 */

class Appointment {
  constructor({
    id,
    patientId,
    patientName,
    doctorId,
    doctorName,
    doctorSpecialization = 'Cardiology',
    date,
    time,
    timeSlot,
    type = 'Video Telehealth', // Video Telehealth, In-Person
    status = 'confirmed', // confirmed, completed, cancelled
    symptoms = '',
    reason = '',
    fee = 120,
    meetingLink = '',
    notes = '',
    createdAt = new Date().toISOString()
  }) {
    this.id = id || `apt-${Date.now()}`;
    this.patientId = patientId;
    this.patientName = patientName;
    this.doctorId = doctorId;
    this.doctorName = doctorName;
    this.doctorSpecialization = doctorSpecialization;
    this.date = date || new Date().toISOString().split('T')[0];
    this.time = time || timeSlot || '10:00 AM';
    this.timeSlot = timeSlot || time || '10:00 AM';
    this.type = type;
    this.status = status;
    this.symptoms = symptoms || reason || 'Clinical Consultation';
    this.reason = reason || symptoms || 'Clinical Consultation';
    this.fee = Number(fee) || 120;
    this.meetingLink = meetingLink || `https://mediresq.health/room/${this.id}`;
    this.notes = notes;
    this.createdAt = createdAt;
  }
}

module.exports = Appointment;
