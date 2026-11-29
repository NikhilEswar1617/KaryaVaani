// src/routes/activityRoutes.js
// Daily Activities & Reminders Endpoints (दैनिक गतिविधियाँ)

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { getDatabase } = require('../db/database');
const { authenticate } = require('../middleware/authMiddleware');

// GET /api/activities - List activities for current user
router.get('/', authenticate, (req, res, next) => {
  try {
    const db = getDatabase();
    let activities = db.all('SELECT * FROM daily_activities WHERE user_id = ? ORDER BY created_at ASC', [req.user.id]);
    
    if (activities.length === 0) {
      const initialActivities = [
        { title: "🌾 Mandi Price Alert", desc: "Wheat benchmark ₹2,275. Mandi ₹2,450.", time: "07:00 AM", cat: "Kisan", due: "Daily", price: null, speak: "Your daily mandi price alert: Today standard wheat is trading between 2,350 to 2,580 rupees per quintal." },
        { title: "💊 BP & Sugar Meds", desc: "1 tablet after lunch with warm water.", time: "02:00 PM", cat: "Health", due: "Afternoon", price: null, speak: "Daily health reminder: Please take your blood pressure medication with warm water after lunch." },
        { title: "⚡ Electricity Bill", desc: "BESCOM meter due 16 Nov.", time: "Due 2 Days", cat: "Utility", due: "16 Nov", price: "₹680", speak: "Your monthly electricity bill of 680 rupees is due in 2 days. Would you like me to pay it via UPI?" },
        { title: "🥛 Milk & Khata", desc: "2L Cow milk added in monthly ledger.", time: "08:30 AM", cat: "Business", due: "Today", price: "+₹180", speak: "Daily milk ledger updated: 2 liters cow milk added for 180 rupees." }
      ];
      for (const a of initialActivities) {
        const actId = 'act_' + crypto.randomUUID();
        db.run(
          'INSERT INTO daily_activities (id, user_id, title, description, time_label, category, due_info, price, completed, speak_text) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [actId, req.user.id, a.title, a.desc, a.time, a.cat, a.due, a.price, 0, a.speak]
        );
      }
      activities = db.all('SELECT * FROM daily_activities WHERE user_id = ? ORDER BY created_at ASC', [req.user.id]);
    }

    res.json({ success: true, count: activities.length, activities });
  } catch (err) {
    next(err);
  }
});

// POST /api/activities - Add a new activity or reminder
router.post('/', authenticate, (req, res, next) => {
  try {
    const { title, description, time_label = 'Today', category = 'General', due_info, price, speak_text } = req.body;
    if (!title) return res.status(400).json({ success: false, error: 'Title is required.' });

    const db = getDatabase();
    const id = 'act_' + crypto.randomUUID();
    const speak = speak_text || `${title}. ${description || ''}`;

    db.run(
      'INSERT INTO daily_activities (id, user_id, title, description, time_label, category, due_info, price, completed, speak_text) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, req.user.id, title, description || '', time_label, category, due_info || null, price || null, 0, speak]
    );

    const created = db.get('SELECT * FROM daily_activities WHERE id = ?', [id]);
    res.status(201).json({ success: true, activity: created });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/activities/:id/toggle - Toggle completion state
router.patch('/:id/toggle', authenticate, (req, res, next) => {
  try {
    const db = getDatabase();
    const act = db.get('SELECT * FROM daily_activities WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!act) return res.status(404).json({ success: false, error: 'Activity not found.' });

    const newCompleted = act.completed ? 0 : 1;
    db.run('UPDATE daily_activities SET completed = ? WHERE id = ?', [newCompleted, act.id]);

    res.json({
      success: true,
      id: act.id,
      completed: newCompleted
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
