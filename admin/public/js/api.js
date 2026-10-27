// API Client Layer communicating with Express.js Backend & Firebase
const API_BASE = '/api';

window.api = {
  // Public Config & Health
  async getConfig() {
    try {
      const res = await fetch(`${API_BASE}/config`);
      return await res.json();
    } catch (e) {
      return null;
    }
  },

  async getHealth() {
    try {
      const res = await fetch(`${API_BASE}/health`);
      return await res.json();
    } catch (e) {
      return { status: 'offline' };
    }
  },

  // Auth Endpoints
  async adminLogin(adminId, password) {
    const res = await fetch(`${API_BASE}/auth/admin-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminId, password })
    });
    return await res.json();
  },

  async login(email, password, role) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role })
    });
    return await res.json();
  },

  async register(userData) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return await res.json();
  },

  async googleLogin(googleData) {
    const res = await fetch(`${API_BASE}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(googleData)
    });
    return await res.json();
  },

  async updateProfile(userId, updateData) {
    const res = await fetch(`${API_BASE}/auth/profile/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData)
    });
    return await res.json();
  },

  // Emergencies, SOS & IoT Live GPS Telemetry
  async getEmergencies(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/emergencies?${query}`);
    return await res.json();
  },

  async createEmergency(data) {
    const res = await fetch(`${API_BASE}/emergencies/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await res.json();
  },

  async updateEmergencyStatus(id, status, triageNotes, etaMinutes) {
    const res = await fetch(`${API_BASE}/emergencies/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, triageNotes, etaMinutes })
    });
    return await res.json();
  },

  async updateDriverLocation(id, lat, lng, etaMinutes) {
    const res = await fetch(`${API_BASE}/emergencies/${id}/location`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lat, lng, etaMinutes })
    });
    return await res.json();
  },

  // 📡 Live IoT Device / Mobile GPS Telemetry Stream
  async sendIotGpsFeed(payload) {
    const res = await fetch(`${API_BASE}/emergencies/iot-feed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return await res.json();
  },

  // 💓 Log Health Vitals
  async logVitals(vitalsData) {
    const res = await fetch(`${API_BASE}/emergencies/vitals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vitalsData)
    });
    return await res.json();
  },

  // Appointments
  async getAppointments(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/appointments?${query}`);
    return await res.json();
  },

  async bookAppointment(data) {
    const res = await fetch(`${API_BASE}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await res.json();
  },

  async updateAppointmentStatus(id, status) {
    const res = await fetch(`${API_BASE}/appointments/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    return await res.json();
  },

  async getDoctors() {
    const res = await fetch(`${API_BASE}/appointments/doctors`);
    return await res.json();
  },

  // Prescriptions
  async getPrescriptions(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/prescriptions?${query}`);
    return await res.json();
  },

  async createPrescription(data) {
    const res = await fetch(`${API_BASE}/prescriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await res.json();
  },

  // Lab Reports
  async getLabReports(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/lab-reports?${query}`);
    return await res.json();
  },

  async createLabReport(data) {
    const res = await fetch(`${API_BASE}/lab-reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await res.json();
  },

  // Hospitals & Beds
  async getHospitals() {
    const res = await fetch(`${API_BASE}/hospitals`);
    return await res.json();
  },

  async updateHospitalBeds(id, bedsData) {
    const res = await fetch(`${API_BASE}/hospitals/${id}/beds`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bedsData)
    });
    return await res.json();
  },

  // Admin & System
  async getAdminMetrics() {
    const res = await fetch(`${API_BASE}/admin/metrics`);
    return await res.json();
  },

  async getSettings() {
    const res = await fetch(`${API_BASE}/admin/settings`);
    return await res.json();
  },

  async updateSettings(settings) {
    const res = await fetch(`${API_BASE}/admin/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });
    return await res.json();
  },

  async verifyUser(id, isVerified) {
    const res = await fetch(`${API_BASE}/admin/users/${id}/verify`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isVerified })
    });
    return await res.json();
  },

  async addDoctor(doctorData) {
    const res = await fetch(`${API_BASE}/admin/doctors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(doctorData)
    });
    return await res.json();
  },

  async updateDoctor(id, doctorData) {
    const res = await fetch(`${API_BASE}/admin/doctors/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(doctorData)
    });
    return await res.json();
  },

  async deleteDoctor(id) {
    const res = await fetch(`${API_BASE}/admin/doctors/${id}`, {
      method: 'DELETE'
    });
    return await res.json();
  },

  async getDoctorOverview(id) {
    const res = await fetch(`${API_BASE}/admin/doctors/${id}/overview`);
    return await res.json();
  },

  // Patients (EHR Master Directory)
  async addPatient(patientData) {
    const res = await fetch(`${API_BASE}/admin/patients`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patientData)
    });
    return await res.json();
  },

  async updatePatient(id, patientData) {
    const res = await fetch(`${API_BASE}/admin/patients/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patientData)
    });
    return await res.json();
  },

  async deletePatient(id) {
    const res = await fetch(`${API_BASE}/admin/patients/${id}`, {
      method: 'DELETE'
    });
    return await res.json();
  },

  async getPatientOverview(id) {
    const res = await fetch(`${API_BASE}/admin/patients/${id}/overview`);
    return await res.json();
  },

  // Full Database Sync
  async syncAll() {
    const res = await fetch(`${API_BASE}/sync/all`);
    return await res.json();
  },

  async pushToFirebase() {
    const res = await fetch(`${API_BASE}/sync/push-to-firebase`, {
      method: 'POST'
    });
    return await res.json();
  }
};
