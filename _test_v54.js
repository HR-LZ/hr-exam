// V54：从学习页点顶栏「返回管理后台」后版本栏仍隐藏 —— 专项检查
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

console.log('\n=== 1. 统一显隐函数 ===');
chk('定义 syncExamSwitchVisibility', /function syncExamSwitchVisibility\(\)\s*\{/.test(code));
chk('函数内按 adminMode 隐藏版本栏', /syncExamSwitchVisibility[\s\S]{0,200}examSwitchEl\.classList\.toggle\('hidden', !!\(isAdmin && adminMode\)\)/.test(code));
chk('render 调用统一函数', /function render\(\)[\s\S]{0,180}syncExamSwitchVisibility\(\);/.test(code));

console.log('\n=== 2. 管理后台渲染入口同步隐藏 ===');
chk('renderAdminDashboard 调用统一函数', /adminMode = true;\s*syncExamSwitchVisibility\(\);/.test(code));
chk('顶栏返回管理按钮仍走 renderAdminDashboard', /headerAdminBtn'\)\.addEventListener\('click'[\s\S]{0,160}adminMode = true;\s*renderAdminDashboard\(\)/.test(code));
chk('返回学习后版本栏由 render 恢复', /adminMode = false;[\s\S]{0,180}switchTab\('home'\)/.test(code));

console.log('\n=== 3. 版本日志 ===');
chk('新增 V54 条目', /<span class="version-tag"[^>]*>V54<\/span>/.test(html));
chk('V54 说明与实际一致', /返回管理后台.*版本栏重新出现/.test(html));

console.log('\n===== 结果：' + pass + ' PASS / ' + fail + ' FAIL =====');
if (fail > 0) process.exit(1);
