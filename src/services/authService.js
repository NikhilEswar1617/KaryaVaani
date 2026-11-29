// src/services/authService.js
// Authentication, Registration, Guest Sessions, and Profile Management

const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDatabase } = require('../db/database');
const { logAudit } = require('./auditService');
const { JWT_SECRET } = require('../middleware/authMiddleware');

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function generateToken(user) {
  return jwt.sign(
    { id: user.id, name: user.name, role: user.role, is_guest: user.is_guest },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function registerUser({ name, phone, email, password, preferred_language = 'Hindi', city = 'Bangalore', ipAddress }) {
  const db = getDatabase();

  if (!name || name.trim().length < 2) {
    throw new Error('Full name is required (minimum 2 characters).');
  }
  if (!password || password.length < 6) {
    throw new Error('Password is required (minimum 6 characters).');
  }

  // Check unique email or phone
  if (email) {
    const existingEmail = db.get('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existingEmail) throw new Error('An account with this email already exists.');
  }
  if (phone) {
    const existingPhone = db.get('SELECT id FROM users WHERE phone = ?', [phone.trim()]);
    if (existingPhone) throw new Error('An account with this phone number already exists.');
  }

  const userId = 'usr_' + crypto.randomUUID();
  const salt = bcrypt.genSaltSync(BCRYPT_ROUNDS);
  const passwordHash = bcrypt.hashSync(password, salt);

  db.run(
    'INSERT INTO users (id, name, phone, email, password_hash, role, is_guest, aadhaar_linked, city) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [userId, name.trim(), phone ? phone.trim() : null, email ? email.toLowerCase().trim() : null, passwordHash, 'citizen', 0, 1, city]
  );

  const prefId = 'pref_' + crypto.randomUUID();
  db.run(
    'INSERT INTO user_preferences (id, user_id, preferred_language, text_scale, high_contrast, always_read_aloud, input_mode, speech_rate) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [prefId, userId, preferred_language, 'normal', 0, 1, 'voice_first', 1.0]
  );

  // Initialize personalized daily routine activities for the user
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
      [actId, userId, a.title, a.desc, a.time, a.cat, a.due, a.price, 0, a.speak]
    );
  }

  logAudit({
    userId,
    action: 'USER_REGISTERED',
    resourceType: 'users',
    resourceId: userId,
    details: { name, email, phone },
    ipAddress
  });

  const user = db.get('SELECT id, name, phone, email, role, is_guest, aadhaar_linked, city, created_at FROM users WHERE id = ?', [userId]);
  const preferences = db.get('SELECT preferred_language, text_scale, high_contrast, always_read_aloud, input_mode, speech_rate FROM user_preferences WHERE user_id = ?', [userId]);
  const token = generateToken(user);

  return { user, preferences, token };
}

function loginUser({ identifier, password, ipAddress }) {
  const db = getDatabase();

  if (!identifier || !password) {
    throw new Error('Mobile number / Email and password are required.');
  }

  const cleanIdent = identifier.trim().toLowerCase();
  const user = db.get(
    'SELECT * FROM users WHERE LOWER(email) = ? OR phone = ? OR id = ?',
    [cleanIdent, identifier.trim(), identifier.trim()]
  );

  if (!user || !user.password_hash) {
    throw new Error('Invalid mobile/email or password.');
  }

  const isMatch = bcrypt.compareSync(password, user.password_hash);
  if (!isMatch) {
    throw new Error('Invalid mobile/email or password.');
  }

  logAudit({
    userId: user.id,
    action: 'USER_LOGIN_SUCCESS',
    resourceType: 'users',
    resourceId: user.id,
    ipAddress
  });

  const preferences = db.get('SELECT preferred_language, text_scale, high_contrast, always_read_aloud, input_mode, speech_rate FROM user_preferences WHERE user_id = ?', [user.id]);
  const token = generateToken(user);

  const safeUser = {
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    role: user.role,
    is_guest: user.is_guest,
    aadhaar_linked: user.aadhaar_linked,
    city: user.city,
    created_at: user.created_at
  };

  return { user: safeUser, preferences, token };
}

function createGuestSession({ ipAddress }) {
  const db = getDatabase();
  const guestId = 'guest_' + crypto.randomUUID().slice(0, 8);
  const guestName = 'Citizen Guest';

  db.run(
    'INSERT INTO users (id, name, phone, email, password_hash, role, is_guest, aadhaar_linked, city) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [guestId, guestName, null, null, null, 'citizen', 1, 0, 'India']
  );

  const prefId = 'pref_' + crypto.randomUUID();
  db.run(
    'INSERT INTO user_preferences (id, user_id, preferred_language, text_scale, high_contrast, always_read_aloud, input_mode, speech_rate) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [prefId, guestId, 'Hindi', 'normal', 0, 1, 'voice_first', 1.0]
  );

  logAudit({
    userId: guestId,
    action: 'GUEST_SESSION_CREATED',
    resourceType: 'users',
    resourceId: guestId,
    ipAddress
  });

  const user = db.get('SELECT id, name, role, is_guest, aadhaar_linked, city FROM users WHERE id = ?', [guestId]);
  const preferences = db.get('SELECT preferred_language, text_scale, high_contrast, always_read_aloud, input_mode, speech_rate FROM user_preferences WHERE user_id = ?', [guestId]);
  const token = generateToken(user);

  return { user, preferences, token };
}

function getUserProfile(userId) {
  const db = getDatabase();
  const user = db.get('SELECT id, name, phone, email, role, is_guest, aadhaar_linked, city, created_at FROM users WHERE id = ?', [userId]);
  if (!user) throw new Error('User not found.');

  const preferences = db.get('SELECT preferred_language, text_scale, high_contrast, always_read_aloud, input_mode, speech_rate FROM user_preferences WHERE user_id = ?', [userId]) || {};
  return { user, preferences };
}

function updateUserProfile(userId, { name, phone, email, city, preferences, ipAddress }) {
  const db = getDatabase();

  const updates = [];
  const params = [];

  if (name) { updates.push('name = ?'); params.push(name.trim()); }
  if (phone) { updates.push('phone = ?'); params.push(phone.trim()); }
  if (email) { updates.push('email = ?'); params.push(email.toLowerCase().trim()); }
  if (city) { updates.push('city = ?'); params.push(city.trim()); }

  if (updates.length > 0) {
    updates.push("updated_at = datetime('now')");
    params.push(userId);
    db.run(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
  }

  if (preferences && typeof preferences === 'object') {
    const prefUpdates = [];
    const prefParams = [];

    if (preferences.preferred_language) { prefUpdates.push('preferred_language = ?'); prefParams.push(preferences.preferred_language); }
    if (preferences.text_scale) { prefUpdates.push('text_scale = ?'); prefParams.push(preferences.text_scale); }
    if (preferences.high_contrast !== undefined) { prefUpdates.push('high_contrast = ?'); prefParams.push(preferences.high_contrast ? 1 : 0); }
    if (preferences.always_read_aloud !== undefined) { prefUpdates.push('always_read_aloud = ?'); prefParams.push(preferences.always_read_aloud ? 1 : 0); }
    if (preferences.input_mode) { prefUpdates.push('input_mode = ?'); prefParams.push(preferences.input_mode); }
    if (preferences.speech_rate) { prefUpdates.push('speech_rate = ?'); prefParams.push(preferences.speech_rate); }

    if (prefUpdates.length > 0) {
      prefUpdates.push("updated_at = datetime('now')");
      prefParams.push(userId);
      db.run(`UPDATE user_preferences SET ${prefUpdates.join(', ')} WHERE user_id = ?`, prefParams);
    }
  }

  logAudit({
    userId,
    action: 'USER_PROFILE_UPDATED',
    resourceType: 'users',
    resourceId: userId,
    ipAddress
  });

  return getUserProfile(userId);
}

function googleAuth({ googleId, email, name, avatarUrl, preferred_language = 'English', city = 'India', ipAddress }) {
  const db = getDatabase();

  if (!email || !email.includes('@')) {
    throw new Error('Valid Google account email is required.');
  }

  const cleanEmail = email.toLowerCase().trim();
  let user = db.get('SELECT * FROM users WHERE LOWER(email) = ?', [cleanEmail]);

  if (!user) {
    const userId = 'usr_g_' + crypto.randomUUID().slice(0, 12);
    const finalName = (name && name.trim()) || cleanEmail.split('@')[0];

    db.run(
      'INSERT INTO users (id, name, phone, email, password_hash, role, is_guest, aadhaar_linked, city) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [userId, finalName, null, cleanEmail, null, 'citizen', 0, 1, city]
    );

    const prefId = 'pref_' + crypto.randomUUID().slice(0, 12);
    db.run(
      'INSERT INTO user_preferences (id, user_id, preferred_language, text_scale, high_contrast, always_read_aloud, input_mode, speech_rate) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [prefId, userId, preferred_language, 'normal', 0, 1, 'voice_first', 1.0]
    );

    logAudit({
      userId,
      action: 'USER_REGISTERED_GOOGLE',
      resourceType: 'users',
      resourceId: userId,
      details: { email: cleanEmail, name: finalName, googleId },
      ipAddress
    });

    user = db.get('SELECT id, name, phone, email, role, is_guest, aadhaar_linked, city, created_at FROM users WHERE id = ?', [userId]);
  } else {
    logAudit({
      userId: user.id,
      action: 'USER_LOGIN_GOOGLE',
      resourceType: 'users',
      resourceId: user.id,
      ipAddress
    });
  }

  const preferences = db.get('SELECT preferred_language, text_scale, high_contrast, always_read_aloud, input_mode, speech_rate FROM user_preferences WHERE user_id = ?', [user.id]) || {
    preferred_language: 'English', text_scale: 'normal', high_contrast: 0, always_read_aloud: 1, input_mode: 'voice_first', speech_rate: 1.0
  };

  const token = generateToken(user);
  const safeUser = {
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    role: user.role,
    is_guest: user.is_guest,
    aadhaar_linked: user.aadhaar_linked,
    city: user.city,
    created_at: user.created_at
  };

  return { user: safeUser, preferences, token };
}

module.exports = {
  registerUser,
  loginUser,
  googleAuth,
  createGuestSession,
  getUserProfile,
  updateUserProfile
};
