// test/test-languages.js
const assert = require('assert');
const fs = require('fs');

// Read translations.js
const code = fs.readFileSync('translations.js', 'utf8');

// Evaluate in sandbox
const sandbox = { window: {}, localStorage: { setItem: () => {}, getItem: () => 'English' }, document: { documentElement: {} } };
const fn = new Function('window', 'localStorage', 'document', code);
fn(sandbox.window, sandbox.localStorage, sandbox.document);

const TRANSLATIONS = sandbox.window.TRANSLATIONS;
assert.ok(TRANSLATIONS, 'TRANSLATIONS should exist');

const languages = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Bengali', 'Marathi'];

// Regexes
const devanagariRegex = /[\u0900-\u097F]/;
const latinRegex = /[a-zA-Z]/;

console.log('--- Testing Language Purity ---');

// 1. English purity: No Devanagari or other Indic scripts
let engDevanagariMatches = 0;
for (const [id, val] of Object.entries(TRANSLATIONS.English.strings)) {
  if (devanagariRegex.test(val)) {
    console.error(`❌ English string [${id}] contains Devanagari: "${val}"`);
    engDevanagariMatches++;
  }
}
if (engDevanagariMatches === 0) {
  console.log('✅ PASS: English translation has 0 Devanagari / mixed characters.');
} else {
  console.error(`❌ FAIL: English has ${engDevanagariMatches} mixed Devanagari characters.`);
}

// 2. Hindi purity: No English words (except HTML tags/attributes/numbers/currencies)
let hindiLatinMatches = 0;
for (const [id, val] of Object.entries(TRANSLATIONS.Hindi.strings)) {
  // Strip HTML tags like <span>, <svg>, <path>, <b>
  const stripped = val.replace(/<[^>]+>/g, '')
                      .replace(/ISO \d+-\d+/g, '') // ISO standard spec
                      .replace(/₹/g, '');
  // Check if any English letters remain
  const englishWords = stripped.match(/[a-zA-Z]+/g);
  if (englishWords && englishWords.length > 0) {
    console.error(`❌ Hindi string [${id}] contains English words:`, englishWords, `in: "${val}"`);
    hindiLatinMatches++;
  }
}
if (hindiLatinMatches === 0) {
  console.log('✅ PASS: Hindi translation has 0 foreign English words.');
} else {
  console.error(`❌ FAIL: Hindi has ${hindiLatinMatches} English words.`);
}

// 3. Verify all 8 languages have full key coverage
const englishKeys = Object.keys(TRANSLATIONS.English.strings);
for (const lang of languages) {
  const dict = TRANSLATIONS[lang];
  assert.ok(dict, `Language ${lang} must exist`);
  const missing = englishKeys.filter(k => !(k in dict.strings));
  if (missing.length === 0) {
    console.log(`✅ PASS: ${lang} has 100% key coverage (${englishKeys.length}/${englishKeys.length} keys).`);
  } else {
    console.error(`❌ FAIL: ${lang} is missing keys:`, missing);
  }
}

console.log('--- All Language Purity Checks Complete ---');
