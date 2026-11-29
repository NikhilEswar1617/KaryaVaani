// src/routes/conversationRoutes.js
// Multi-Turn AI Conversation & Clarification Endpoints

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { getDatabase } = require('../db/database');
const { authenticate, optionalAuth } = require('../middleware/authMiddleware');
const aiService = require('../services/aiService');
const { logAudit } = require('../services/auditService');

function resolveUser(req) {
  if (req.user) return req.user;
  const db = getDatabase();
  let guestUser = db.get('SELECT id, name, role, is_guest, aadhaar_linked, city FROM users WHERE role = ? LIMIT 1', ['guest']);
  if (!guestUser) {
    const guestId = 'usr_guest_demo';
    db.run(
      'INSERT INTO users (id, name, role, is_guest, city) VALUES (?, ?, ?, ?, ?)',
      [guestId, 'Guest Citizen', 'guest', 1, 'India']
    );
    guestUser = db.get('SELECT id, name, role, is_guest, aadhaar_linked, city FROM users WHERE id = ?', [guestId]);
  }
  req.user = guestUser;
  return guestUser;
}

// POST /api/conversations - Start a new conversation
router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const user = resolveUser(req);
    const { category_id = 'general', title = 'New Conversation', language = 'Hindi' } = req.body;
    const db = getDatabase();
    const convId = 'conv_' + crypto.randomUUID();

    db.run(
      'INSERT INTO conversations (id, user_id, category_id, title, language, status) VALUES (?, ?, ?, ?, ?, ?)',
      [convId, user.id, category_id, title, language, 'active']
    );

    const conv = db.get('SELECT * FROM conversations WHERE id = ?', [convId]);
    res.status(201).json({ success: true, conversation: conv });
  } catch (err) {
    next(err);
  }
});

// GET /api/conversations - List conversations
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const user = resolveUser(req);
    const db = getDatabase();
    const conversations = db.all(
      'SELECT * FROM conversations WHERE user_id = ? ORDER BY updated_at DESC',
      [user.id]
    );
    res.json({ success: true, conversations });
  } catch (err) {
    next(err);
  }
});

// GET /api/conversations/:id - Get conversation with message stream
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const user = resolveUser(req);
    const db = getDatabase();
    const conv = db.get("SELECT * FROM conversations WHERE id = ? AND (user_id = ? OR user_id LIKE 'usr_guest%')", [req.params.id, user.id]);
    if (!conv) return res.status(404).json({ success: false, error: 'Conversation not found.' });

    const messages = db.all('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC', [conv.id]);
    res.json({ success: true, conversation: conv, messages });
  } catch (err) {
    next(err);
  }
});

// POST /api/conversations/:id/messages - Send message & run Conversation-to-Action Engine
router.post('/:id/messages', optionalAuth, async (req, res, next) => {
  try {
    const user = resolveUser(req);
    const { content, input_type = 'voice' } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, error: 'Message content cannot be empty.' });
    }

    const db = getDatabase();
    const conv = db.get("SELECT * FROM conversations WHERE id = ? AND (user_id = ? OR user_id LIKE 'usr_guest%')", [req.params.id, user.id]);
    if (!conv) return res.status(404).json({ success: false, error: 'Conversation not found.' });

    // 1. Fetch prior history for context (excluding the active message)
    const priorHistory = db.all('SELECT sender, content, intent FROM messages WHERE conversation_id = ? ORDER BY created_at ASC', [conv.id]);

    // 2. Save user message
    const userMsgId = 'msg_' + crypto.randomUUID();
    db.run(
      'INSERT INTO messages (id, conversation_id, sender, content, input_type) VALUES (?, ?, ?, ?, ?)',
      [userMsgId, conv.id, 'user', content.trim(), input_type]
    );

    // 3. Process via AI engine with prior history
    const aiResult = await aiService.processConversation({
      message: content.trim(),
      conversationHistory: priorHistory,
      categoryId: conv.category_id,
      language: conv.language || 'Hindi',
      userProfile: req.user
    });

    const replyText = aiResult.replyText || aiResult.clarificationQuestion || 'I have noted your request.';

    // 4. Save AI response message
    const aiMsgId = 'msg_' + crypto.randomUUID();
    db.run(
      'INSERT INTO messages (id, conversation_id, sender, content, intent, input_type) VALUES (?, ?, ?, ?, ?, ?)',
      [aiMsgId, conv.id, 'assistant', replyText, aiResult.intent || 'conversation_reply', 'text']
    );

    // Update conversation timestamp
    db.run("UPDATE conversations SET updated_at = datetime('now') WHERE id = ?", [conv.id]);

    logAudit({
      userId: req.user.id,
      action: 'CONVERSATION_MESSAGE_PROCESSED',
      resourceType: 'conversations',
      resourceId: conv.id,
      details: { intent: aiResult.intent, previewReady: !!aiResult.previewReady },
      ipAddress: req.ip
    });

    const userMessage = db.get('SELECT * FROM messages WHERE id = ?', [userMsgId]);
    const assistantMessage = db.get('SELECT * FROM messages WHERE id = ?', [aiMsgId]);

    res.json({
      success: true,
      userMessage,
      assistantMessage,
      replyText,
      source: aiResult.source || 'gemini',
      provider: aiResult.provider || 'Google Gemini',
      intent: aiResult.intent,
      missingFields: aiResult.missingFields || [],
      clarificationQuestion: aiResult.clarificationQuestion || null,
      previewReady: !!aiResult.previewReady,
      preview: aiResult.preview || null
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
