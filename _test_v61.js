// V61 专项测试：欢迎页移除独立管理员入口 + 管理员统一从已有账号登录
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/docs/index.html', 'utf8');
const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const code = scripts[scripts.length - 1];
const welcome = html.slice(html.indexOf('id="welcomeScreen"'), html.indexOf('<!-- ===== SCREEN 1: REGISTER ====='));
let pass = 0, fail = 0;
function chk(name, ok) { if (ok) { pass++; console.log('  OK  ' + name); } else { fail++; console.log('  FAIL ' + name); } }

console.log('=== 1. 欢迎页入口清理 ===');
chk('欢迎页不含管理员入口文案', !/管理员入口/.test(welcome));
chk('欢迎页不含 linkToAdmin 元素', !/id="linkToAdmin"/.test(welcome) && !/id="linkToAdmin"/.test(html));
chk('欢迎页不含 welcome-admin 样式', !/\.welcome-admin/.test(html));
chk('无 linkToAdmin 事件监听', !/getElementById\('linkToAdmin'\)/.test(code));
chk('保留已有账号登录按钮', /id="linkToLoginFromWelcomeBtn"/.test(welcome) && /已有账号，立即登录/.test(welcome));
chk('保留新用户注册按钮', /id="linkToRegisterFromWelcomeBtn"/.test(welcome));

console.log('=== 2. 管理员统一登录链路 ===');
chk('普通登录含最高管理员本地校验', /if \(phone === ADMIN_PHONE\)[\s\S]{0,200}hash === ADMIN_PASSWORD_HASH/.test(code));
chk('最高管理员登录置 adminMode', /currentUser = \{ phone: ADMIN_PHONE, userName: '管理员', role: 'admin'[\s\S]{0,120}adminMode = true/.test(code));
chk('普通登录识别服务端 admin/subadmin', /isAdmin = \(currentUser\.role === 'admin' \|\| currentUser\.role === 'subadmin'\)/.test(code));
chk('普通登录子管理员开启 adminMode', /if \(isAdmin\) adminMode = true;[\s\S]{0,400}saveAuth\(\);/.test(code));
chk('登录态恢复保留管理员身份', /isAdmin = \(currentUser\.role === 'admin' \|\| currentUser\.role === 'subadmin'\);\s*if \(isAdmin\) adminMode = true;/.test(code));
chk('管理员登录后欢迎页显示进入管理后台', /if \(adminU\) \{\s*quick\.innerHTML = '<button class="btn btn-warning btn-block" id="welcomeEnterAdmin">/.test(code));

console.log('=== 3. 版本标识 ===');
chk('版本历史含 V61', /<span class="version-tag"[^>]*>V61<\/span>/.test(html));
chk('版本历史含 V60', /<span class="version-tag"[^>]*>V60<\/span>/.test(html));

console.log(`\n=== 结果：${pass} PASS / ${fail} FAIL ===`);
process.exit(fail ? 1 : 0);
