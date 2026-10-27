/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Controller: Appointment Controller (In-Person & Telehealth Video Calls)
 * ============================================================================
 */

const AppointmentService = require('../services/appointmentService');
const UserService = require('../services/userService');
const { sendSuccess, sendError } = require('../utils/responseHandler');

class AppointmentController {
  static async getAll(req, res) {
    try {
      const list = AppointmentService.getAllAppointments();
      return res.json({
        success: true,
        message: 'Appointments retrieved',
        data: list,
        appointments: list
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async getDoctors(req, res) {
    try {
      const doctors = UserService.getDoctors();
      return res.json({
        success: true,
        data: doctors,
        doctors: doctors
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async getById(req, res) {
    try {
      const apt = AppointmentService.getAppointmentById(req.params.id);
      if (!apt) return sendError(res, 'Appointment not found', 404);
      return res.json({
        success: true,
        data: apt,
        appointment: apt
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async create(req, res) {
    try {
      const apt = AppointmentService.createAppointment(req.body);
      return res.status(201).json({
        success: true,
        message: 'Appointment confirmed successfully',
        data: apt,
        appointment: apt
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async updateStatus(req, res) {
    try {
      const { status } = req.body;
      const apt = AppointmentService.updateAppointmentStatus(req.params.id, status);
      if (!apt) return sendError(res, 'Appointment not found', 404);
      return res.json({
        success: true,
        message: `Appointment ${status}`,
        data: apt,
        appointment: apt
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }
}

module.exports = AppointmentController;
