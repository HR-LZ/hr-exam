// V60 专项测试：后台题库导入（数据层 + 解析引擎 + UI + 运行时合并）
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/docs/index.html', 'utf8');
const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const code = scripts[scripts.length - 1];
let pass = 0, fail = 0;
function chk(name, ok) { if (ok) { pass++; console.log('  OK  ' + name); } else { fail++; console.log('  FAIL ' + name); } }

console.log('=== 1. 数据层与路由 ===');
chk('独立题库文件常量', /const BANK_PATH = 'hr-exam\/question_bank\.json'/.test(code));
chk('题库读取 bankRead', /async function bankRead\(force\)/.test(code) && /giteeReadFile\(BANK_PATH\)/.test(code));
chk('题库乐观锁写入 bankMutate', /async function bankMutate\(fn\)/.test(code) && /giteeWriteFile\(BANK_PATH, draft, got\.sha\)/.test(code));
chk('路由 GET /api/question-bank', /if \(path === '\/api\/question-bank'\)[\s\S]{0,300}method === 'GET'\) return R\(await bankRead\(true\)\)/.test(code));
chk('写入仅最高管理员', /if \(adm !== SRV_ADMIN_PHONE\) return R\(\{ ok: false, error: '需要最高管理员权限' \}, 403\)/.test(code));
chk('四题库白名单', /\['hrm3', 'hrm3_pro', 'economist', 'economist_base'\]/.test(code));
chk('POST 追加去重', /seen\[String\(q\.q \|\| ''\)\.trim\(\)\] = 1/.test(code) && /return R\(\{ ok: true, added: added, dup: dup \}\)/.test(code));
chk('DELETE 支持单条与清空', /qid === 'ALL'/.test(code) && /String\(q\.id\) === qid/.test(code));

console.log('=== 2. 运行时合并 ===');
chk('loadCustomQuestions 存在', /async function loadCustomQuestions\(\)/.test(code));
chk('原地 push 保持引用', /Array\.prototype\.push\.apply\(reg\.questions, extra\)/.test(code));
chk('选择题同步进 choice', /Array\.prototype\.push\.apply\(reg\.choice/.test(code));
chk('新章节自动补入', /reg\.chapters\.push\(\{ key: cq\.chapter_key/.test(code));
chk('enterApp 异步加载', /const n = await loadCustomQuestions\(\);/.test(code));
chk('小刷知识缓存刷新', /document\.addEventListener\('xs-kb-refresh', function\(\) \{ _kb = null; \}\)/.test(code));

console.log('=== 3. 文档解析引擎 ===');
chk('docx ZIP 解析', /async function xqReadDocxText\(buf\)/.test(code) && /0x06054b50/.test(code) && /word\/document\.xml/.test(code));
chk('docx deflate 解压', /DecompressionStream\('deflate-raw'\)/.test(code));
chk('XML 段落转文本', /function xqXmlToText\(xml\)/.test(code) && /<w:p/.test(code));
chk('章节映射', /function xqMatchChapter\(name, chapters\)/.test(code));
chk('题文档解析函数', /function xqParseQuestions\(text, examId, fileName\)/.test(code));
chk('文件入口支持 txt/md/docx', /async function xqReadFile\(file, examId\)/.test(code) && /\.docx\$/i.test(code));
chk('多选连续字母答案', /\[A-Ha-h\]\(\?:\\s\*\[,、，\\s和及\]\?\\s\*\[A-Ha-h\]\)\*/.test(code));

console.log('=== 4. 后台 UI ===');
chk('后台首页磁贴（仅超管）', /if \(isSuper\) nav \+= tile\('questionBank', '📥', '题库导入'/.test(code));
chk('逐级导航分支', /\} else if \(view === 'questionBank'\)/.test(code));
chk('题库导入页 HTML', /function adminQuestionBankHtml\(\)/.test(code) && /id="xqFile"/.test(code));
chk('解析预览与确认导入绑定', /function adminBindQuestionBank\(layer\)/.test(code) && /id="xqParseBtn"/.test(code));
chk('已导入列表与删除', /function adminLoadImportedList\(\)/.test(code) && /xqClearAll/.test(code));
chk('底部返回上一级', /questionBank: 'home'/.test(code));
chk('轮询不冲掉表单', /adminView !== 'questionBank' && !_accountFormBusy\(\)/.test(code));
chk('导航层渲染后绑定事件', /if \(view === 'questionBank'\) adminBindQuestionBank\(layer\);/.test(code));

console.log('=== 5. 既有约束未回退 ===');
chk('四考试注册仍在', /const EXAM_REGISTRY = \{[\s\S]{0,1200}hrm3_pro:/.test(code));
chk('小刷机密防护仍在', /if \(isSensitiveQuery\(text\)\) return XS_REFUSE_TEXT;/.test(code));
chk('小刷历史持久化仍在', /hr_exam_v8_xs_history_/.test(code));
chk('后台逐级导航仍在', /function adminApplyView\(area, memList\)/.test(code));

console.log('\n=== 结果：' + pass + ' PASS / ' + fail + ' FAIL ===');
process.exit(fail ? 1 : 0);
