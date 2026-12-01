// V59 专项测试：小刷对话历史持久化 + 学习要点全量归纳
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/docs/index.html', 'utf8');
const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const code = scripts[scripts.length - 1];
let pass = 0, fail = 0;
function chk(name, ok) { if (ok) { pass++; console.log('  OK  ' + name); } else { fail++; console.log('  FAIL ' + name); } }

console.log('=== 1. 对话历史持久化 ===');
chk('历史 key 按手机号隔离', /function histKey\(\) \{ return 'hr_exam_v8_xs_history_' \+ \(xsChatPhone\(\) \|\| 'guest'\)/.test(code));
chk('保存历史序列化气泡文本', /function saveHistory\(\)[\s\S]{0,1200}querySelectorAll\('\.xs-msg'\)[\s\S]{0,1200}localStorage\.setItem\(histKey\(\), JSON\.stringify\(arr\)\)/.test(code));
chk('历史加载函数', /function loadHistory\(\)[\s\S]{0,200}JSON\.parse\(localStorage\.getItem\(histKey\(\)\)/.test(code));
chk('打开面板检测账号切换重载历史', /if \(\(xsChatPhone\(\) \|\| 'guest'\) !== lastHistPhone\) renderHistory\(\)/.test(code));
chk('进入时恢复历史', /renderHistory\(\); renderQuick\(\); updateHead\(\);/.test(code));
chk('用户发言后立即保存', /addMsg\('user',text\); input\.value=''; saveHistory\(\)/.test(code));
chk('机器人回复完成后保存', /typing=false; changeSend\(\); saveHistory\(\); if \(typeof onDone/.test(code));
chk('清空按钮删除本机历史', /localStorage\.removeItem\(histKey\(\)\)/.test(code));
chk('历史条数上限60', /if \(arr\.length > 60\) arr = arr\.slice\(-60\)/.test(code));
chk('单条文本上限4000', /text: txt\.slice\(0,4000\)/.test(code));

console.log('=== 2. 学习要点归纳 ===');
chk('意图识别含大点/归纳/核心内容', /大点\|学习\.\{0,2\}点\|总结\|归纳\|框架\|梳理\|核心内容/.test(code));
chk('提炼函数存在', /function extractPoint\(raw, topic\)/.test(code));
chk('提炼优先定义句', /if \(\/是指\|就是\|定义为\|称为\|指的是/.test(code));
chk('提炼过滤文献噪声', /出版社\|年\[：:\]|图1-/.test(code));
chk('不限制大点数量（无 n>=6）', !/if \(n>=6\) return;/.test(code));
chk('指定章节列全部大点', /var topics = allItems\.filter\(function\(it\)\{ return it\.ch===target; \}\);/.test(code));
chk('每条附提炼要点', /out \+= \(i\+1\) \+ '\. ' \+ t \+ '\\n   ' \+ extractPoint\(it\.text, t\)/.test(code));
chk('全书框架列所有章节', /if \(!target\) \{[\s\S]{0,200}全书学习要点框架/.test(code));
chk('全书框架列出每章大点标题', /list\.forEach\(function\(it, i\)\{[\s\S]{0,200}it\.topic \|\| it\.sec/.test(code));
chk('章别名映射', /var cnMap = \{'一':'劳动经济学'/.test(code));
chk('标注全部大点数', /以上为本章全部 ' \+ topics\.length/.test(code));

console.log('=== 3. 既有约束未回退 ===');
chk('敏感过滤仍在入口', /function answer\(text\) \{\s*if \(isSensitiveQuery\(text\)\) return XS_REFUSE_TEXT;/.test(code));
chk('__xs 未恢复', !/window\.__xs\s*=/.test(code));
chk('出题 ABCD 前缀仍在', /optLetter\(i\) \+ '\. ' \+ stripOptLetter\(o\)/.test(code));
chk('试用次数仍在', /XS_TRIAL_LIMIT/.test(code) && /xsChatSet\(n\)/.test(code));

console.log('\n=== 结果：' + pass + ' PASS / ' + fail + ' FAIL ===');
process.exit(fail ? 1 : 0);
