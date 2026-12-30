// V60 解析引擎单元测试（从 docs/index.html 提取 V60 解析函数）
const fs = require('fs'), vm = require('vm'), crypto = require('crypto');
const html = fs.readFileSync(__dirname + '/docs/index.html', 'utf8');
const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const code = scripts[scripts.length - 1];
const start = code.indexOf('function xqXmlToText');
const engine = code.slice(start);
const ctx = {
  EXAM_REGISTRY: {
    hrm3: { chapters: [{key:'ldjjx',name:'劳动经济学',order:1}] },
    hrm3_pro: { chapters: [{key:'rlzygh',name:'人力资源规划',order:1}] },
    economist: { chapters: [{key:'ch1',name:'组织激励',order:1}] },
    economist_base: { chapters: [{key:'jb1',name:'经济学基础',order:1}] }
  },
  sha256Hex: s => crypto.createHash('sha256').update(String(s)).digest('hex'),
  TextDecoder, Uint8Array, DataView, Blob, Response, DecompressionStream
};
vm.createContext(ctx);
vm.runInContext(engine, ctx);
let pass = 0, fail = 0;
function chk(name, ok, extra) { if (ok) { pass++; console.log('  OK  ' + name); } else { fail++; console.log('  FAIL ' + name, extra || ''); } }

const sample = `【劳动经济学】
1. 资源的有限性又被称为（ ）。
A.资源的绝对性
B.资源的稀缺性
C.资源的无限性
D.资源的固定性
答案：B
解析：资源的有限性也称作资源的稀缺性。

2. 下列属于劳动资源特征的有（ ）。
A.劳动年龄范围内
B.具有劳动能力
C.包括全部人口
D.可能或实际的劳动能力
答案：A、B、D
解析：劳动资源指劳动年龄范围内具有劳动能力的人口总和。

3. 简述劳动经济学的研究对象。
参考答案：劳动经济学是研究市场经济制度中的劳动力市场现象及劳动力市场运行规律的科学。

【绩效管理】
第4题. 绩效考评的基本原则包括哪些？
A.公平公正
B.公开透明
C.主观随意
D.定量与定性结合
正确答案：ABD
说明：应坚持客观、公平、公开原则。`;

const r = ctx.xqParseQuestions(sample, 'hrm3', '测试题.txt');
console.log('\n=== 解析结果 ===');
console.log('stats:', JSON.stringify(r.stats));
r.questions.forEach((q,i)=>console.log(i+1, q.type, q.chapter_name, '|', q.q.slice(0,30), '| ans=', q.ans, '| opts=', q.opts.length, '| exp=', q.explain.slice(0,20)));
console.log('newChapters:', JSON.stringify(r.newChapters));

chk('识别4道题', r.questions.length === 4, r.questions.length);
chk('单选识别', r.questions[0].type === 'single' && r.questions[0].ans === 'B' && r.questions[0].opts.length === 4);
chk('多选识别', r.questions[1].type === 'multi' && r.questions[1].ans === 'ABD', r.questions[1] && r.questions[1].ans);
chk('简答识别', r.questions[2].type === 'short' && /劳动经济学是研究/.test(r.questions[2].ans));
chk('章节映射（已有章节）', r.questions[0].chapter_key === 'ldjjx');
chk('新章节自动创建', r.newChapters.some(c => c.name === '绩效管理') && r.questions[3].chapter_name === '绩效管理');
chk('第4题题号格式', /绩效考评/.test(r.questions[3].q) && r.questions[3].ans === 'ABD');
chk('解析提取', /稀缺性/.test(r.questions[0].explain));
chk('说明字段作为解析', /客观/.test(r.questions[3].explain));
chk('选项不带重复前缀', r.questions[0].opts[0] === 'A.资源的绝对性', r.questions[0].opts[0]);
chk('来源文件名', r.questions[0].source_file === '测试题.txt');
chk('统计正确', r.stats.single === 1 && r.stats.multi === 2 && r.stats.short === 1);

// 答案为选项文字的题
const r2 = ctx.xqParseQuestions(`1. 劳动关系的核心是（ ）。
A.劳动报酬
B.劳动行为
C.社会保险
D.劳动合同
答案：劳动行为`, 'hrm3', '文字答案.txt');
chk('答案文本反推字母', r2.questions.length === 1 && r2.questions[0].ans === 'B', r2.questions[0] && r2.questions[0].ans);

// 无答案题跳过
const r3 = ctx.xqParseQuestions(`1. 无答案题目（ ）。
A.甲
B.乙`, 'hrm3', '无答案.txt');
chk('无有效答案的题不导入', r3.questions.length === 0);

// 案例题识别
const r4 = ctx.xqParseQuestions(`1. 某员工与公司发生劳动争议，案情如下：……（超过180字）${'材料'.repeat(100)}
参考答案：应当依法申请劳动仲裁。`, 'hrm3_pro', '案例.txt');
chk('案例题识别', r4.questions[0] && r4.questions[0].type === 'case', r4.questions[0] && r4.questions[0].type);

console.log('\n=== 结果：' + pass + ' PASS / ' + fail + ' FAIL ===');
process.exit(fail ? 1 : 0);
