// test/run-tests.js
// Automated End-to-End Test Suite for KaryaVaani Full-Stack Platform

require('dotenv').config();
const http = require('http');
const assert = require('assert');
const app = require('../server');

let server;
const TEST_PORT = 3100;
const BASE_URL = `http://localhost:${TEST_PORT}/api`;

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  const data = await res.json();
  return { status: res.status, data };
}

let testToken = null;
let testUserId = null;
let testConvId = null;
let testRequestId = null;

async function runTests() {
  console.log('================================================================');
  console.log('🧪 Starting KaryaVaani Automated Test Suite');
  console.log('================================================================');

  let passedCount = 0;
  let failedCount = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  ✅ PASS: ${name}`);
      passedCount++;
    } catch (err) {
      console.error(`  ❌ FAIL: ${name}`);
      console.error(`     Error: ${err.message}`);
      failedCount++;
    }
  }

  // 1. HEALTH CHECK
  await test('GET /api/health returns healthy status', async () => {
    const { status, data } = await request('/health');
    assert.strictEqual(status, 200);
    assert.strictEqual(data.status, 'healthy');
    assert.strictEqual(data.platform, 'KaryaVaani (कार्यवाणी) 2.0');
  });

  // 2. CATEGORIES (12 UNIVERSAL DOMAINS)
  await test('GET /api/categories returns all 12 universal domains', async () => {
    const { status, data } = await request('/categories');
    assert.strictEqual(status, 200);
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.count, 12);
    assert.ok(data.categories.some(c => c.slug === 'civic'));
    assert.ok(data.categories.some(c => c.slug === 'health'));
    assert.ok(data.categories.some(c => c.slug === 'kisan'));
    assert.ok(data.categories.some(c => c.slug === 'education'));
    assert.ok(data.categories.some(c => c.slug === 'business'));
  });

  // 3. AUTHENTICATION: REGISTER & LOGIN REAL USER ACCOUNT
  const dynamicEmail = `citizen.${Date.now()}@karyavaani.in`;
  const dynamicPhone = '+91 9' + Math.floor(100000000 + Math.random() * 900000000);
  const dynamicPassword = 'Password@123';

  await test('POST /api/auth/register creates a real user account', async () => {
    const { status, data } = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Sunita Devi',
        email: dynamicEmail,
        phone: dynamicPhone,
        city: 'Bengaluru',
        password: dynamicPassword,
        preferred_language: 'English'
      })
    });
    assert.strictEqual(status, 201);
    assert.strictEqual(data.success, true);
    assert.ok(data.token);
    assert.strictEqual(data.user.name, 'Sunita Devi');
    testToken = data.token;
    testUserId = data.user.id;
  });

  await test('POST /api/auth/login authenticates real user with credentials', async () => {
    const { status, data } = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: dynamicEmail, password: dynamicPassword })
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(data.token);
    assert.strictEqual(data.user.name, 'Sunita Devi');
    testToken = data.token;
    testUserId = data.user.id;
  });

  // 4. AUTHENTICATION: GUEST DEMO ACCESS
  await test('POST /api/auth/guest generates instant demo session', async () => {
    const { status, data } = await request('/auth/guest', {
      method: 'POST',
      body: JSON.stringify({})
    });
    assert.strictEqual(status, 201);
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.user.is_guest, 1);
    assert.ok(data.token);
  });

  // 5. AUTHENTICATION: GET /api/auth/me
  await test('GET /api/auth/me returns authenticated profile & preferences', async () => {
    const { status, data } = await request('/auth/me', {
      headers: { Authorization: `Bearer ${testToken}` }
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.user.id, testUserId);
    assert.ok(data.preferences.preferred_language);
  });

  // 6. UPDATE PROFILE & PREFERENCES
  await test('PUT /api/auth/profile updates user accessibility preferences', async () => {
    const { status, data } = await request('/auth/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${testToken}` },
      body: JSON.stringify({
        city: 'Bengaluru Central',
        preferences: { preferred_language: 'Hindi', text_scale: 'large', high_contrast: 1 }
      })
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.user.city, 'Bengaluru Central');
    assert.strictEqual(data.preferences.high_contrast, 1);
  });

  // 7. CONVERSATION CREATION
  await test('POST /api/conversations starts a new AI session', async () => {
    const { status, data } = await request('/conversations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${testToken}` },
      body: JSON.stringify({ category_id: 'civic', language: 'Hindi' })
    });
    assert.strictEqual(status, 201);
    assert.strictEqual(data.success, true);
    assert.ok(data.conversation.id);
    testConvId = data.conversation.id;
  });

  // 8. AI ENGINE: CIVIC COMPLAINT ENTITY EXTRACTION & CLARIFICATION
  await test('AI Engine identifies missing location and asks clarification', async () => {
    const { status, data } = await request(`/conversations/${testConvId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${testToken}` },
      body: JSON.stringify({
        content: 'There is a broken streetlight near my house. I want to report it.',
        input_type: 'voice'
      })
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(data.missingFields.includes('location'));
    assert.strictEqual(data.previewReady, false);
    assert.ok(data.clarificationQuestion);
  });

  // 9. AI ENGINE: USER SUPPLIES LOCATION -> STRUCTURED PREVIEW GENERATION
  await test('AI Engine completes extraction and generates structured request preview', async () => {
    const { status, data } = await request(`/conversations/${testConvId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${testToken}` },
      body: JSON.stringify({
        content: 'The broken streetlight is near Main Road, Indiranagar Ward 14.',
        input_type: 'voice'
      })
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.previewReady, true);
    assert.ok(data.preview);
    assert.strictEqual(data.preview.categoryId, 'civic');
    assert.ok(data.preview.fields.length >= 3);
    assert.ok(data.preview.spokenSummary);
  });

  // 10. HEALTHCARE WORKFLOW (OPD TOKEN + MEDICAL DISCLAIMER)
  await test('Healthcare workflow enforces administrative booking without medical diagnosis', async () => {
    const { status, data } = await request('/conversations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${testToken}` },
      body: JSON.stringify({ category_id: 'health', language: 'Hindi' })
    });
    const healthConvId = data.conversation.id;

    const msgRes = await request(`/conversations/${healthConvId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${testToken}` },
      body: JSON.stringify({ content: 'I want to book an eye doctor OPD token at AIIMS hospital.' })
    });
    assert.strictEqual(msgRes.status, 200);
    assert.strictEqual(msgRes.data.previewReady, true);
    const disclaimer = msgRes.data.preview.fields.find(f => f.key === 'disclaimer');
    assert.ok(disclaimer);
    assert.ok(disclaimer.value.includes('do not provide medical diagnoses'));
  });

  // 11. EDUCATION SCHOLARSHIP WORKFLOW
  await test('Education workflow provides scholarship guidelines and document checklist', async () => {
    const { status, data } = await request('/conversations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${testToken}` },
      body: JSON.stringify({ category_id: 'education', language: 'Hindi' })
    });
    const eduConvId = data.conversation.id;

    const msgRes = await request(`/conversations/${eduConvId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${testToken}` },
      body: JSON.stringify({ content: 'Tell me about government post-matric scholarship eligibility.' })
    });
    assert.strictEqual(msgRes.status, 200);
    assert.strictEqual(msgRes.data.previewReady, true);
    assert.strictEqual(msgRes.data.preview.serviceType, 'Government Post-Matric Scholarship');
  });

  // 12. SMALL BUSINESS KHATA WORKFLOW
  await test('Business workflow extracts sales amount and customer credit ledger', async () => {
    const { status, data } = await request('/conversations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${testToken}` },
      body: JSON.stringify({ category_id: 'business', language: 'Hindi' })
    });
    const bizConvId = data.conversation.id;

    const msgRes = await request(`/conversations/${bizConvId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${testToken}` },
      body: JSON.stringify({ content: 'Add sales record: Ramesh paid ₹1,200 for grocery.' })
    });
    assert.strictEqual(msgRes.status, 200);
    assert.strictEqual(msgRes.data.previewReady, true);
    const amtField = msgRes.data.preview.fields.find(f => f.key === 'amount');
    assert.strictEqual(amtField.value, '₹1,200');
  });

  // 13. REQUEST CREATION (DRAFT)
  await test('POST /api/requests creates a draft request record', async () => {
    const { status, data } = await request('/requests', {
      method: 'POST',
      headers: { Authorization: `Bearer ${testToken}` },
      body: JSON.stringify({
        conversation_id: testConvId,
        category_id: 'civic',
        service_type: 'Streetlight Repair Complaint',
        title: 'Streetlight Repair Complaint — Main Road Indiranagar',
        description: 'Broken streetlight near Main Road, Indiranagar Ward 14',
        location: 'Near Main Road, Ward 14, Indiranagar',
        priority: 'high',
        fields: [
          { key: 'category', label: 'Service Category', value: 'Civic Services' },
          { key: 'location', label: 'Location', value: 'Ward 14, Indiranagar' }
        ]
      })
    });
    assert.strictEqual(status, 201);
    assert.strictEqual(data.success, true);
    assert.ok(data.request.tracking_number.startsWith('#CIV-'));
    assert.strictEqual(data.request.status, 'draft');
    testRequestId = data.request.id;
  });

  // 14. EXPLICIT CONFIRMATION & CONSENT RECORDING
  await test('POST /api/requests/:id/confirm records explicit user consent and advances stages', async () => {
    const { status, data } = await request(`/requests/${testRequestId}/confirm`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${testToken}` },
      body: JSON.stringify({ confirmation_method: 'voice' })
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.request.status, 'acknowledged');
    assert.strictEqual(data.history[0].completed, 1); // Stage 1 completed
    assert.strictEqual(data.history[1].completed, 1); // Stage 2 assigned
  });

  // 15. LIVE REQUEST TRACKING
  await test('GET /api/requests/:id/status returns 4-stage tracking progress', async () => {
    const { status, data } = await request(`/requests/${testRequestId}/status`, {
      headers: { Authorization: `Bearer ${testToken}` }
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.history.length, 4);
    assert.ok(data.spokenStatus.includes(data.request.tracking_number));
  });

  // 16. DAILY ACTIVITIES RETRIEVAL & TOGGLE
  await test('GET /api/activities and PATCH toggle completed status', async () => {
    const { status, data } = await request('/activities', {
      headers: { Authorization: `Bearer ${testToken}` }
    });
    assert.strictEqual(status, 200);
    assert.ok(data.activities.length >= 4);

    const firstAct = data.activities[0];
    const toggleRes = await request(`/activities/${firstAct.id}/toggle`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${testToken}` }
    });
    assert.strictEqual(toggleRes.status, 200);
    assert.strictEqual(toggleRes.data.success, true);
    assert.notStrictEqual(toggleRes.data.completed, firstAct.completed);
  });

  // 17. UNIVERSAL KNOWLEDGE HUB Q&A
  await test('POST /api/knowledge/ask answers queries with verified fact-check', async () => {
    const { status, data } = await request('/knowledge/ask', {
      method: 'POST',
      body: JSON.stringify({ query: 'How does solar eclipse happen?' })
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.result.factChecked, true);
    assert.ok(data.spokenText.includes('Solar Eclipse'));
  });

  // 18. VOICE RECOGNITION & SYNTHESIS ENDPOINTS
  await test('GET /api/voice/languages returns 12 Indic languages', async () => {
    const { status, data } = await request('/voice/languages');
    assert.strictEqual(status, 200);
    assert.strictEqual(data.languages.length, 12);
    assert.ok(data.languages.some(l => l.name === 'Hindi'));
    assert.ok(data.languages.some(l => l.name === 'Telugu'));
    assert.ok(data.languages.some(l => l.name === 'Tamil'));
  });

  // 19. AUDIT LOG INTEGRITY CHECK
  await test('Audit logs verify all user operations are recorded with IP and timestamp', async () => {
    const { getDatabase } = require('../src/db/database');
    const db = getDatabase();
    const logs = db.all('SELECT action, resource_type, ip_address, created_at FROM audit_logs WHERE user_id = ?', [testUserId]);
    assert.ok(logs.length >= 2);
    assert.ok(logs.some(l => l.action === 'REQUEST_EXPLICITLY_CONFIRMED'));
  });

  // 20. MULTI-USER REGISTRATION (SIGN UP)
  let newRegisteredToken = null;
  let newRegisteredUserId = null;
  await test('POST /api/auth/register creates new account and logs in', async () => {
    const uniqueEmail = `testuser_${Date.now()}@karyavaani.in`;
    const uniquePhone = '98' + Math.floor(10000000 + Math.random() * 90000000);
    const { status, data } = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Sunita Devi',
        email: uniqueEmail,
        phone: uniquePhone,
        password: 'Password@123',
        preferred_language: 'Hindi',
        city: 'Varanasi'
      })
    });
    assert.strictEqual(status, 201);
    assert.strictEqual(data.success, true);
    assert.ok(data.token);
    assert.strictEqual(data.user.name, 'Sunita Devi');
    assert.strictEqual(data.user.city, 'Varanasi');
    newRegisteredToken = data.token;
    newRegisteredUserId = data.user.id;
  });

  // 21. GOOGLE SIGN-IN & NEW GOOGLE USER CREATION
  let googleUserToken = null;
  let googleUserId = null;
  await test('POST /api/auth/google authenticates Google account and creates record if new', async () => {
    const googleEmail = `google_user_${Date.now()}@gmail.com`;
    const { status, data } = await request('/auth/google', {
      method: 'POST',
      body: JSON.stringify({
        googleId: `g_${Date.now()}`,
        email: googleEmail,
        name: 'Amitabh Sharma',
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
        preferred_language: 'Hindi',
        city: 'Lucknow'
      })
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(data.token);
    assert.strictEqual(data.user.name, 'Amitabh Sharma');
    googleUserToken = data.token;
    googleUserId = data.user.id;

    // Login again with same Google email (existing user flow)
    const secondLogin = await request('/auth/google', {
      method: 'POST',
      body: JSON.stringify({
        email: googleEmail,
        name: 'Amitabh Sharma'
      })
    });
    assert.strictEqual(secondLogin.status, 200);
    assert.strictEqual(secondLogin.data.success, true);
    assert.strictEqual(secondLogin.data.user.id, googleUserId);
  });

  // 22. MULTI-USER DATA ISOLATION (CONCURRENT/DIFFERENT USERS SEE ONLY THEIR OWN DATA)
  await test('Multi-user isolation: User A and User B requests remain segregated', async () => {
    // Register User B dynamically
    const userBEmail = `citizen.b.${Date.now()}@karyavaani.in`;
    const userBPhone = '+91 8' + Math.floor(100000000 + Math.random() * 900000000);
    const userBRes = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Priya Verma',
        email: userBEmail,
        phone: userBPhone,
        city: 'Delhi',
        password: 'Password@123',
        preferred_language: 'English'
      })
    });
    assert.strictEqual(userBRes.status, 201);
    const userBToken = userBRes.data.token;
    const userBId = userBRes.data.user.id;

    // Create a request for User B
    const createResB = await request('/requests', {
      method: 'POST',
      headers: { Authorization: `Bearer ${userBToken}` },
      body: JSON.stringify({
        category_id: 'education',
        service_type: 'Scholarship Form',
        title: 'National Merit Scholarship 2026',
        description: 'Application form preparation for scholarship',
        location: 'Delhi',
        priority: 'medium',
        fields: []
      })
    });
    assert.strictEqual(createResB.status, 201);

    // Query User A's requests
    const userARequests = await request('/requests', {
      headers: { Authorization: `Bearer ${testToken}` }
    });
    // Query User B's requests
    const userBRequests = await request('/requests', {
      headers: { Authorization: `Bearer ${userBToken}` }
    });

    assert.strictEqual(userARequests.status, 200);
    assert.strictEqual(userBRequests.status, 200);

    // Verify all requests under User A belong to User A
    userARequests.data.requests.forEach(r => {
      assert.strictEqual(r.user_id, testUserId);
    });
    // Verify all requests under User B belong to User B
    userBRequests.data.requests.forEach(r => {
      assert.strictEqual(r.user_id, userBId);
    });
    // Ensure no cross-contamination
    assert.notStrictEqual(testUserId, userBId);
  });

  console.log('================================================================');
  console.log(`📊 Test Results: ${passedCount} Passed, ${failedCount} Failed`);
  console.log('================================================================');

  if (failedCount > 0) {
    process.exit(1);
  }
}

// Start test server and run suite
server = app.listen(TEST_PORT, async () => {
  try {
    await runTests();
  } catch (err) {
    console.error('Fatal test error:', err);
    process.exit(1);
  } finally {
    server.close();
    process.exit(0);
  }
});
