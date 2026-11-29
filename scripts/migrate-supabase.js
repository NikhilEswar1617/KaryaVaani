// scripts/migrate-supabase.js
// Migrates KaryaVaani relational schema and seed data directly into Supabase PostgreSQL
require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const { CATEGORIES } = require('../src/config/constants');

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL is not set. Please set DATABASE_URL in your environment or .env file.');
  process.exit(1);
}

async function migrate() {
  console.log('🚀 Connecting to Supabase PostgreSQL at db.naonrgmmqbipjdwgtalg.supabase.co...');
  const pool = new Pool({
    connectionString: DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  const client = await pool.connect();
  console.log('✅ Connected to Supabase!');

  try {
    console.log('📦 Creating database tables on Supabase...');

    const ddl = `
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
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS user_preferences (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        preferred_language TEXT DEFAULT 'English',
        text_scale TEXT DEFAULT 'normal',
        high_contrast INTEGER DEFAULT 0,
        always_read_aloud INTEGER DEFAULT 1,
        input_mode TEXT DEFAULT 'voice_first',
        speech_rate REAL DEFAULT 1.0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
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
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS conversations (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        category_id TEXT,
        title TEXT NOT NULL,
        language TEXT DEFAULT 'English',
        status TEXT DEFAULT 'active',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
        sender TEXT NOT NULL,
        content TEXT NOT NULL,
        content_audio_url TEXT,
        intent TEXT,
        input_type TEXT DEFAULT 'voice',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS service_requests (
        id TEXT PRIMARY KEY,
        tracking_number TEXT UNIQUE NOT NULL,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        conversation_id TEXT,
        category_id TEXT NOT NULL,
        service_type TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        location TEXT,
        priority TEXT DEFAULT 'medium',
        status TEXT DEFAULT 'submitted',
        is_demo INTEGER DEFAULT 1,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS request_details (
        id TEXT PRIMARY KEY,
        request_id TEXT NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
        field_key TEXT NOT NULL,
        field_label TEXT NOT NULL,
        field_value TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS confirmations (
        id TEXT PRIMARY KEY,
        request_id TEXT NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        consent_given INTEGER DEFAULT 1,
        confirmation_method TEXT DEFAULT 'tap',
        ip_address TEXT,
        confirmed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS status_history (
        id TEXT PRIMARY KEY,
        request_id TEXT NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
        stage_number INTEGER NOT NULL,
        stage_name TEXT NOT NULL,
        status_note TEXT,
        assigned_to TEXT,
        completed INTEGER DEFAULT 0,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        type TEXT DEFAULT 'info',
        read INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        action TEXT NOT NULL,
        resource_type TEXT NOT NULL,
        resource_id TEXT,
        details TEXT,
        ip_address TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS daily_activities (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        time_label TEXT NOT NULL,
        category TEXT NOT NULL,
        due_info TEXT,
        price TEXT,
        completed INTEGER DEFAULT 0,
        speak_text TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_requests_user ON service_requests(user_id);
      CREATE INDEX IF NOT EXISTS idx_requests_tracking ON service_requests(tracking_number);
      CREATE INDEX IF NOT EXISTS idx_conv_user ON conversations(user_id);
      CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id);
    `;

    await client.query(ddl);
    console.log('✅ All 12 tables and indexes created successfully!');

    // Seed Categories
    console.log('🌱 Seeding service categories...');
    for (const cat of CATEGORIES) {
      await client.query(
        `INSERT INTO service_categories (id, slug, name_en, name_indic, icon, badge, description, core_module)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (id) DO UPDATE SET
           slug = EXCLUDED.slug,
           name_en = EXCLUDED.name_en,
           name_indic = EXCLUDED.name_indic,
           icon = EXCLUDED.icon,
           badge = EXCLUDED.badge,
           description = EXCLUDED.description,
           core_module = EXCLUDED.core_module;`,
        [cat.id, cat.slug, cat.name_en, cat.name_indic, cat.icon, cat.badge, cat.description, cat.coreModule]
      );
    }
    console.log(`✅ Seeded ${CATEGORIES.length} service categories.`);

    // Seed Default Users
    // Verify row counts
    const tableCounts = await client.query(`
      SELECT 
        (SELECT COUNT(*) FROM service_categories) as categories,
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM user_preferences) as preferences;
    `);
    console.log('\n📊 Supabase Live Data Counts:', tableCounts.rows[0]);

  } finally {
    client.release();
    await pool.end();
  }
}

migrate()
  .then(() => {
    console.log('\n🎉 Supabase Migration Completed Successfully!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Migration failed:', err);
    process.exit(1);
  });
