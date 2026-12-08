'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {questions}=require('../src/data/mbti-questions');
const {buildRelationshipReport:report,profiles}=require('../src/engine/relationship-report');
function answers(code,count=9){
 const seen={};return Object.fromEntries(questions.map(q=>{
  const axis=q.choices[0].mbti.axis;seen[axis]=(seen[axis]||0)+1;
  const choice=q.choices.find(c=>code.includes(c.mbti.pole)===(seen[axis]<=count));
  return [q.question_id,choice.choice_id];
 }));
}
test('same type with balanced, moderate and strong preferences has different analysis',()=>{
 for(const code of Object.keys(profiles)){
  const reports=[5,7,9].map(n=>report(questions,answers(code,n)));
  assert.ok(reports.every(r=>r.code===code));
  for(let section=0;section<4;section++)assert.equal(new Set(reports.map(r=>r.sections[section].text)).size,3,code+' section '+section);
  assert.deepEqual(reports[0],report(questions,answers(code,5)));
  // Type-level partner recommendations intentionally remain stable for the same type.
  assert.deepEqual(reports[0].rankings,reports[2].rankings);
 }
});
test('position patterns are distinct; 10000 reproducible random answer sets reach all 16 reports',()=>{
 const names=[()=> 'A',()=> 'B',(_,i)=>i%2?'B':'A'].map(f=>report(questions,Object.fromEntries(questions.map((q,i)=>[q.question_id,f(q,i)]))).name);
 assert.equal(new Set(names).size,3);
 let seed=42;const types=new Set(),texts=new Set();
 for(let n=0;n<10000;n++){
  const a=Object.fromEntries(questions.map(q=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return[q.question_id,seed/4294967296<0.5?'A':'B'];}));
  const r=report(questions,a);types.add(r.code);texts.add(JSON.stringify(r.sections));
 }
 assert.equal(types.size,16);assert.ok(texts.size>16);
});
test('reselecting enough answers across one axis updates the type without accumulating old votes',()=>{
 const a=answers('ISFJ');const before=report(questions,a);
 for(const q of questions.filter(q=>q.choices[0].mbti.axis==='TF').slice(0,5))a[q.question_id]=q.choices.find(c=>c.mbti.pole==='T').choice_id;
 const after=report(questions,a);assert.equal(before.code,'ISFJ');assert.equal(after.code,'ISTJ');assert.notEqual(before.name,after.name);assert.notDeepEqual(before.rankings,after.rankings);
 assert.deepEqual(after,report(questions,a));
});
