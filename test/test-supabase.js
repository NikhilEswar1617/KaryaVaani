// test/test-supabase.js
const { getSupabasePool } = require('../src/services/supabaseClient');

async function check() {
  const pool = getSupabasePool();
  const tablesRes = await pool.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
    ORDER BY table_name;
  `);

  const countsRes = await pool.query(`
    SELECT 
      (SELECT COUNT(*) FROM service_categories) as categories,
      (SELECT COUNT(*) FROM users) as users,
      (SELECT COUNT(*) FROM user_preferences) as preferences;
  `);

  console.log('✅ Supabase Connected Successfully!');
  console.log('📋 Public Tables in Supabase:', tablesRes.rows.map(r => r.table_name).join(', '));
  console.log('📊 Live Data Records in Supabase:', countsRes.rows[0]);
  await pool.end();
}

check().catch(console.error);
