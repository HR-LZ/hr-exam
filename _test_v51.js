// V51：后台逐级导航（模块入口 → 模块 → 账号 → 细项）—— 专项检查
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

console.log('\n=== 1. 导航样式与状态 ===');
chk('导航卡片样式', /\.admin-home-grid \{[^}]*grid-template-columns/.test(html) && /\.admin-home-tile \{/.test(html));
chk('面包屑样式', /\.admin-crumb \{/.test(html) && /\.admin-crumb button \{/.test(html));
chk('详情卡与细项按钮样式', /\.admin-detail-card \{/.test(html) && /\.admin-nav-btn \{/.test(html));
chk('导航状态变量', /let adminView = 'home'/.test(code) && /let adminViewVersion = 'hrm3'/.test(code) && /let adminViewPhone = ''/.test(code));
chk('adminGo 统一跳转并回到顶部', /function adminGo\(view, opts\)/.test(code) && /window\.scrollTo\(0, 0\)/.test(code));

console.log('\n=== 2. 首页模块入口 ===');
chk('首页只显示模块卡片', /if \(view === 'home'\)[\s\S]{0,1200}admin-home-grid/.test(code));
chk('付款审核入口', /tile\('payments', '💳', '付款审核'/.test(code));
chk('激活请求入口', /tile\('requests', '🔔', '激活请求'/.test(code));
chk('客服消息入口', /tile\('messages', '💬', '客服消息'/.test(code));
chk('子管理员入口仅最高管理员可见', /if \(isSuper\) nav \+= tile\('subadmins'/.test(code));
chk('账号管理入口仅最高管理员可见', /if \(isSuper\) nav \+= tile\('accounts'/.test(code));
chk('模块数据标识完整', /data-sec="paymentPending"/.test(html) && /data-sec="requests"/.test(html) && /data-sec="messages"/.test(html) && /data-sec="subadmins"/.test(html) && /data-sec="accountList"/.test(html));

console.log('\n=== 3. 账号管理逐级深入 ===');
chk('账号管理分为两个板块入口', /data-ver="hrm3"><div class="ico">🏢/.test(code) && /data-ver="economist"><div class="ico">📈/.test(code));
chk('板块入口点击进入账号列表', /adminGo\(this\.getAttribute\('data-go'\), \{ version: this\.getAttribute\('data-ver'\) \|\| adminMemVersion \}\)/.test(code));
chk('账号行可点击进入详情', /class="request-item account-open" data-phone="/.test(html) && /\.account-open'\)\.forEach/.test(code) && /adminGo\('accountDetail'/.test(code));
chk('账号详情页含用户信息', /👤 账号信息/.test(code) && /手机号/.test(code) && /昵称/.test(code) && /注册编号/.test(code) && /会员状态/.test(code));
chk('详情页细项入口：密码/记录/会话/会员', /data-detail="pwd"/.test(code) && /data-detail="logs"/.test(code) && /data-detail="chat"/.test(code) && /data-detail="membership"/.test(code));
chk('操作记录进入独立模块视图', /adminGo\('accountLogs'/.test(code) && /id="adminInlineLogs"/.test(code) && /function adminLoadInlineLogs\(phone\)/.test(code));
chk('操作记录按时间倒序编号展示', /logs\.sort\(\(a, b\) => \(b\.at \|\| 0\) - \(a\.at \|\| 0\)\)/.test(code) && /'\[' \+ \(i \+ 1\) \+ '\] '/.test(code));
chk('面包屑可逐级返回', /homeCrumb\.concat\(\[/.test(code) && /\{ label: '账号管理', go: 'accounts' \}/.test(code) && /\{ label: adminViewPhone, go: 'accountDetail'/.test(code));

console.log('\n=== 4. 搜索与轮询兼容 ===');
chk('搜索框仅账号列表视图显示', /searchWrap\.classList\.toggle\('hidden', view !== 'accountList'\)/.test(code));
chk('模块内同类信息全部展开', /body\.classList\.remove\('hidden'\)/.test(code) && /V51: 进入模块后同类信息全部展示/.test(code));
chk('细项仍按时间排序编号', /rows\.sort\(function\(a, b\) \{ return parseAdminRowTime\(b\) - parseAdminRowTime\(a\); \}\)/.test(code) && /seq\.textContent = '\[' \+ \(i \+ 1\) \+ '\] '/.test(code));
chk('导航层重绘前先清除', /dash\.querySelector\('\.admin-nav-layer'\)/.test(code) && /old\.parentNode\.removeChild\(old\)/.test(code));
chk('轮询仍在后台模式运行', /adminPollTimer = setInterval\(async function\(\)/.test(code) && /renderAdminDashboard\(\)/.test(code));

console.log('\n=== 5. 版本日志 ===');
chk('新增 V51 条目', /<span class="version-tag"[^>]*>V51<\/span>/.test(html));
chk('V51 说明与实际一致', /管理后台改为逐级导航/.test(html) && /账号管理按「企业HR三级 \/ 中级经济师」分入口/.test(html));

console.log('\n===== 结果：' + pass + ' PASS / ' + fail + ' FAIL =====');
if (fail > 0) process.exit(1);
