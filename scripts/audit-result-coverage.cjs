'use strict';
const fs=require('fs'),assert=require('assert/strict');
const {questions}=require('../src/data/mbti-questions');
const {buildRelationshipReport:report,profiles}=require('../src/engine/relationship-report');
const axes=['EI','SN','TF','JP'];
function byCounts(counts,reverse=false){
 const seen={};return Object.fromEntries((reverse?[...questions].reverse():questions).map(q=>{
  const axis=q.choices[0].mbti.axis;seen[axis]=(seen[axis]||0)+1;
  const pole=seen[axis]<=counts[axes.indexOf(axis)]?axis[0]:axis[1];
  return [q.question_id,q.choices.find(c=>c.mbti.pole===pole).choice_id];
 }));
}
const result={status:'RUNNING',countCases:0,randomCases:0,boundaryChecks:0,byType:{}};
const variants=new Set(),perType={};
for(const code of Object.keys(profiles)){result.byType[code]={name:profiles[code].name,countCases:0,randomCases:0};perType[code]=new Set();}
try{
 for(let n=0;n<10000;n++){
  const counts=[0,1,2,3].map(i=>Math.floor(n/10**i)%10),a=byCounts(counts),r=report(questions,a);
  const expected=counts.map((v,i)=>axes[i][v>=5?0:1]).join('');assert.equal(r.code,expected);
  r.metrics.forEach((m,i)=>assert.equal(m.value,Math.round(counts[i]/9*100)));
  // Location of choices and insertion order cannot change scores or invent differences.
  assert.deepEqual(r,report(questions,byCounts(counts,true)));
  result.countCases++;result.byType[r.code].countCases++;
  const text=JSON.stringify(r.sections);variants.add(text);perType[r.code].add(text);
 }
 for(const code of Object.keys(profiles))for(let i=0;i<4;i++){
  const counts=axes.map((axis,j)=>code[j]===axis[0]?5:4),a=byCounts(counts),before=report(questions,a);
  const q=questions.find(q=>q.choices[0].mbti.axis===axes[i]&&q.choices.find(c=>c.choice_id===a[q.question_id]).mbti.pole===code[i]);
  a[q.question_id]=q.choices.find(c=>c.choice_id!==a[q.question_id]).choice_id;
  const after=report(questions,a),expected=code.split('');expected[i]=axes[i].replace(code[i],'');
  assert.equal(after.code,expected.join(''));assert.notEqual(after.name,before.name);
  for(let j=0;j<4;j++)if(j!==i)assert.deepEqual(after.metrics[j],before.metrics[j]);
  result.boundaryChecks++;
 }
 for(let start=1;start<=10;start++){
  let seed=start*7919;
  for(let n=0;n<10000;n++){
   const counts=[0,0,0,0],a=Object.fromEntries(questions.map(q=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;const c=q.choices[seed/4294967296<0.5?0:1];
    if(c.mbti.pole===c.mbti.axis[0])counts[axes.indexOf(c.mbti.axis)]++;return[q.question_id,c.choice_id];
   }));
   const r=report(questions,a);assert.equal(r.code,counts.map((v,i)=>axes[i][v>=5?0:1]).join(''));
   result.randomCases++;result.byType[r.code].randomCases++;
  }
 }
 for(const code of Object.keys(profiles)){result.byType[code].analysisVariants=perType[code].size;assert.equal(perType[code].size,81);assert.equal(result.byType[code].countCases,625);}
 result.distinctAnalysis=variants.size;assert.equal(variants.size,1296);result.status='PASS';
}catch(e){result.status='FAIL';result.error=e.stack;process.exitCode=1;}
fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/expanded-result-audit.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
