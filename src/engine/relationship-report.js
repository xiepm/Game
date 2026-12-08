'use strict';
const {scoreMBTI}=require('./mbti');
const profiles=require('../data/mbti-profiles');
const labels=['个性特征','恋爱与婚姻的优势','恋爱与婚姻的劣势','适合怎样的恋人'];
function buildRelationshipReport(questions,answers){
 if(!Array.isArray(questions)||questions.length!==36||questions.some(q=>!q||typeof q!=='object')||new Set(questions.map(q=>q.life_id)).size!==6)return null;
 const result=scoreMBTI(questions,answers);if(!result.complete||Object.values(result.axes).some(a=>a.total!==9))return null;
 const p=profiles[result.code];
 const fallback={name:'待辨倾向',line:'两边都能用，不必急着站队。',traits:'这次作答有维度持平，暂不归入一个固定类型。',strengths:'你在不同情境中使用了不同方式，可以逐项看看哪些做法帮助了彼此。',weaknesses:'单靠本次作答不能判断哪种方式更稳定；把具体情境说清，比硬套一种人格更有用。',partner:'愿意听你解释具体需要，并能一起协商节奏、边界与分工的人。'};
 const profile=p||fallback;
 const near=Object.entries(result.axes).filter(([,a])=>Math.abs(a.percentLeft-50)<12).map(([k])=>k);
 const similar=p?(p.code[0]==='E'?'I':'E')+p.code.slice(1):null;
 const complement=p?p.code.slice(0,2)+(p.code[2]==='T'?'F':'T')+p.code[3]:null;
 const matching=p?`${profile.partner} 可讨论的类型示例：${similar}（${profiles[similar].name}），在信息、决策和安排偏好上较接近，需协调社交节奏；${complement}（${profiles[complement].name}），可练习兼顾理由与感受，需避免互相否定。`:profile.partner;
 const sections=[profile.traits,profile.strengths,profile.weaknesses,matching].map((text,i)=>({title:labels[i],text}));
 const evidence=Object.keys(result.axes).map(axis=>result.evidence.find(e=>e.axis===axis&&(!p||p.code.includes(e.pole)))||result.evidence.find(e=>e.axis===axis)).filter(Boolean);
 return {title:'你在亲密关系里的样子',code:result.code,name:profile.name,line:profile.line,sections,axes:result.axes,evidence,near,
  caveat:'原创MBTI框架倾向测试，非官方量表；类型文案是解读，不是命运。',
  matchingNote:'类型示例是沟通练习，不是经研究验证的最佳配对。是否尊重边界、回应需要和兑现承诺，更值得观察。'};
}
module.exports={buildRelationshipReport,profiles};
