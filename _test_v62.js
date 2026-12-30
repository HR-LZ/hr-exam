// V62 专项静态检查：两个版本答题数据彻底隔离
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/docs/index.html', 'utf8');
const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const code = scripts[scripts.length - 1];
let pass = 0, fail = 0;
function chk(name, ok) { if (ok) { pass++; console.log('  OK  ' + name); } else { fail++; console.log('  FAIL ' + name); } }

console.log('=== 1. 版本化本地存储 ===');
chk('getSKey 包含版本号', /function getSKey\(\)[\s\S]{0,400}getStorageKey\(hint \+ '_' \+ v\)/.test(code));
chk('loadDB 无旧键时清空 DB（不残留上一版本）', /DB = raw \? JSON\.parse\(raw\) : \{\};/.test(code));
chk('loadDB 仅 hrm3 迁移旧单键数据', /if \(!raw && getVersion\(\) === 'hrm3'\)/.test(code));
chk('saveDB 按版本写入 data_<v>', /patch\['data_' \+ getVersion\(\)\] = DB;/.test(code));
chk('跨设备同步按版本读取 remote', /const remote = \(r && r\['data_' \+ v\]\) \? r\['data_' \+ v\] : \(v === 'hrm3' \? r : null\);/.test(code));

console.log('=== 2. 版本切换隔离 ===');
chk('selectVersion 切换时先保存旧版本 DB', /if \(changed\) \{[\s\S]{0,200}if \(currentUser\) saveDB\(\);/.test(code));
chk('selectVersion 切换时重置运行时并重载 DB', /resetRuntimeForVersion\(\);\s*loadDB\(\);/.test(code));
chk('存在 resetRuntimeForVersion 清理计时器与考试现场', /function resetRuntimeForVersion\(\)[\s\S]{0,900}gdUserAnswers = \{\};/.test(code));
chk('最近考试按版本独立记忆', /function lastExamKey\(\) \{ return LAST_EXAM_KEY \+ '_' \+ getVersion\(\); \}/.test(code));
chk('enterApp 按版本读取最近考试并载入独立状态', /localStorage\.getItem\(lastExamKey\(\)\)[\s\S]{0,600}loadExamState\(target\);/.test(code));

console.log('=== 3. 子考试与题型隔离 ===');
chk('switchExam 保存题型 qType', /function stashExamState\(id\)[\s\S]{0,300}s\.qType = qType;/.test(code));
chk('loadExamState 恢复题型 qType', /function loadExamState\(id, fresh\)[\s\S]{0,900}qType = \(s && s\.qType && TYPE_LABELS\[s\.qType\]\) \? s\.qType : 'single';/.test(code));
chk('loadExamState 无存档时保留当前版本实时数据', /if \(!s && !fresh\)/.test(code));
chk('switchExam 主动切换子考试初始化空白', /loadExamState\(id, true\);/.test(code));
chk('applyExam 不再强制重置题型为 single', /if \(!TYPE_LABELS\[qType\]\) qType = 'single';/.test(code));
chk('switchExam 写版本化最近考试键', /localStorage\.setItem\(lastExamKey\(\), id\)/.test(code));

console.log('=== 4. 版本标识 ===');
chk('版本历史含 V62', /<span class="version-tag"[^>]*>V62<\/span>/.test(html));
chk('版本历史含 V61', /<span class="version-tag"[^>]*>V61<\/span>/.test(html));

console.log(`\n=== 结果：${pass} PASS / ${fail} FAIL ===`);
process.exit(fail ? 1 : 0);
