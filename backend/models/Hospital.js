/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Model: Hospital Model (Trauma Centers, ICU Beds, Ventilators & Blood Bank)
 * ============================================================================
 */

class Hospital {
  constructor({
    id,
    name,
    address,
    city = 'Metro City',
    phone,
    emergencyHelpline,
    traumaLevel = 'Level 1 Trauma Center',
    totalBeds = 100,
    availableBeds = 20,
    icuBedsTotal = 25,
    icuBedsAvailable = 6,
    totalICUBeds = 25,
    availableICUBeds = 6,
    totalOxygenBeds = 40,
    availableOxygenBeds = 15,
    ventilatorsAvailable = 4,
    bloodBankUnits = 85,
    rating = 4.8,
    lat = 28.6139,
    lng = 77.2090
  }) {
    this.id = id || `hosp-${Date.now()}`;
    this.name = name;
    this.address = address;
    this.city = city;
    this.phone = phone;
    this.emergencyHelpline = emergencyHelpline || phone;
    this.traumaLevel = traumaLevel;
    this.totalBeds = totalBeds;
    this.availableBeds = availableBeds;
    this.icuBedsTotal = icuBedsTotal || totalICUBeds;
    this.icuBedsAvailable = icuBedsAvailable || availableICUBeds;
    this.totalICUBeds = totalICUBeds || icuBedsTotal;
    this.availableICUBeds = availableICUBeds || icuBedsAvailable;
    this.totalOxygenBeds = totalOxygenBeds;
    this.availableOxygenBeds = availableOxygenBeds;
    this.ventilatorsAvailable = ventilatorsAvailable;
    this.bloodBankUnits = bloodBankUnits;
    this.rating = rating;
    this.lat = lat;
    this.lng = lng;
  }
}

module.exports = Hospital;
