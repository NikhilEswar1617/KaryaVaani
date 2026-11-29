// test/zero-config-test.js
// Verification of KaryaVaani running with ZERO CONFIGURATION:
// No .env file, No API keys, 0.0.0.0 host binding, and graceful AI missing key messages.

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const envPath = path.join(rootDir, '.env');
const envBackupPath = path.join(rootDir, '.env.tmp_test_backup');

async function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runZeroConfigTest() {
  console.log('================================================================');
  console.log('🧪 Starting Zero-Config & No-API-Key Verification Test');
  console.log('================================================================');

  let backedUp = false;
  if (fs.existsSync(envPath)) {
    fs.renameSync(envPath, envBackupPath);
    backedUp = true;
    console.log('📁 Temporarily moved .env to .env.tmp_test_backup (simulating missing .env)');
  }

  const TEST_PORT = 3099;
  let serverProcess = null;
  let serverLogs = '';

  try {
    // 1. Launch server without .env and without GEMINI_API_KEY
    console.log(`🚀 Starting server.js on PORT=${TEST_PORT} with HOST=0.0.0.0...`);
    const cleanEnv = {
      ...process.env,
      PORT: String(TEST_PORT),
      HOST: '0.0.0.0',
      NODE_ENV: 'production'
    };
    delete cleanEnv.GEMINI_API_KEY;
    delete cleanEnv.JWT_SECRET;
    delete cleanEnv.DATABASE_URL;

    serverProcess = spawn(process.execPath, ['server.js'], {
      cwd: rootDir,
      env: cleanEnv,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    serverProcess.stdout.on('data', (d) => { serverLogs += d.toString(); });
    serverProcess.stderr.on('data', (d) => { serverLogs += d.toString(); });

    // Wait for server to bind and start
    await wait(3000);
    if (serverProcess.exitCode !== null) {
      throw new Error(`Server exited prematurely with code ${serverProcess.exitCode}: ${serverLogs}`);
    }

    // Test 1: GET /api/health
    const healthRes = await fetch(`http://127.0.0.1:${TEST_PORT}/api/health`);
    const healthData = await healthRes.json();
    if (healthRes.ok && healthData.status === 'healthy') {
      console.log('  ✅ PASS: Server started without .env file on 0.0.0.0 and returned healthy status');
    } else {
      throw new Error(`Health check failed: ${JSON.stringify(healthData)}`);
    }

    // Test 2: GET / (Main Application HTML)
    const pageRes = await fetch(`http://127.0.0.1:${TEST_PORT}/`);
    const pageHtml = await pageRes.text();
    if (pageRes.ok && pageHtml.includes('KaryaVaani')) {
      console.log('  ✅ PASS: Main KaryaVaani SPA interface is accessible via configured port');
    } else {
      throw new Error('Main page failed to load');
    }

    // Test 3: GET /api/categories (Database works out of the box with native SQLite)
    const catRes = await fetch(`http://127.0.0.1:${TEST_PORT}/api/categories`);
    const catData = await catRes.json();
    if (catRes.ok && catData.categories?.length === 12) {
      console.log('  ✅ PASS: Native SQLite database initialized and returned 12 universal categories');
    } else {
      throw new Error('Categories fetch failed');
    }

    // Test 4: POST /api/conversations (Conversation creation without keys)
    const convRes = await fetch(`http://127.0.0.1:${TEST_PORT}/api/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category_id: 'civic', language: 'Telugu' })
    });
    const convData = await convRes.json();
    if (convRes.ok && convData.conversation?.id) {
      console.log('  ✅ PASS: New conversation started in SQLite without authentication credentials');
    } else {
      throw new Error('Conversation start failed');
    }

    // Test 5: POST /api/conversations/:id/messages (Local Indic Reasoning Engine fallback)
    const convId = convData.conversation.id;
    const msgRes = await fetch(`http://127.0.0.1:${TEST_PORT}/api/conversations/${convId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: 'మా వీధిలో స్ట్రీట్‌లైట్ పని చేయడం లేదు', input_type: 'voice' })
    });
    const msgData = await msgRes.json();
    if (msgRes.ok && msgData.replyText) {
      console.log('  ✅ PASS: Indic reasoning engine handled Telugu message and prompted clarification without API key');
    } else {
      throw new Error('Indic engine processing failed');
    }

    // Test 6: POST /api/voice/transcribe (Missing AI key returns friendly message)
    const transcribeRes = await fetch(`http://127.0.0.1:${TEST_PORT}/api/voice/transcribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audioBase64: 'UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA' })
    });
    const transcribeData = await transcribeRes.json();
    if (transcribeRes.status === 503 && transcribeData.message && transcribeData.message.includes('AI service configuration is missing')) {
      console.log('  ✅ PASS: Missing AI key returned friendly message: "' + transcribeData.message + '"');
    } else {
      throw new Error(`Expected 503 with friendly missing key message, got: ${JSON.stringify(transcribeData)}`);
    }

    console.log('================================================================');
    console.log('🎉 ALL ZERO-CONFIG TESTS PASSED: Application runs safely with 0 keys!');
    console.log('================================================================');

  } catch (err) {
    console.error('❌ Test failed:', err.message);
    if (serverProcess && serverLogs) {
      console.error('Server logs:\n', serverLogs);
    }
    process.exitCode = 1;
  } finally {
    if (serverProcess) {
      serverProcess.kill();
    }
    if (backedUp && fs.existsSync(envBackupPath)) {
      fs.renameSync(envBackupPath, envPath);
      console.log('📁 Restored original .env file.');
    }
  }
}

runZeroConfigTest();
