/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Utils: Helper Functions & Telemetry Math
 * [SIH Presentation]: Haversine distance, ID generators, GPS formatting
 * ============================================================================
 */

/**
 * Calculate distance between two GPS coordinates using Haversine formula (in Km)
 */
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
}

/**
 * Estimate Ambulance Arrival Time (ETA in minutes) based on distance and city traffic speed
 */
function calculateEtaMinutes(distanceKm, averageSpeedKmh = 45) {
  const hours = distanceKm / averageSpeedKmh;
  const minutes = Math.ceil(hours * 60);
  return Math.max(2, minutes); // Minimum 2 minutes
}

/**
 * Format timestamp to friendly readable string
 */
function formatDateTime(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Generate unique tracking ID
 */
function generateId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
}

module.exports = {
  calculateDistanceKm,
  calculateEtaMinutes,
  formatDateTime,
  generateId
};
