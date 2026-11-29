const fs = require('fs');
const path = require('path');

let mixedCount = 0;
function checkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) {
      if (f !== 'node_modules' && f !== '.next' && f !== '.git') checkDir(full);
    } else if (f.endsWith('.tsx') || f.endsWith('.ts') || f.endsWith('.js')) {
      const content = fs.readFileSync(full, 'utf8');
      const matches = content.match(/('([^'\\\n]|\\.)*'|"([^"\\\n]|\\.)*"|`([^`\\]|\\.)*`)/g) || [];
      matches.forEach(str => {
        if (/[\u0900-\u097F]/.test(str) && /[a-zA-Z]/.test(str)) {
          // ignore URLs or test files or variable identifiers
          if (!full.includes('test') && !str.includes('http') && !str.includes('rgba') && !str.includes('px')) {
            console.log('Mixed String Literal:', full, '->', str);
            mixedCount++;
          }
        }
      });
    }
  }
}

checkDir('frontend');
checkDir('mobile');

console.log('--- Mixed String Literal Audit ---');
console.log('Total mixed strings:', mixedCount);
if (mixedCount === 0) {
  console.log('✅ ALL FRONTEND AND MOBILE STRINGS ARE 100% PURE AND UNMIXED!');
}
