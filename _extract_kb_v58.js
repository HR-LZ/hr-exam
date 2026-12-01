// 从 docs/index.html 抽取 XKB / XDEFS，供准确性审计
const fs = require('fs');
const h = fs.readFileSync('C:/Users/SCKFBLZ/WorkBuddy/2026-07-15-15-54-13/docs/index.html', 'utf8');
function grab(name, next) {
  const start = h.indexOf('const ' + name + '=');
  if (start < 0) throw new Error('not found ' + name);
  const from = h.indexOf('=', start) + 1;
  const end = h.indexOf(next, from);
  const raw = h.slice(from, end).trim().replace(/;$/, '');
  return JSON.parse(raw);
}
const XKB = grab('XKB', 'const XDEFS=');
const XDEFS = grab('XDEFS', '\n');
fs.writeFileSync('_kb_v58_audit.json', JSON.stringify({ XKB, XDEFS }, null, 2));
console.log('XKB', XKB.length, 'XDEFS', XDEFS.length);
console.log('XKB chapters', [...new Set(XKB.map(x => x[0]))].join(' / '));
