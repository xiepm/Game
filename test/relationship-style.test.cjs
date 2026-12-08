const test=require('node:test'),assert=require('node:assert/strict');
const {rankPartners,colors,indicators}=require('../src/data/relationship-style');
const profiles=require('../src/data/mbti-profiles');
const platform=require('../src/platform');
test('16 distinct colors and four Chinese indicators',()=>{
 assert.equal(new Set(Object.values(colors)).size,16);
 for(const p of Object.keys(profiles))assert.match(colors[p],/^#[\da-f]{6}$/i);
 for(const m of indicators)assert.match(m.name,/^[\u4e00-\u9fff]+$/);
});
test('ranking is symmetric, deterministic, covers all types and preserves shared first place',()=>{
 for(const code of Object.keys(profiles)){
  const r=rankPartners(code,profiles);assert.equal(r.length,16);assert.equal(new Set(r.map(m=>m.id)).size,16);assert.ok(r.filter(m=>m.rank===1).length>1);
  assert.deepEqual(r,rankPartners(code,profiles));
  for(let i=0;i<r.length;i++){const m=r[i];assert.equal(m.score,rankPartners(m.id,profiles).find(x=>x.id===code).score);assert.equal(m.rank,1+new Set(r.filter(x=>x.score>m.score).map(x=>x.score)).size);if(i)assert.ok(r[i-1].score>=m.score);assert.ok(m.reason);}
 }
});
test('purge removes both legacy answer stores without deleting current or unrelated data',()=>{
 const saved=new Map([['parallel-life-v1',{answers:{a:'A'}}],['parallel-life-mbti-v2',{answers:{b:'B'}}],['parallel-life-v3',{answers:{c:'A'}}],['unrelated','keep']]);
 global.wx={createCanvas:()=>({getContext:()=>({scale(){}})}),getWindowInfo:()=>({windowWidth:390,windowHeight:844}),getStorageSync:k=>saved.get(k),removeStorageSync:k=>saved.delete(k)};
 const p=platform();assert.equal(p.purgeLegacy(),true);assert.equal(saved.has('parallel-life-v1'),false);assert.equal(saved.has('parallel-life-mbti-v2'),false);assert.deepEqual(p.load(),{answers:{c:'A'}});assert.equal(saved.get('unrelated'),'keep');assert.equal(p.purgeLegacy(),true);delete global.wx;
});
