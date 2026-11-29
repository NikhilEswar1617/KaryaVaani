// src/services/auditService.js
// Secure Audit Logging Service

const crypto = require('crypto');
const { getDatabase } = require('../db/database');

function logAudit({ userId, action, resourceType, resourceId, details, ipAddress }) {
  try {
    const db = getDatabase();
    const id = 'audit_' + crypto.randomUUID();
    const detailsStr = typeof details === 'object' ? JSON.stringify(details) : (details || null);

    db.run(
      'INSERT INTO audit_logs (id, user_id, action, resource_type, resource_id, details, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, userId || 'system', action, resourceType, resourceId || null, detailsStr, ipAddress || '127.0.0.1']
    );
  } catch (err) {
    console.error('Audit log failed:', err.message);
  }
}

module.exports = {
  logAudit
};
