/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Controller: Lab Diagnostics & Pathology Controller
 * ============================================================================
 */

const { dbStore } = require('../data/seedData');
const LabReport = require('../models/LabReport');
const { sendSuccess, sendError } = require('../utils/responseHandler');
const { firebaseRestSet } = require('../config/db');

class LabController {
  static async getAll(req, res) {
    try {
      return res.json({
        success: true,
        data: dbStore.labReports,
        labReports: dbStore.labReports
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async getById(req, res) {
    try {
      const report = dbStore.labReports.find(r => r.id === req.params.id);
      if (!report) return sendError(res, 'Lab report not found', 404);
      return res.json({
        success: true,
        data: report,
        labReport: report
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }

  static async create(req, res) {
    try {
      const newReport = new LabReport(req.body);
      dbStore.labReports.unshift(newReport);
      firebaseRestSet(`labReports/${newReport.id}`, newReport).catch(() => {});
      return res.status(201).json({
        success: true,
        message: 'Lab report uploaded successfully',
        data: newReport,
        labReport: newReport
      });
    } catch (err) {
      return sendError(res, err.message, 500);
    }
  }
}

module.exports = LabController;
