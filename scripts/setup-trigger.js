require('dotenv').config();
const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('❌ DATABASE_URL is not set. Please set DATABASE_URL in your environment or .env file.');
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false }
});

async function run() {
  try {
    await pool.query(`
      CREATE OR REPLACE FUNCTION auto_confirm_user_email()
      RETURNS TRIGGER AS $$
      BEGIN
        IF NEW.email_confirmed_at IS NULL THEN
          NEW.email_confirmed_at := NOW();
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    await pool.query(`
      DROP TRIGGER IF EXISTS trg_auto_confirm_user_email ON auth.users;
      CREATE TRIGGER trg_auto_confirm_user_email
      BEFORE INSERT ON auth.users
      FOR EACH ROW
      EXECUTE FUNCTION auto_confirm_user_email();
    `);

    console.log('✅ Successfully created auto-confirm trigger on auth.users in Supabase!');
  } catch (err) {
    console.error('Trigger error:', err);
  } finally {
    await pool.end();
  }
}

run();
