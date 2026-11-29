// src/routes/authRoutes.js
// REST Endpoints for Authentication, Registration, Sessions, and Profiles

const express = require('express');
const router = express.Router();
const authService = require('../services/authService');
const { authenticate } = require('../middleware/authMiddleware');

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, phone, email, password, preferred_language, city } = req.body;
    const ipAddress = req.ip || req.headers['x-forwarded-for'];
    const result = authService.registerUser({ name, phone, email, password, preferred_language, city, ipAddress });
    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      ...result
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { identifier, password } = req.body;
    const ipAddress = req.ip || req.headers['x-forwarded-for'];
    const result = authService.loginUser({ identifier, password, ipAddress });
    res.json({
      success: true,
      message: 'Logged in successfully.',
      ...result
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/google - One-tap / OAuth Google authentication
router.post('/google', async (req, res, next) => {
  try {
    const { googleId, email, name, avatarUrl, preferred_language, city } = req.body;
    const ipAddress = req.ip || req.headers['x-forwarded-for'];
    const result = authService.googleAuth({ googleId, email, name, avatarUrl, preferred_language, city, ipAddress });
    res.json({
      success: true,
      message: 'Authenticated with Google successfully.',
      ...result
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/guest - Instant 1-tap demo access
router.post('/guest', async (req, res, next) => {
  try {
    const ipAddress = req.ip || req.headers['x-forwarded-for'];
    const result = authService.createGuestSession({ ipAddress });
    res.status(201).json({
      success: true,
      message: 'Guest demonstration session created.',
      ...result
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me - Current user profile
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const profile = authService.getUserProfile(req.user.id);
    res.json({
      success: true,
      ...profile
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/auth/profile - Update profile and accessibility preferences
router.put('/profile', authenticate, async (req, res, next) => {
  try {
    const ipAddress = req.ip || req.headers['x-forwarded-for'];
    const result = authService.updateUserProfile(req.user.id, { ...req.body, ipAddress });
    res.json({
      success: true,
      message: 'Profile and preferences updated successfully.',
      ...result
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout
router.post('/logout', authenticate, (req, res) => {
  res.json({
    success: true,
    message: 'Signed out successfully.'
  });
});

module.exports = router;
