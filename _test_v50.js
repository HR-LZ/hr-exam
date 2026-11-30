// V50：通知点击/改密、后台折叠搜索、账号操作记录 —— 回归检查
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

console.log('\n=== 1. 通知列表可点击与滚动条 ===');
chk('通知列表自定义滚动条', /\.notif-dropdown-list \{[^}]*overflow-y: auto[^}]*scrollbar-color/.test(html) && /\.notif-dropdown-list::-webkit-scrollbar-thumb/.test(html));
chk('通知项鼠标样式为可点击', /\.notif-item \{[^}]*cursor: pointer/.test(html));
chk('管理员会话全部列出（含已读）', /getConversationsForAdmin\(\)\.forEach\(c =>/.test(code) && !/if \(c\.unread > 0\)[\s\S]{0,120}msgItems\.push/.test(code));
chk('通知项点击打开聊天', /list\.onclick = function\(e\)/.test(code) && /openChat\(isAdmin \? \(p \|\| null\) : null\)/.test(code));
chk('消息项带kind标记可被点击', (code.match(/type: 'msg', kind: 'msg'/g) || []).length === 2);
chk('旧通知从文本提取手机号', /phoneMatch \? phoneMatch\[0\]/.test(code));
chk('打开通知不再清掉消息未读', !/markMessagesRead\(phone, isAdmin\);[\s\S]{0,80}updateBadge\(\);/.test(code.slice(code.indexOf('function showNotifications'), code.indexOf('function markNotificationsRead') + 500)));
chk('全部已读不关闭下拉', !/markMessagesRead\(phone, isAdmin\);[\s\S]{0,120}classList\.remove\('show'\)/.test(code));

console.log('\n=== 2. 重置密码通知直改密 ===');
chk('申请通知带结构化账号编号', /addNotification\('admin', 'reset_request'[\s\S]{0,160}\{ phone: phone, regNo: regNo \|\| '' \}/.test(code));
chk('服务端核对账号与编号', /accountFound: !!acc/.test(code) && /regNoMatch:/.test(code) && /actualRegNo:/.test(code));
chk('通知显示账号编号与匹配结果', /账号：' \+ target \+ ' · 编号：'/.test(code) && /编号匹配/.test(code) && /未匹配到账号/.test(code));
chk('通知内有改密按钮', /data-act="reset-pwd"/.test(code) && /notif-action/.test(html));
chk('改密调用管理员接口并校验密码长度', /apiPut\('\/api\/admin\/accounts\/' \+ encodeURIComponent\(p\)/.test(code) && /np\.length < 6/.test(code));
chk('改密成功提示', /密码已修改，请通知学员使用新密码登录/.test(code));

console.log('\n=== 3. 后台模块折叠 / 排序 / 搜索 ===');
chk('后台搜索框存在', /id="adminSearch"/.test(html) && /搜索手机号 \/ 注册编号 \/ 昵称 \/ 微信号/.test(html));
chk('模块默认折叠', /body\.className = 'admin-module-body'/.test(code) && /body\.classList\.toggle\('hidden', !open\)/.test(code));
chk('导航状态跨轮询保留（V51 改为逐级导航）', /let adminView = 'home'/.test(code) && /let adminViewVersion = 'hrm3'/.test(code) && /let adminViewPhone = ''/.test(code));
chk('细项按时间倒序并编序号', /rows\.sort\(function\(a, b\) \{ return parseAdminRowTime\(b\) - parseAdminRowTime\(a\); \}\)/.test(code) && /seq\.textContent = '\[' \+ \(i \+ 1\) \+ '\] '/.test(code));
chk('搜索过滤细项并自动展开命中模块', /function applyAdminSearch\(\)/.test(code) && /row\.style\.display = ok \? '' : 'none'/.test(code) && /body\.classList\.toggle\('hidden', !open\)/.test(code));
chk('搜索词跨轮询保留', /adminSearchTerm = this\.value/.test(code) && /'adminSearch','subPhone'/.test(code));

console.log('\n=== 4. 账号全量操作记录 ===');
chk('操作记录数据结构', /account_logs: \[\]/.test(code) && /function logAccount\(db, phone, type, detail\)/.test(code));
chk('注册打点', /logAccount\(db, phone, 'register'/.test(code));
chk('自助重置与管理员改密打点', /logAccount\(db, phone, 'password_reset'/.test(code) && /logAccount\(db, phone, 'password_change_admin'/.test(code));
chk('发消息与重置申请打点', /logAccount\(db, body\.fromPhone, 'message_send'/.test(code) && /logAccount\(db, body\.fromPhone, 'reset_request'/.test(code));
chk('会员与付款操作打点', /logAccount\(db, body\.phone, 'membership_activate'/.test(code) && /logAccount\(db, c\.phone, body\.status/.test(code));
chk('记录查询路由', /path === '\/api\/account-logs'/.test(code) && /logs\.filter\(l => l\.phone === p\)/.test(code));
chk('管理端账号记录入口（V52 改为用户管理进详情）', /class="btn btn-outline btn-sm mem-manage"/.test(html) && /id="accountLogsOverlay"/.test(html) && /async function showAccountLogs\(phone\)/.test(code));
chk('记录按时间倒序编号展示', /logs\.sort\(\(a, b\) => \(b\.at \|\| 0\) - \(a\.at \|\| 0\)\)/.test(code) && /'\[' \+ \(i \+ 1\) \+ '\] '/.test(code));

console.log('\n=== 5. 版本日志 ===');
chk('新增 V50 条目', /<span class="version-tag"[^>]*>V50<\/span>/.test(html));
chk('V50 说明与实际一致', /每条可直接点击弹出聊天窗口/.test(html) && /账号保留从注册起的全量操作记录/.test(html));

console.log('\n===== 结果：' + pass + ' PASS / ' + fail + ' FAIL =====');
if (fail > 0) process.exit(1);
