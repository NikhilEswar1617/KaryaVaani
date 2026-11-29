// src/services/serviceModules/civicService.js
// Civic Services Module: Streetlights, Garbage, Potholes, Drainage, Water Supply

function validateCivicRequest(data) {
  if (!data.location || data.location.trim().length < 3) {
    throw new Error('Reported location is mandatory for civic municipal complaints.');
  }
  if (!data.description || data.description.trim().length < 5) {
    throw new Error('Problem description is mandatory.');
  }

  const deptMap = {
    'Streetlight Repair Complaint': 'Ward Electrical Division',
    'Garbage Clearance Complaint': 'Solid Waste Management (SWM)',
    'Road & Pothole Repair Complaint': 'Road Infrastructure & Maintenance',
    'Water Pipeline Supply Issue': 'Water Supply & Sewerage Board'
  };

  const assignedDepartment = deptMap[data.serviceType] || 'Ward Municipal Administration';
  const slaHours = data.serviceType.includes('Water') ? 24 : 48;

  return {
    valid: true,
    assignedDepartment,
    slaHours,
    resolutionEstimate: `Within ${slaHours} hours`
  };
}

module.exports = {
  validateCivicRequest
};
