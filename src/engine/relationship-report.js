'use strict';
const {scoreMBTI}=require('./mbti');
const profiles=require('../data/mbti-profiles');
const depth=require('../data/relationship-depth');
const {preferenceNuance}=require('../data/preference-nuance');
const {indicators,colors,rankPartners}=require('../data/relationship-style');
const labels=['个性特征','恋爱与婚姻的优势','恋爱与婚姻的劣势','适合怎样的恋人'];
function buildRelationshipReport(questions,answers){
 if(!Array.isArray(questions)||questions.length!==36||questions.some(q=>!q||typeof q!=='object')||new Set(questions.map(q=>q.life_id)).size!==6)return null;
 const result=scoreMBTI(questions,answers);if(!result.complete||Object.values(result.axes).some(a=>a.total!==9))return null;
 const p=profiles[result.code];
 const fallback={name:'待辨倾向',line:'两边都能用，不必急着站队。',traits:'这次作答有维度持平，暂不归入一个固定类型。',strengths:'你在不同情境中使用了不同方式，可以逐项看看哪些做法帮助了彼此。',weaknesses:'单靠本次作答不能判断哪种方式更稳定；把具体情境说清，比硬套一种人格更有用。',partner:'愿意听你解释具体需要，并能一起协商节奏、边界与分工的人。'};
 const profile=p||fallback;

 const metrics=indicators.map(d=>({...d,value:Math.round(result.axes[d.axis].percentLeft),rightValue:100-Math.round(result.axes[d.axis].percentLeft),near:Math.abs(result.axes[d.axis].percentLeft-50)<12}));
 const extra=depth[result.code]||['','',''];
 const nuance=preferenceNuance(result.axes);
 const sections=[profile.traits+extra[0],profile.strengths+extra[1],profile.weaknesses+extra[2],profile.partner].map((text,i)=>({title:labels[i],text:text+' '+nuance[i]}));
 return {title:'你在亲密关系里的样子',code:result.code,name:profile.name,line:profile.line,sections,metrics,color:colors[result.code]||'#425668',rankings:rankPartners(result.code,profiles),
  caveat:'恋爱人格探索 · 仅供娱乐参考',matchingNote:'游戏内配对建议，不代表现实关系成功率。'};

}
module.exports={buildRelationshipReport,profiles};
