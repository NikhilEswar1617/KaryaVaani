// test/test-general-assistant.js
// Verification of KaryaVaani General-Purpose Conversational Assistant & Capability Routing

const assert = require('assert');

const BASE_URL = 'http://localhost:3000/api';

async function run() {
  console.log('================================================================');
  console.log('🧪 Testing KaryaVaani General-Purpose Conversational Voice AI');
  console.log('================================================================');

  let passed = 0;
  let failed = 0;

  async function check(name, fn) {
    try {
      await fn();
      console.log(`  ✅ PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ❌ FAIL: ${name} ->`, err.message);
      failed++;
    }
  }

  // 1. Authenticate guest user
  const guestRes = await fetch(`${BASE_URL}/auth/guest`, { method: 'POST' });
  const guestData = await guestRes.json();
  assert.ok(guestData.token, 'Guest token must be present');
  const token = guestData.token;
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  // 2. Start General Conversation session (category_id = 'general')
  const convRes = await fetch(`${BASE_URL}/conversations`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ category_id: 'general', language: 'English' })
  });
  const convData = await convRes.json();
  assert.strictEqual(convData.success, true);
  const convId = convData.conversation.id;

  // TEST 1: General Knowledge
  await check('General Knowledge: First President of India (Capability A)', async () => {
    const res = await fetch(`${BASE_URL}/conversations/${convId}/messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ content: 'Who was the first President of India?' })
    });
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.previewReady, false, 'General question must NOT create draft preview');
    assert.ok(data.replyText, 'Must have replyText');
    assert.ok(
      data.replyText.toLowerCase().includes('rajendra') || data.replyText.toLowerCase().includes('prasad') || data.source === 'offline_fallback',
      'Should mention Rajendra Prasad or polite fallback'
    );
    assert.ok(!data.missingFields || data.missingFields.length === 0, 'Must NOT demand location');
  });

  // TEST 2: Educational Explanation
  await check('Education: Photosynthesis explanation (Capability A)', async () => {
    const res = await fetch(`${BASE_URL}/conversations/${convId}/messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ content: 'Explain photosynthesis in simple terms.' })
    });
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.previewReady, false, 'Must NOT create draft preview');
    assert.ok(data.replyText, 'Must have replyText');
    assert.ok(!data.replyText.toLowerCase().includes('street'), 'Must NOT ask for street name');
  });

  // TEST 3: Programming / Coding
  await check('Programming: let vs const vs var in JavaScript (Capability A)', async () => {
    const res = await fetch(`${BASE_URL}/conversations/${convId}/messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ content: 'What is the difference between let, const, and var in JavaScript?' })
    });
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.previewReady, false, 'Coding question must NOT create draft preview');
    assert.ok(data.replyText, 'Must have replyText');
    assert.ok(!data.replyText.toLowerCase().includes('landmark'), 'Must NOT demand landmark');
  });

  // TEST 4: Multi-Turn Context Retention & Follow-up
  await check('Multi-turn Context: Follow-up question "Give an example"', async () => {
    // Turn 1
    await fetch(`${BASE_URL}/conversations/${convId}/messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ content: 'Explain gravity.' })
    });

    // Turn 2: Follow-up
    const res = await fetch(`${BASE_URL}/conversations/${convId}/messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ content: 'Give a real-life example of that.' })
    });
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.previewReady, false, 'Follow-up must not trigger complaint');
    assert.ok(data.replyText, 'Must have replyText');
  });

  // TEST 5: Telugu General Conversation
  await check('Telugu General Conversation: Python explanation in Telugu', async () => {
    const teluguConvRes = await fetch(`${BASE_URL}/conversations`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ category_id: 'general', language: 'Telugu' })
    });
    const teluguConv = await teluguConvRes.json();

    const res = await fetch(`${BASE_URL}/conversations/${teluguConv.conversation.id}/messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ content: 'నమస్కారం, పైథాన్ ప్రోగ్రామింగ్ అంటే ఏమిటి?' })
    });
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.previewReady, false, 'General question in Telugu must NOT create draft preview');
    assert.ok(data.replyText, 'Must have replyText');
  });

  // TEST 6: Capability B Preserved (Civic Complaint Flow)
  await check('Capability B Preserved: Civic complaint demands location then builds preview', async () => {
    const civicConvRes = await fetch(`${BASE_URL}/conversations`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ category_id: 'civic', language: 'English' })
    });
    const civicConv = await civicConvRes.json();

    // Turn 1: Missing location
    const turn1Res = await fetch(`${BASE_URL}/conversations/${civicConv.conversation.id}/messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ content: 'There is a broken streetlight near my house. I want to report it.' })
    });
    const turn1Data = await turn1Res.json();
    assert.strictEqual(turn1Data.success, true);
    assert.strictEqual(turn1Data.previewReady, false, 'Turn 1 must ask for location');
    assert.ok(turn1Data.missingFields && turn1Data.missingFields.includes('location'), 'Must identify missing location');

    // Turn 2: User provides location
    const turn2Res = await fetch(`${BASE_URL}/conversations/${civicConv.conversation.id}/messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ content: 'It is at Gandhi Nagar Main Road near the temple.' })
    });
    const turn2Data = await turn2Res.json();
    assert.strictEqual(turn2Data.success, true);
    assert.strictEqual(turn2Data.previewReady, true, 'Turn 2 must prepare structured draft preview');
    assert.ok(turn2Data.preview, 'Must contain preview payload');
    assert.ok(turn2Data.preview.title, 'Must contain preview title');
  });

  console.log('================================================================');
  console.log(`📊 General Assistant Test Results: ${passed} Passed, ${failed} Failed`);
  console.log('================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

run().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
