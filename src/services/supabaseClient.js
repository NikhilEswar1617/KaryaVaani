// src/services/supabaseClient.js
// Supabase Client and Database Pool Helper for KaryaVaani
const { Pool } = require('pg');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://naonrgmmqbipjdwgtalg.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_TwsndQ1kdvv7y3_KUzwMhw_XcwiSRHZ';
const DATABASE_URL = process.env.DATABASE_URL;

let poolInstance = null;

function getSupabasePool() {
  if (!DATABASE_URL) {
    throw new Error('DATABASE_URL is not set in environment variables.');
  }
  if (!poolInstance) {
    poolInstance = new Pool({
      connectionString: DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    });
  }
  return poolInstance;
}

module.exports = {
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  DATABASE_URL,
  getSupabasePool
};
