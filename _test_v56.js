// V56 专项测试：形象头像 + 教材知识底盘 + 出题判定闭环 + 开场白清理
const fs=require('fs');
const h=fs.readFileSync('C:/Users/SCKFBLZ/WorkBuddy/2026-07-15-15-54-13/docs/index.html','utf8');
const bs=[...h.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const code=bs[bs.length-1];
let pass=0,fail=0;
function chk(name,ok){ if(ok){pass++;}else{fail++;console.log('FAIL:',name);} }

// 1. 原创形象头像
chk('悬浮球图片头像', /class="xs-fab-img"/.test(h));
chk('头部图片头像', /class="xs-head-avatar-img"/.test(h));
chk('base64头像数据', /const XAVATAR="data:image\/png;base64,/.test(code));
chk('对话头像用图', /xs-avatar-img-wrap/.test(code));
chk('头像样式定义', /\.xs-fab-img \{[^}]*object-fit/.test(h));

// 2. 教材知识底盘
chk('教材知识点数据 XKB', /const XKB=\[/.test(code));
chk('概念定义数据 XDEFS', /const XDEFS=\[/.test(code));
chk('教材来源标记', /第四版教材/.test(code));
chk('教材检索 filter', /kind==='textbook'/.test(code) && /kind==='def'/.test(code));
chk('五章覆盖-劳动经济学', code.includes('劳动经济学'));
chk('五章覆盖-人力资源开发与管理', code.includes('人力资源开发与管理'));

// 3. 出题判定闭环
chk('stripOptLetter 去字母前缀', /function stripOptLetter/.test(code) && /replace\(\/\^\\s\*\[A-Da-d\]/.test(code));
chk('judgeAnswer 判定函数', /function judgeAnswer\(text\)/.test(code));
chk('判定对错文案', /回答正确！/.test(code) && /回答错误。/.test(code));
chk('只给答案+解析+知识点', /正确答案：' \+ fmtAns\(judged\.ansLabel \|\| judged\.ans\)/.test(code) && /解析：' \+ fmtAns\(judged\.explain/.test(code) && /知识点：' \+ judged\.chapter/.test(code));
chk('出题状态 quizState', /var quizState = null/.test(code));
// V57 起出题恢复 A/B/C/D 前缀（用户反馈修正），判定仍支持字母与选项原文
chk('出题选项显示字母前缀', /optLetter\(i\) \+ '\. ' \+ stripOptLetter\(o\)/.test(code));
chk('追问不误判', /为什么\|怎么\|什么是/.test(code));
chk('判定后提醒深入沟通', /想深入了解这道题或相关知识点/.test(code));
chk('清空对话重置出题状态', /quizState=null; msgs\.innerHTML/.test(code));

// 4. 开场白清理
chk('开场无知识来源说明', !/知识来自企业人力三级/.test(h));
chk('开场简洁问候', /你好，我是小刷！\\n你的 AI 学习助手/.test(code));
chk('general兜底无来源句', !/知识来自/.test(code.slice(code.indexOf("intent==='general'"), code.indexOf("intent==='general'")+600)));

// 5. 未破坏原有功能
chk('保留当前题功能', /function currentQuestionText/.test(code));
chk('保留流式输出', /function typeOut/.test(code));
chk('保留悬浮球显隐定时器', /setInterval\(function\(\)\{[\s\S]{0,300}panelOpen/.test(code));
chk('V56版本徽标', /class="version-tag"[^>]*>V56</.test(h));

console.log(`V56 专项: ${pass} 通过 / ${fail} 失败`);
process.exit(fail?1:0);
