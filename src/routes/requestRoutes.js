// src/routes/requestRoutes.js
// Service Requests, Explicit Confirmation, and Live Tracking Endpoints

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { getDatabase } = require('../db/database');
const { authenticate } = require('../middleware/authMiddleware');
const { logAudit } = require('../services/auditService');
const { validateCivicRequest } = require('../services/serviceModules/civicService');

function generateTrackingNumber(category = 'BLR') {
  const prefix = category.toUpperCase().slice(0, 3);
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const year = new Date().getFullYear();
  return `#${prefix}-${randomDigits}-${year}`;
}

// GET /api/requests - List requests for current user
router.get('/', authenticate, async (req, res, next) => {
  try {
    const { status, category } = req.query;
    const db = getDatabase();

    let sql = 'SELECT * FROM service_requests WHERE user_id = ?';
    const params = [req.user.id];

    if (status && status !== 'all') {
      sql += ' AND status = ?';
      params.push(status);
    }
    if (category && category !== 'all') {
      sql += ' AND category_id = ?';
      params.push(category);
    }

    sql += ' ORDER BY created_at DESC';
    const requests = db.all(sql, params);

    res.json({ success: true, count: requests.length, requests });
  } catch (err) {
    next(err);
  }
});

// GET /api/requests/:id - Get request details & timeline history
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const db = getDatabase();
    const request = db.get(
      'SELECT * FROM service_requests WHERE (id = ? OR tracking_number = ?) AND user_id = ?',
      [req.params.id, req.params.id, req.user.id]
    );

    if (!request) {
      return res.status(404).json({ success: false, error: 'Service request not found.' });
    }

    const details = db.all('SELECT field_key, field_label, field_value FROM request_details WHERE request_id = ?', [request.id]);
    const history = db.all('SELECT stage_number, stage_name, status_note, assigned_to, completed, updated_at FROM status_history WHERE request_id = ? ORDER BY stage_number ASC', [request.id]);
    const confirmation = db.get('SELECT consent_given, confirmation_method, confirmed_at FROM confirmations WHERE request_id = ?', [request.id]);

    res.json({
      success: true,
      request,
      details,
      history,
      confirmation
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/requests - Create a new request draft from preview
router.post('/', authenticate, async (req, res, next) => {
  try {
    const {
      conversation_id,
      category_id = 'civic',
      service_type,
      title,
      description,
      location,
      priority = 'medium',
      fields = []
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({ success: false, error: 'Request title and description are required.' });
    }

    const db = getDatabase();
    const requestId = 'req_' + crypto.randomUUID();
    const trackingNumber = generateTrackingNumber(category_id);

    db.run(
      'INSERT INTO service_requests (id, tracking_number, user_id, conversation_id, category_id, service_type, title, description, location, priority, status, is_demo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        requestId,
        trackingNumber,
        req.user.id,
        conversation_id || null,
        category_id,
        service_type || title,
        title,
        description,
        location || 'Bangalore',
        priority,
        'draft',
        1
      ]
    );

    // Save fields
    for (const f of fields) {
      db.run(
        'INSERT INTO request_details (id, request_id, field_key, field_label, field_value) VALUES (?, ?, ?, ?, ?)',
        ['det_' + crypto.randomUUID(), requestId, f.key || 'field', f.label || 'Detail', f.value || '']
      );
    }

    // Initialize 4-stage tracking history
    const initialStages = [
      { num: 1, name: 'Submitted', note: 'Request prepared via KaryaVaani Voice Assistant', assigned: 'Citizen Portal', comp: 0 },
      { num: 2, name: 'Acknowledged & Assigned', note: 'Queued for departmental allocation', assigned: 'Municipal Administration', comp: 0 },
      { num: 3, name: 'In Progress', note: 'Inspection and field dispatch scheduled', assigned: 'Field Maintenance Crew', comp: 0 },
      { num: 4, name: 'Resolved', note: 'Resolution completion report', assigned: 'Division Officer', comp: 0 }
    ];

    for (const s of initialStages) {
      db.run(
        'INSERT INTO status_history (id, request_id, stage_number, stage_name, status_note, assigned_to, completed) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [`hist_${requestId}_${s.num}`, requestId, s.num, s.name, s.note, s.assigned, s.comp]
      );
    }

    logAudit({
      userId: req.user.id,
      action: 'REQUEST_DRAFT_CREATED',
      resourceType: 'service_requests',
      resourceId: requestId,
      details: { trackingNumber, category_id, title },
      ipAddress: req.ip
    });

    const created = db.get('SELECT * FROM service_requests WHERE id = ?', [requestId]);
    res.status(201).json({ success: true, request: created });
  } catch (err) {
    next(err);
  }
});

// POST /api/requests/:id/confirm - EXPLICIT USER CONFIRMATION & CONSENT
router.post('/:id/confirm', authenticate, async (req, res, next) => {
  try {
    const { confirmation_method = 'tap' } = req.body;
    const db = getDatabase();

    const request = db.get('SELECT * FROM service_requests WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found.' });
    }

    // 1. Record explicit user consent record
    const confId = 'conf_' + crypto.randomUUID();
    db.run(
      'INSERT INTO confirmations (id, request_id, user_id, consent_given, confirmation_method, ip_address) VALUES (?, ?, ?, ?, ?, ?)',
      [confId, request.id, req.user.id, 1, confirmation_method, req.ip || '127.0.0.1']
    );

    // 2. Update status to acknowledged & advance stages 1 & 2
    db.run(
      "UPDATE service_requests SET status = 'acknowledged', updated_at = datetime('now') WHERE id = ?",
      [request.id]
    );

    db.run(
      "UPDATE status_history SET completed = 1, updated_at = datetime('now') WHERE request_id = ? AND stage_number = 1",
      [request.id]
    );
    db.run(
      "UPDATE status_history SET completed = 1, status_note = 'Assigned to Ward Junior Engineer for prompt execution', updated_at = datetime('now') WHERE request_id = ? AND stage_number = 2",
      [request.id]
    );

    // 3. Create citizen notification
    db.run(
      'INSERT INTO notifications (id, user_id, title, message, type) VALUES (?, ?, ?, ?, ?)',
      [
        'notif_' + crypto.randomUUID(),
        req.user.id,
        'Request Submitted Successfully',
        `Your request ${request.tracking_number} has been acknowledged.`,
        'success'
      ]
    );

    // 4. Audit Log
    logAudit({
      userId: req.user.id,
      action: 'REQUEST_EXPLICITLY_CONFIRMED',
      resourceType: 'service_requests',
      resourceId: request.id,
      details: { trackingNumber: request.tracking_number, confirmationMethod: confirmation_method },
      ipAddress: req.ip
    });

    const updatedRequest = db.get('SELECT * FROM service_requests WHERE id = ?', [request.id]);
    const history = db.all('SELECT stage_number, stage_name, status_note, assigned_to, completed, updated_at FROM status_history WHERE request_id = ? ORDER BY stage_number ASC', [request.id]);

    res.json({
      success: true,
      message: 'Request confirmed and assigned successfully.',
      trackingNumber: updatedRequest.tracking_number,
      request: updatedRequest,
      history
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/requests/:id/status - Live request status tracker
router.get('/:id/status', authenticate, async (req, res, next) => {
  try {
    const db = getDatabase();
    const request = db.get(
      'SELECT id, tracking_number, title, service_type, category_id, status, is_demo, created_at, updated_at FROM service_requests WHERE (id = ? OR tracking_number = ?) AND user_id = ?',
      [req.params.id, req.params.id, req.user.id]
    );

    if (!request) return res.status(404).json({ success: false, error: 'Request not found.' });

    const history = db.all('SELECT stage_number, stage_name, status_note, assigned_to, completed, updated_at FROM status_history WHERE request_id = ? ORDER BY stage_number ASC', [request.id]);

    res.json({
      success: true,
      request,
      history,
      spokenStatus: `Your request ${request.tracking_number} is currently ${request.status}. Assigned to division.`
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
