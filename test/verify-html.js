// test/verify-html.js
const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');

const openDivs = (html.match(/<div\b/gi) || []).length;
const closeDivs = (html.match(/<\/div>/gi) || []).length;
console.log('Open divs:', openDivs, '| Close divs:', closeDivs, '| Diff:', openDivs - closeDivs);

const openButtons = (html.match(/<button\b/gi) || []).length;
const closeButtons = (html.match(/<\/button>/gi) || []).length;
console.log('Open buttons:', openButtons, '| Close buttons:', closeButtons, '| Diff:', openButtons - closeButtons);

const hasUnwantedNav = html.includes('11-SCREEN DIRECT NAVIGATION BAR') || html.includes('id="scr-btn-1"');
console.log('Has unwanted nav stepper bar:', hasUnwantedNav);

const hasBrokenDaily = html.includes('flex items-stretch gap-2.5 overflow-x-auto scroll-smooth py-1 no-scrollbar select-none');
console.log('Has broken daily unclosed wrapper:', hasBrokenDaily);

console.log('All 12 screens check:');
for (const scr of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
  const hasScreen = html.includes(`id="app-screen-${scr}"`);
  console.log(`  Screen ${scr}:`, hasScreen ? 'Present' : 'MISSING');
}
