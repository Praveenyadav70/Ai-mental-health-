/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Model: User Model (RBAC: Patient, Doctor, Driver, Admin)
 * [SIH Presentation]: Schema definition & in-memory/Firebase data access
 * ============================================================================
 */

class User {
  constructor({
    id,
    name,
    email,
    password,
    role = 'patient',
    phone = '',
    avatar = '',
    bloodGroup = 'O+',
    age = 30,
    gender = 'Other',
    height = 170,
    weight = 65,
    emergencyContactName = '',
    emergencyContactPhone = '',
    allergies = [],
    chronicConditions = [],
    specialization = '',
    qualification = '',
    licenseNumber = '',
    hospitalAffiliation = '',
    opdRoom = '',
    consultationFee = 500,
    experienceYears = 0,
    dutyShift = 'Morning OPD (09:00 - 17:00)',
    liveStatus = 'present',
    isOnDutyInCenter = true,
    ambulancePlateNumber = '',
    isDriverAvailable = false,
    rating = 4.8,
    createdAt = new Date().toISOString()
  }) {
    this.id = id || `user-${Date.now()}`;
    this.name = name;
    this.email = email;
    this.password = password;
    this.role = role;
    this.phone = phone;
    this.avatar = avatar || (role === 'doctor' 
      ? 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80' 
      : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120');
    this.bloodGroup = bloodGroup;
    this.age = age;
    this.gender = gender;
    this.height = height;
    this.weight = weight;
    this.emergencyContactName = emergencyContactName;
    this.emergencyContactPhone = emergencyContactPhone;
    this.allergies = allergies;
    this.chronicConditions = chronicConditions;
    this.specialization = specialization;
    this.qualification = qualification;
    this.licenseNumber = licenseNumber;
    this.hospitalAffiliation = hospitalAffiliation;
    this.opdRoom = opdRoom;
    this.consultationFee = consultationFee;
    this.experienceYears = experienceYears;
    this.dutyShift = dutyShift;
    this.liveStatus = liveStatus;
    this.isOnDutyInCenter = isOnDutyInCenter;
    this.ambulancePlateNumber = ambulancePlateNumber;
    this.isDriverAvailable = isDriverAvailable;
    this.rating = rating;
    this.createdAt = createdAt;
  }

  toJSON() {
    const { password, ...safeUser } = this;
    return safeUser;
  }
}

module.exports = User;
