'use strict';
const fs=require('fs'),assert=require('assert/strict'),crypto=require('crypto');
let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=require('D:/游戏/.game-tools/node_modules/playwright'));}
const {questions}=require('../src/data/mbti-questions');
const {buildRelationshipReport}=require('../src/engine/relationship-report');
const profiles=require('../src/data/mbti-profiles');
const cases=[...Object.keys(profiles).map(code=>({code,count:9})),...['INFP','ISFJ'].flatMap(code=>[5,7].map(count=>({code,count})))];
const result={status:'RUNNING',runs:[]};
fs.mkdirSync('artifacts',{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const body=await (await context.request.get('http://127.0.0.1:4180/game.js')).body();
  assert.equal(crypto.createHash('sha256').update(body).digest('hex'),crypto.createHash('sha256').update(fs.readFileSync('preview/game.js')).digest('hex'),'running server must serve current build');
  await page.addInitScript(()=>{window.__drawn=[];const original=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(text,...rest){window.__drawn.push(String(text));return original.call(this,text,...rest);};});
  await page.goto('http://127.0.0.1:4180/');await page.waitForFunction(()=>window.__lastRender);
  const snap=()=>page.evaluate(()=>window.__lastRender);
  async function click(label){
   for(let k=0;k<25;k++){
    const s=await snap(),b=s.buttons.find(b=>b.label===label);
    if(b){const lo=b.fixed?b.y:Math.max(b.y,s.contentTop),hi=b.fixed?b.y+b.h:Math.min(b.y+b.h,s.contentBottom);if(hi>lo+8){await page.mouse.click(b.x+b.w/2,(lo+hi)/2);await page.waitForTimeout(25);return;}}
    await page.mouse.move(195,420);await page.mouse.wheel(0,250);await page.waitForTimeout(35);
   }throw Error('Missing '+label+' on '+(await snap()).screen);
  }
  for(const {code,count} of cases){
   const name=code+'-'+count,seen={},planned=Object.fromEntries(questions.map(q=>{const axis=q.choices[0].mbti.axis;seen[axis]=(seen[axis]||0)+1;return[q.question_id,q.choices.find(c=>code.includes(c.mbti.pole)===(seen[axis]<=count)).choice_id];}));
   const pick=q=>planned[q.question_id];
   if(result.runs.length){await click('返回');await click('重新开始');await click('确认');assert.equal((await snap()).answered,0);assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('parallel-life-v3')).answers),{});}
   else await click('开启我的人生');
   await click('开始第一段');const answers={};let n=0;
   while((await snap()).screen!=='report'){
    const s=await snap();if(s.screen==='prologue'){await click('进入这一段');continue;}
    assert.equal(s.screen,'story');const q=questions.find(q=>q.question_id===s.questionId),choice=pick(q,questions.indexOf(q));
    await click(q.choices.find(c=>c.choice_id===choice).text);answers[q.question_id]=choice;n++;
    assert.equal((await snap()).answered,n);if(n===36)await page.evaluate(()=>window.__drawn=[]);await click('下一题');assert.ok(n<=36);
   }
   assert.equal(n,36);const expected=buildRelationshipReport(questions,answers),s=await snap();
   assert.equal(s.reportName,expected.name);assert.equal(s.reportCode,code);
   const rendered=await page.evaluate(()=>window.__drawn.join('').replace(/\s/g,''));
   for(const section of expected.sections)assert.ok(rendered.includes(section.text.replace(/\s/g,'')),'analysis missing in actual canvas '+name+' '+section.title);
   assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('parallel-life-v3')).answers),answers);
   await page.screenshot({path:'artifacts/coverage-'+name+'.png'});
   await page.reload();await page.waitForFunction(()=>window.__lastRender);await click('继续我的旅程');assert.equal((await snap()).reportName,expected.name);
   result.runs.push({case:name,code,count,name:expected.name,color:expected.color,analysisHash:crypto.createHash('sha256').update(JSON.stringify(expected.sections)).digest('hex'),first:expected.rankings.filter(m=>m.rank===1).map(m=>m.name),answers:n});console.log('PASS '+name+' '+expected.name);
  }
  assert.equal(new Set(result.runs.map(r=>r.name)).size,16);for(const code of ['INFP','ISFJ'])assert.equal(new Set(result.runs.filter(r=>r.code===code).map(r=>r.analysisHash)).size,3);assert.deepEqual(errors,[]);result.status='PASS';
 }finally{await browser.close();}
})().catch(e=>{result.status='FAIL';result.error=e.stack;process.exitCode=1;}).finally(()=>{fs.writeFileSync('artifacts/expanded-browser-verification.json',JSON.stringify(result,null,2));console.log(result);});
