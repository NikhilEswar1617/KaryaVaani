// src/services/serviceModules/educationService.js
// Education Module: Scholarships, College Forms, Document Checklists

function getScholarshipChecklist(schemeName) {
  return [
    'Recent Passport Size Photograph',
    'Previous Year Academic Marksheet (Min 60%)',
    'Valid Annual Income Certificate (Below ₹2.5 Lakhs)',
    'Caste / Category Certificate (if applicable)',
    'Aadhaar Card Linked to Bank Account',
    'College / School Bonafide Certificate'
  ];
}

module.exports = {
  getScholarshipChecklist
};
