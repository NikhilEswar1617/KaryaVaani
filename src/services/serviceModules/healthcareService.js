// src/services/serviceModules/healthcareService.js
// Healthcare Services Module: Hospital OPD Tokens, ABHA, Medicine Reminders
// STRICT RULE: No medical diagnosis provided.

function validateHealthcareRequest(data) {
  if (!data.title) throw new Error('Healthcare service title is required.');

  return {
    valid: true,
    disclaimer: 'Notice: KaryaVaani assists with administrative scheduling and public health information. It does not provide medical diagnoses or prescriptions.',
    appointmentWindow: 'Morning Slot (09:00 AM - 12:00 PM)',
    tokenNumber: Math.floor(Math.random() * 40) + 1
  };
}

module.exports = {
  validateHealthcareRequest
};
