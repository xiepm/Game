const test=require('node:test'),assert=require('node:assert/strict');
const {questions}=require('../src/data/mbti-questions');
const {buildRelationshipReport,profiles}=require('../src/engine/relationship-report');
const qs=questions.filter(q=>q.replicate===1);
function answers(code){return Object.fromEntries(qs.map(q=>[q.question_id,q.choices.find(c=>code.includes(c.mbti.pole)).choice_id]));}
test('all 16 names are unique 2–4 characters; reports have four distinct parts and Chinese indicators',()=>{
 assert.equal(Object.keys(profiles).length,16);assert.equal(new Set(Object.values(profiles).map(p=>p.name)).size,16);
 const results=new Set();for(const code of Object.keys(profiles)){const a=answers(code),r=buildRelationshipReport(qs,a);assert.equal(r.code,code);assert.match(r.name,/^[\u4e00-\u9fff]{2,4}$/);assert.equal(r.sections.length,4);assert.equal(r.metrics.length,4);assert.equal(r.rankings.length,16);assert.match(r.matchingNote,/游戏内/);assert.equal(r.evidence,undefined);results.add(r.line);}
 assert.equal(results.size,16);
});
test('incomplete inputs cannot reuse a previous report; changes produce deterministic reports',()=>{const a=answers('INFP');assert.equal(buildRelationshipReport(qs,{}),null);const first=buildRelationshipReport(qs,a);const b=answers('ESTJ');assert.notEqual(buildRelationshipReport(qs,b).name,first.name);assert.deepEqual(buildRelationshipReport(qs,a),first);delete a[qs[0].question_id];assert.equal(buildRelationshipReport(qs,a),null);});
