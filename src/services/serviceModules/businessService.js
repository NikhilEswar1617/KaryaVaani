// src/services/serviceModules/businessService.js
// Small Business & Voice Khata Module: Sales Records, Udhar, Reminders

function formatWhatsAppReminder({ customerName, amount, dueDate, shopName = 'Kirana Store' }) {
  return `Namaste ${customerName || 'Customer'} ji, your friendly reminder from ${shopName}. Outstanding balance of ${amount} is pending. You can pay via UPI or visit the shop. Thank you!`;
}

module.exports = {
  formatWhatsAppReminder
};
