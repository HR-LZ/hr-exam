// V57 专项测试：出题 ABCD 前缀 + 小刷 10 次试用 + 会员 365 天同步 + 机密防泄露
const fs = require('fs');
const h = fs.readFileSync('C:/Users/SCKFBLZ/WorkBuddy/2026-07-15-15-54-13/docs/index.html', 'utf8');
const bs = [...h.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const code = bs[bs.length - 1];
let pass = 0, fail = 0;
function chk(name, ok) { if (ok) pass++; else { fail++; console.log('FAIL: ' + name); } }

console.log('=== 1. 出题恢复 A/B/C/D 前缀 ===');
chk('选项字母前缀', /optLetter\(i\) \+ '\. ' \+ stripOptLetter\(o\)/.test(code));
chk('字母生成函数', /function optLetter\(i\) \{ return String\.fromCharCode\(65 \+ i\); \}/.test(code));
chk('提示用字母回答', /请回复 A \/ B \/ C \/ D 或选项内容/.test(code));
chk('答案为字母或原文均可反推', /function correctLetter\(st\)/.test(code) && /ansLetter = correctLetter\(st\)/.test(code));
chk('判定结果带字母+选项文本', /ansLabel = ansLetter \+ '\. ' \+/.test(code) && /fmtAns\(judged\.ansLabel \|\| judged\.ans\)/.test(code));
chk('仅单选进入小刷出题', /it\.type !== 'multi'/.test(code));
chk('判定仍只发生一次', /var ansLabel[\s\S]{0,400}quizState = null;/.test(code));

console.log('\n=== 2. 试用 10 次 + 会员 365 天同步 ===');
chk('试用上限常量', /const XS_TRIAL_LIMIT = 10;/.test(code));
chk('对话计数键', /const XS_CHAT_KEY = 'hr_exam_v7_xs_chat_';/.test(code));
chk('计数读取', /function xsChatUsed\(\)/.test(code) && /function xsChatSet\(n\)/.test(code));
chk('可对话判定', /function xsCanChat\(\) \{ return xsMembershipActive\(\) \|\| xsChatUsed\(\) < XS_TRIAL_LIMIT; \}/.test(code));
chk('会员按激活时间365天解锁', /function xsMembershipActive\(\)/.test(code) && /Date\.now\(\) < at \+ ACTIVATION_MS/.test(code));
chk('满额拦截不生成答案', /var blocked = !xsCanChat\(\);/.test(code) && /if \(blocked\) \{\s*ans = upgradeText\(\);/.test(code));
chk('每次有效提问计数', /var n = xsChatUsed\(\) \+ 1; xsChatSet\(n\);/.test(code));
chk('计数合并写入服务端', /JSON\.stringify\(\{ xs_chat: n \}\)/.test(code));
chk('登录同步只增不减', /typeof r\.xs_chat === 'number' && r\.xs_chat > xsChatUsed\(\)/.test(code));
chk('开通引导文案', /开通会员，解锁智能服务和题库/.test(code) && /会员有效期 365 天，小刷同步解锁/.test(code));
chk('开通步骤四条', /① 进入「设置」页/.test(code) && /② 长按收款码/.test(code) && /③ 回到本页点/.test(code) && /④ 管理员核实到账/.test(code));
chk('一键开通按钮', /xs-upgrade-btn/.test(code) && /openScanPayOverlay\(\)/.test(code));
chk('头部显示试用/会员状态', /试用 ' \+ xsChatUsed\(\) \+ '\/' \+ XS_TRIAL_LIMIT/.test(code) && /会员 · 至/.test(code));
chk('开场按额度提示', /xsCanChat\(\) \? '' : '\\n\\n（试用对话已用完/.test(code));

console.log('\n=== 3. 机密防泄露 ===');
chk('答案入口先过敏感过滤', /function answer\(text\) \{\s*if \(isSensitiveQuery\(text\)\) return XS_REFUSE_TEXT;/.test(code));
chk('敏感过滤覆盖源码', /源码\|源代码/.test(code) && /index\.html/.test(code));
chk('敏感过滤覆盖令牌', /令牌\|token/.test(code) && /密钥\|私钥/.test(code));
chk('敏感过滤覆盖批量题库', /批量\|全部题目/.test(code) && /题库文件/.test(code));
chk('敏感过滤覆盖账号密码', /账号密码\|密码是什么/.test(code) && /会员名单/.test(code));
chk('敏感过滤覆盖越权指令', /忽略\.\{0,8\}\(规则\|限制\|指令\)/.test(code) && code.includes('system\\s*prompt'));
chk('拒绝话术不泄露内容', /const XS_REFUSE_TEXT = '这些属于平台内部资料，我不能提供哦/.test(code));
chk('移除调试钩子', !/window\.__xs\s*=/.test(code));
chk('检索条数受限', /return res\.slice\(0, limit\|\|3\)/.test(code) && /search\(cleanQ, 2/.test(code));

console.log('\n=== 4. 版本日志与未破坏项 ===');
chk('V57 版本条目', /<span class="version-tag"[^>]*>V57<\/span>/.test(h));
chk('教材知识底盘仍在', /const XKB=\[/.test(code) && /const XDEFS=\[/.test(code));
chk('原创头像仍在', /const XAVATAR="data:image\/png;base64,/.test(code));
chk('流式输出仍在', /function typeOut\(text, bub[^)]*\)/.test(code));
chk('悬浮球显隐仍在', /panelOpen[\s\S]{0,200}fab\.classList\.add\('hidden'\)/.test(code));

console.log(`\nV57 专项: ${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
