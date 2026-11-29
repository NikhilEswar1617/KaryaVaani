// src/routes/categoryRoutes.js
// Universal Service Categories (12 Domains)

const express = require('express');
const router = express.Router();
const { getDatabase } = require('../db/database');

router.get('/', (req, res, next) => {
  try {
    const db = getDatabase();
    const categories = db.all('SELECT * FROM service_categories ORDER BY id ASC');
    res.json({
      success: true,
      count: categories.length,
      categories
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
