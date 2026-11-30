// V52：进入板块后清理模块 + 账号行「用户管理」入口 —— 专项检查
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

console.log('\n=== 1. 板块模块内不再显示版本切换 ===');
chk('账号列表仅保留本模块', /accountList: \['accountList'\]/.test(code));
chk('注释说明已进入板块', /V52: 已进入板块，不再显示版本切换模块/.test(code));
chk('进入板块时同步当前管理版本', /adminViewVersion = opts\.version; adminMemVersion = opts\.version/.test(code));

console.log('\n=== 2. 账号行「用户管理」入口 ===');
chk('按钮文案为用户管理', /btn btn-outline btn-sm mem-manage[^>]*>👤 用户管理<\/button>/.test(html));
chk('旧「记录」按钮已移除', !/btn btn-outline btn-sm mem-logs/.test(html));
chk('点击用户管理进入账号详情', /document\.querySelectorAll\('\.mem-manage'\)\.forEach/.test(code) && /adminGo\('accountDetail'/.test(code.slice(code.indexOf("querySelectorAll('.mem-manage')"), code.indexOf("querySelectorAll('.mem-manage')") + 400)));
chk('点击按钮阻止行点击冒泡', /e\.stopPropagation\(\);[\s\S]{0,80}adminGo\('accountDetail'/.test(code));
chk('账号详情仍含操作记录细项', /data-detail="logs"/.test(code) && /function adminLoadInlineLogs\(phone\)/.test(code));

console.log('\n=== 3. 版本日志 ===');
chk('新增 V52 条目', /<span class="version-tag"[^>]*>V52<\/span>/.test(html));
chk('V52 说明与实际一致', /进入板块账号模块后只显示本板块账号内容/.test(html) && /「记录」改为「用户管理」/.test(html));

console.log('\n===== 结果：' + pass + ' PASS / ' + fail + ' FAIL =====');
if (fail > 0) process.exit(1);
