// V55：小刷 AI 学习助手 —— 专项检查
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, 'docs/index.html'), 'utf8');
const blocks = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const code = blocks[blocks.length - 1];
let pass = 0, fail = 0;
function chk(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS', name); }
  else { fail++; console.log('  FAIL', name, extra !== undefined ? JSON.stringify(extra) : ''); }
}

console.log('\n=== 1. UI 结构 ===');
chk('悬浮球与面板 DOM', /id="xsFab"/.test(html) && /id="xsPanel"/.test(html) && /id="xsMsgs"/.test(html) && /id="xsInput"/.test(html));
chk('小刷名称与头像', /xs-fab-label">小刷/.test(html) && /xs-head-title">小刷/.test(html));
chk('快捷问题区', /id="xsQuick"/.test(html));
chk('流式打字样式', /\.xs-typing::after/.test(html) && /@keyframes xsBlink/.test(html));
chk('主题自适应（用 CSS 变量）', /\.xs-fab \{[\s\S]*?background: var\(--grad-primary\)/.test(html));
chk('悬浮球 z-index 低于全屏遮罩', /\.xs-fab \{[\s\S]*?z-index: 500/.test(html));

console.log('\n=== 2. 知识库 ===');
chk('知识库汇总全部题库', /add\(EXAM_REGISTRY\.hrm3[\s\S]*?add\(EXAM_REGISTRY\.economist_base/.test(code));
chk('中文 2-gram 检索', /function grams\(s\)/.test(code) && /function search\(query, limit/.test(code));
chk('打分函数', /function scoreItem\(qg, it\)/.test(code));

console.log('\n=== 3. 意图识别 ===');
chk('五种意图', /function classify\(text\)/.test(code) && /'current'/.test(code) && /'quiz'/.test(code) && /'summary'/.test(code) && /'concept'/.test(code) && /'answer'/.test(code));
chk('当前题目上下文读取', /function currentQuestionText\(\)/.test(code) && /querySelectorAll\('\.q-text'\)/.test(code));
chk('各意图回答分支', /intent === 'current'/.test(code) && /intent === 'quiz'/.test(code) && /intent === 'summary'/.test(code));

console.log('\n=== 4. 对话交互 ===');
// V57 给 typeOut 增加可选完成回调（用于开通按钮），签名不再严格等于 (text, bub)
chk('流式输出', /function typeOut\(text, bub[^)]*\)/.test(code) && /setInterval/.test(code));
chk('停止生成', /if \(typy?ing\)?\s*\{?\s*clearInterval\(typeTimer\)/.test(code));
chk('回车发送', /e\.key\s*===\s*'Enter'\s*&&\s*!e\.shiftKey/.test(code));
chk('进入应用才显示悬浮球', /getElementById\('mainApp'\)[\s\S]{0,450}fab\.classList\.remove\('hidden'\)/.test(code) && /welcome\.classList\.contains\('hidden'\)/.test(code));
chk('面板展开时悬浮球保持隐藏', /panelOpen[\s\S]{0,200}fab\.classList\.add\('hidden'\)/.test(code));
chk('DOMContentLoaded 后初始化', /DOMContentLoaded", initXiaoShua/.test(code));
// V57 起为防题库批量导出，已移除调试钩子
chk('不暴露调试接口 __xs', !/window\.__xs\s*=/.test(code));

console.log('\n=== 5. 版本日志 ===');
chk('新增 V55 条目', /<span class="version-tag"[^>]*>V55<\/span>/.test(html) || /V55/.test(html));

console.log('\n===== 结果：' + pass + ' PASS / ' + fail + ' FAIL =====');
if (fail > 0) process.exit(1);
