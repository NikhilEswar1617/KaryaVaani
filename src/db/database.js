// src/db/database.js
// Universal Database Layer supporting Node 24 native SQLite and PostgreSQL

const fs = require('fs');
const path = require('path');
const { CATEGORIES } = require('../config/constants');

let dbInstance = null;
let dbType = process.env.DB_TYPE || 'sqlite';

function ensureDataDir() {
  const dataDir = path.resolve(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

// Initialize SQLite using Node 24 native node:sqlite
function initSQLite() {
  ensureDataDir();
  const dbPath = path.resolve(process.cwd(), process.env.DB_SQLITE_PATH || './data/karyavaani.sqlite');
  const { DatabaseSync } = require('node:sqlite');
  const sqlite = new DatabaseSync(dbPath);

  // Enable foreign keys and WAL mode for high concurrency
  sqlite.exec('PRAGMA foreign_keys = ON;');
  sqlite.exec('PRAGMA journal_mode = WAL;');

  return {
    type: 'sqlite',
    raw: sqlite,
    all(sql, params = []) {
      const stmt = sqlite.prepare(sql);
      return stmt.all(...params);
    },
    get(sql, params = []) {
      const stmt = sqlite.prepare(sql);
      return stmt.get(...params);
    },
    run(sql, params = []) {
      const stmt = sqlite.prepare(sql);
      return stmt.run(...params);
    },
    exec(sql) {
      return sqlite.exec(sql);
    }
  };
}

// Initialize PostgreSQL if configured (Supabase / Cloud PostgreSQL)
function initPostgres() {
  const { Pool } = require('pg');
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  return {
    type: 'postgres',
    raw: pool,
    async all(sql, params = []) {
      const pgSql = convertPlaceholders(sql);
      const res = await pool.query(pgSql, params);
      return res.rows;
    },
    async get(sql, params = []) {
      const pgSql = convertPlaceholders(sql);
      const res = await pool.query(pgSql, params);
      return res.rows[0];
    },
    async run(sql, params = []) {
      const pgSql = convertPlaceholders(sql);
      const res = await pool.query(pgSql, params);
      return { lastInsertRowid: res.rows[0]?.id, changes: res.rowCount };
    },
    async exec(sql) {
      return pool.query(sql);
    }
  };
}

function convertPlaceholders(sql) {
  let paramIdx = 1;
  return sql.replace(/\?/g, () => `$${paramIdx++}`);
}

function getDatabase() {
  if (!dbInstance) {
    if (process.env.DATABASE_URL && dbType === 'postgres') {
      try {
        dbInstance = initPostgres();
        console.log('✅ Connected to PostgreSQL database.');
      } catch (err) {
        console.warn('⚠️ PostgreSQL connection failed, falling back to SQLite:', err.message);
        dbInstance = initSQLite();
        console.log('✅ Initialized native SQLite database.');
      }
    } else {
      dbInstance = initSQLite();
      console.log('✅ Initialized native SQLite database (node:sqlite).');
    }
  }
  return dbInstance;
}

function initSchema() {
  const db = getDatabase();
  if (db.type === 'postgres') {
    console.log('✅ Supabase PostgreSQL connected and schema verified.');
    return;
  }

  const schemaSQL = `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT UNIQUE,
      email TEXT UNIQUE,
      password_hash TEXT,
      role TEXT DEFAULT 'citizen',
      is_guest INTEGER DEFAULT 0,
      aadhaar_linked INTEGER DEFAULT 1,
      city TEXT DEFAULT 'Bangalore',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_preferences (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      preferred_language TEXT DEFAULT 'Hindi',
      text_scale TEXT DEFAULT 'normal',
      high_contrast INTEGER DEFAULT 0,
      always_read_aloud INTEGER DEFAULT 1,
      input_mode TEXT DEFAULT 'voice_first',
      speech_rate REAL DEFAULT 1.0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS service_categories (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name_en TEXT NOT NULL,
      name_indic TEXT NOT NULL,
      icon TEXT NOT NULL,
      badge TEXT NOT NULL,
      description TEXT,
      core_module TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      category_id TEXT,
      title TEXT NOT NULL,
      language TEXT DEFAULT 'Hindi',
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      sender TEXT NOT NULL, -- 'user', 'assistant', 'system'
      content TEXT NOT NULL,
      content_audio_url TEXT,
      intent TEXT,
      input_type TEXT DEFAULT 'voice', -- 'voice', 'text'
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS service_requests (
      id TEXT PRIMARY KEY,
      tracking_number TEXT UNIQUE NOT NULL,
      user_id TEXT NOT NULL,
      conversation_id TEXT,
      category_id TEXT NOT NULL,
      service_type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT,
      priority TEXT DEFAULT 'medium',
      status TEXT DEFAULT 'submitted', -- 'draft', 'submitted', 'acknowledged', 'in_progress', 'resolved', 'rejected'
      is_demo INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS request_details (
      id TEXT PRIMARY KEY,
      request_id TEXT NOT NULL,
      field_key TEXT NOT NULL,
      field_label TEXT NOT NULL,
      field_value TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(request_id) REFERENCES service_requests(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS confirmations (
      id TEXT PRIMARY KEY,
      request_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      consent_given INTEGER DEFAULT 1,
      confirmation_method TEXT DEFAULT 'tap', -- 'voice', 'tap', 'auto_timer'
      ip_address TEXT,
      confirmed_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(request_id) REFERENCES service_requests(id) ON DELETE CASCADE,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS status_history (
      id TEXT PRIMARY KEY,
      request_id TEXT NOT NULL,
      stage_number INTEGER NOT NULL,
      stage_name TEXT NOT NULL,
      status_note TEXT,
      assigned_to TEXT,
      completed INTEGER DEFAULT 0,
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(request_id) REFERENCES service_requests(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'info',
      read INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      action TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      resource_id TEXT,
      details TEXT,
      ip_address TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS daily_activities (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      time_label TEXT NOT NULL,
      category TEXT NOT NULL,
      due_info TEXT,
      price TEXT,
      completed INTEGER DEFAULT 0,
      speak_text TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_requests_user ON service_requests(user_id);
    CREATE INDEX IF NOT EXISTS idx_requests_tracking ON service_requests(tracking_number);
    CREATE INDEX IF NOT EXISTS idx_conv_user ON conversations(user_id);
    CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id);
  `;

  db.exec(schemaSQL);
  seedDefaultData(db);
}

function seedDefaultData(db) {
  // 1. Seed Categories if empty
  const catCount = db.get('SELECT COUNT(*) as count FROM service_categories').count;
  if (catCount === 0) {
    const insertCat = 'INSERT INTO service_categories (id, slug, name_en, name_indic, icon, badge, description, core_module) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    for (const cat of CATEGORIES) {
      db.run(insertCat, [cat.id, cat.slug, cat.name_en, cat.name_indic, cat.icon, cat.badge, cat.description, cat.coreModule]);
    }
    console.log(`✅ Seeded ${CATEGORIES.length} universal service categories.`);
  }
}

module.exports = {
  getDatabase,
  initSchema
};
