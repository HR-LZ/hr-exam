// V53：模块底部返回按钮 + 管理界面隐藏版本栏 + 切换版本保持登录 —— 专项检查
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

console.log('\n=== 1. 模块底部返回按钮 ===');
chk('返回按钮样式存在', /\.admin-back-bottom \{/.test(html) && /\.admin-back-bottom:hover/.test(html));
chk('非首页显示返回按钮', /if \(view !== 'home'\)[\s\S]{0,900}backMap/.test(code));
chk('返回目标映射完整', /payments: 'home', requests: 'home', messages: 'home', subadmins: 'home', accounts: 'home'/.test(code) && /accountList: 'accounts', accountDetail: 'accountList', accountLogs: 'accountDetail'/.test(code));
chk('返回按钮插在底部按钮之上', /insertBefore\(backBtn, backAnchor\)/.test(code) && /getElementById\('btnAdminBackToPractice'\)/.test(code));
chk('返回携带版本与手机参数', /if \(target === 'accountList' \|\| target === 'accountDetail'\) opts\.version/.test(code) && /if \(target === 'accountDetail'\) opts\.phone/.test(code));

console.log('\n=== 2. 管理界面隐藏版本栏 ===');
chk('render 中按 adminMode 切换版本栏', /examSwitchEl\.classList\.toggle\('hidden', !!\(isAdmin && adminMode\)\)/.test(code));
chk('版本栏元素是 examSwitch', /getElementById\('examSwitch'\)/.test(code));

console.log('\n=== 3. 切换版本保持登录 ===');
chk('切换版本记录登录态来源', /window\._switchVersionFromApp = !!currentUser/.test(code));
chk('选版本后带登录态返回', /window\._switchVersionFromApp && currentUser[\s\S]{0,120}enterApp\(\)/.test(code));
chk('返回后清除标志', /window\._switchVersionFromApp = false;\s*enterApp\(\)/.test(code));

console.log('\n=== 4. 版本日志 ===');
chk('新增 V53 条目', /<span class="version-tag"[^>]*>V53<\/span>/.test(html));
chk('V53 说明与实际一致', /各模块底部新增「返回上一级」/.test(html) && /切换版本后直接带登录状态返回原界面/.test(html));

console.log('\n===== 结果：' + pass + ' PASS / ' + fail + ' FAIL =====');
if (fail > 0) process.exit(1);
