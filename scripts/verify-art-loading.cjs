'use strict';
const fs=require('fs'),assert=require('assert/strict');
let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=require('D:/游戏/.game-tools/node_modules/playwright'));}
const {questions}=require('../src/data/mbti-questions');
const result={status:'RUNNING',checks:[]};
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{for(const failure of [false,true]){
  const context=await browser.newContext({viewport:{width:failure?320:430,height:844},acceptDownloads:true});
  const page=await context.newPage();let release;const gate=new Promise(resolve=>release=resolve);
  await page.route('**/personality/cards.jpg',async route=>{await gate;if(failure)await route.abort();else await route.continue();});
  await page.addInitScript(questions=>{
   localStorage.setItem('parallel-life-v3',JSON.stringify({version:3,edition:'female',mode:36,started:true,index:5,lifeId:'L6',screen:'report',answers:Object.fromEntries(questions.map(q=>[q.question_id,q.choices.find(c=>'ENTP'.includes(c.mbti.pole)).choice_id]))}));
   window.__text=[];const original=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,...args){window.__text.push(String(t));return original.call(this,t,...args);};
  },questions);
  await page.goto('http://127.0.0.1:4180/');await page.waitForFunction(()=>window.__lastRender);
  async function click(label){const b=await page.evaluate(label=>window.__lastRender.buttons.find(b=>b.label===label),label);assert.ok(b,label);await page.mouse.click(b.x+b.w/2,b.y+b.h/2);}
  await click('继续我的旅程');assert.equal(await page.evaluate(()=>window.__lastRender.reportArtLoaded),false);
  assert.ok(!(await page.evaluate(()=>window.__lastRender.buttons)).some(b=>b.label==='保存分析长图'),'export must wait for image settlement');release();
  await page.waitForFunction(()=>window.__lastRender.buttons.some(b=>b.label==='保存分析长图'));
  assert.equal(await page.evaluate(()=>window.__lastRender.reportArtLoaded),!failure);
  if(failure)assert.ok((await page.evaluate(()=>window.__text)).includes('点子精'));
  await page.screenshot({path:'artifacts/art-'+(failure?'fallback-320':'ready-430')+'.png'});
  const download=page.waitForEvent('download');await click('保存分析长图');await(await download).saveAs('artifacts/art-'+(failure?'fallback':'ready')+'-poster.png');
  if(!failure){await page.mouse.move(215,450);await page.mouse.wheel(0,750);await page.waitForTimeout(50);await page.screenshot({path:'artifacts/art-analysis-430.png'});}
  result.checks.push(failure?'failed image retains text report and export':'delayed image blocks premature export; art appears at 430px');await context.close();
 }}finally{await browser.close();}
 result.status='PASS';
})().catch(e=>{result.status='FAIL';result.error=e.stack;process.exitCode=1;}).finally(()=>{fs.writeFileSync('artifacts/art-loading.json',JSON.stringify(result,null,2));console.log(result);});
