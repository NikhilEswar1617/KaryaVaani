// scripts/clean-demo-accounts.js
const { getSupabasePool } = require('../src/services/supabaseClient');
const path = require('path');
const fs = require('fs');

async function clean() {
  console.log('🧹 Removing demo accounts from Supabase...');
  try {
    const pool = getSupabasePool();
    await pool.query("DELETE FROM users WHERE email LIKE '%@karyavaani.in' OR id LIKE 'user_alex%' OR id LIKE 'user_priya%' OR id LIKE 'user_ramesh%';");
    const countRes = await pool.query('SELECT COUNT(*) as count FROM users;');
    console.log(`✅ Supabase demo accounts removed. Total users: ${countRes.rows[0].count}`);
    await pool.end();
  } catch (err) {
    console.warn('⚠️ Could not connect to Supabase:', err.message);
  }

  // Also clean SQLite local database if exists
  const sqlitePath = path.resolve(process.cwd(), './data/karyavaani.sqlite');
  if (fs.existsSync(sqlitePath)) {
    console.log('🧹 Removing demo accounts from local SQLite database...');
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(sqlitePath);
    db.exec("DELETE FROM users WHERE email LIKE '%@karyavaani.in' OR id LIKE 'user_alex%' OR id LIKE 'user_priya%' OR id LIKE 'user_ramesh%';");
    const res = db.prepare('SELECT COUNT(*) as count FROM users').get();
    console.log(`✅ SQLite demo accounts removed. Total users: ${res.count}`);
  }
}

clean()
  .then(() => {
    console.log('🎉 Demo account cleanup complete.');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error during cleanup:', err);
    process.exit(1);
  });
