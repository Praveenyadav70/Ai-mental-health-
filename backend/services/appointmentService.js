/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Service: Appointment & Telehealth Service
 * ============================================================================
 */

const { dbStore } = require('../data/seedData');
const Appointment = require('../models/Appointment');
const { firebaseRestSet } = require('../config/db');

class AppointmentService {
  static getAllAppointments() {
    return dbStore.appointments;
  }

  static getAppointmentById(id) {
    return dbStore.appointments.find(a => a.id === id);
  }

  static getAppointmentsByPatient(patientId) {
    return dbStore.appointments.filter(a => a.patientId === patientId);
  }

  static getAppointmentsByDoctor(doctorId) {
    return dbStore.appointments.filter(a => a.doctorId === doctorId);
  }

  static createAppointment(data) {
    const doctor = dbStore.users.find(u => u.id === data.doctorId || u.name === data.doctorName) || dbStore.users.find(u => u.role === 'doctor');
    const newApt = new Appointment({
      ...data,
      doctorId: doctor ? doctor.id : data.doctorId,
      doctorName: doctor ? doctor.name : data.doctorName,
      doctorSpecialization: doctor ? doctor.specialization : 'General Medicine'
    });

    dbStore.appointments.unshift(newApt);
    firebaseRestSet(`appointments/${newApt.id}`, newApt).catch(() => {});
    return newApt;
  }

  static updateAppointmentStatus(id, status) {
    const apt = dbStore.appointments.find(a => a.id === id);
    if (!apt) return null;
    apt.status = status;
    firebaseRestSet(`appointments/${id}`, apt).catch(() => {});
    return apt;
  }
}

module.exports = AppointmentService;
