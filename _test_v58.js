// V58 专项：知识校对 + 检索智能化
const fs = require('fs');
const BASE = 'C:/Users/SCKFBLZ/WorkBuddy/2026-07-15-15-54-13/';
const h = fs.readFileSync(BASE + 'docs/index.html', 'utf8');
const bs = [...h.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const code = bs[bs.length - 1];
const kb = JSON.parse(fs.readFileSync(BASE + '_kb_v58_fixed.json', 'utf8'));
let pass = 0, fail = 0;
function chk(name, ok) { if (ok) pass++; else { fail++; console.log('FAIL: ' + name); } }
const defs = {};
kb.XDEFS.forEach(x => { defs[x[0]] = x[1]; });

console.log('=== 1. 知识库纠错 ===');
chk('V58 版本条目', /<span class="version-tag"[^>]*>V58<\/span>/.test(h));
chk('XKB 空占位条目已清理', kb.XKB.length === 70 && !kb.XKB.some(x => !x[2] || x[2] === '-') && !kb.XKB.some(x => /协调。尽管/.test(x[2])));
chk('术语粘连已拆分', ['产品组合的宽度','产品组合的长度','产品组合的深度','产品组合的关联性','向下延伸','品牌名称','品牌标志','股东财富最大化目标','人力资源开发对象第三层次'].every(t => !!defs[t]));
chk('劳动法定义已纠正', /调整劳动关系以及与劳动关系密切联系的其他社会关系的法律规范的总称/.test(defs['劳动法'] || '') && !/法律学科中的一个亚学科/.test(defs['劳动法'] || ''));
chk('劳动法律关系客体正确', /劳动者的劳动行为/.test(defs['劳动法律关系的客体'] || ''));
chk('大数据量级正确', /1ZB=1024EB、1YB=1024ZB/.test(defs['大数据'] || '') && !/230TB/.test(defs['大数据'] || ''));
chk('大数据特征完整', /结构化、半结构化和非结构化/.test(defs['大数据'] || ''));
chk('劳动法基本原则权威表述', /具有指导性、普遍性、稳定性和权威性/.test(defs['劳动法的基本原则'] || ''));
chk('程序公平与互动公平区分', !!defs['程序公平'] && !!defs['互动公平']);
const allText = JSON.stringify(kb);
chk('OCR 错字已清除', !/自已|儿个|考愿|无其是|我出|间题|市实|被此|自标|解部和生理/.test(allText));
chk('页眉杂字已清除', !/企业人力资源管理师币基础知识|基础知识第三章现代企业管理|128基础知识/.test(allText));
chk('章节归属修正', kb.XKB.filter(x => ['企业人力资源管理的概念和作用','企业人力资源管理原理和职能','人力资源管理的三大基石和两种技术'].indexOf(x[2]) >= 0).every(x => x[0] === '人力资源开发与管理'));

console.log('\n=== 2. 检索智能化 ===');
chk('问题归一化函数', /function normQuery\(s\)/.test(code));
chk('问法词剥离', /请解释一下\|请讲讲\|请说说\|什么是/.test(code) || /什么是\|什么叫/.test(code));
chk('同义说法映射', /劳动法原则','劳动法基本原则/.test(code) && /劳参率','劳动力参与率/.test(code));
chk('检索使用归一化', /var qg = grams\(normQuery\(query\)\), res = \[\];/.test(code));
chk('术语精确命中加权', /it\.term\.indexOf\(q\)>=0 \|\| q\.indexOf\(it\.term\)>=0/.test(code));
chk('低置信评分函数', /function bestScore\(query, filter\)/.test(code));
chk('低置信兜底文案', /没找到足够准确的教材依据/.test(code) && /conf < 0\.2/.test(code));
chk('重复术语去重', /defHits = \[defHits\[0\]\];/.test(code));
chk('对比式回答分支', /V58：概念对比题/.test(code) && /的区别\\n\\n/.test(code));
chk('对比分别给定义', /hit = search\(p, 1, function\(it\)\{ return it\.kind==='def'; \}\)/.test(code));
chk('机密防护仍在', /if \(isSensitiveQuery\(text\)\) return XS_REFUSE_TEXT;/.test(code));
chk('试用额度仍在', /const XS_TRIAL_LIMIT = 10;/.test(code) && !/window\.__xs\s*=/.test(code));

console.log(`\nV58 专项: ${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
