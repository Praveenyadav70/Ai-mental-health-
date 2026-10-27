/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Model: Lab Report Model (Diagnostics & Pathology)
 * ============================================================================
 */

class LabReport {
  constructor({
    id,
    patientId,
    patientName,
    testName,
    labProvider,
    status = 'Completed', // Completed, Pending, In-Analysis
    criticalAlert = false,
    fileUrl = '',
    summary = '',
    parameters = [],
    date = new Date().toISOString().split('T')[0],
    createdAt = new Date().toISOString()
  }) {
    this.id = id || `lab-${Date.now()}`;
    this.patientId = patientId;
    this.patientName = patientName;
    this.testName = testName;
    this.labProvider = labProvider || 'Apex Clinical Pathology Labs';
    this.status = status;
    this.criticalAlert = criticalAlert;
    this.fileUrl = fileUrl;
    this.summary = summary;
    this.parameters = parameters;
    this.date = date;
    this.createdAt = createdAt;
  }
}

module.exports = LabReport;
