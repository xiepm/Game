'use strict';
const fs=require('fs'),assert=require('assert/strict');
let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=require('D:/游戏/.game-tools/node_modules/playwright'));}
const themes=require('../src/data/life-themes'),{questions}=require('../src/data/mbti-questions');
const result={status:'RUNNING',runs:[]};
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 for(const [index,id] of ['home',...Object.keys(themes)].entries()){
  const width=[430,360,390,320][index%4],context=await browser.newContext({viewport:{width,height:844}}),page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(({id,index})=>{
   if(id!=='home')localStorage.setItem('parallel-life-v3',JSON.stringify({version:3,edition:index%2?'female':'male',mode:36,started:true,index:0,lifeId:id,screen:'story',answers:{}}));
   window.__sceneImages=[];const draw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(img.src&&img.src.includes('/scenes/'))window.__sceneImages.push(img.src.split('/').pop());return draw.call(this,img,...args);};
   window.__text=[];const text=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,...args){window.__text.push({text:String(t),color:this.fillStyle});return text.call(this,t,...args);};
  },{id,index});
  await page.goto('http://127.0.0.1:4180/');await page.waitForFunction(()=>window.__lastRender);await page.waitForFunction(()=>new Set(window.__sceneImages).size===6);
  async function click(label){for(let k=0;k<30;k++){const s=await page.evaluate(()=>window.__lastRender),b=s.buttons.find(b=>b.label===label);if(b){const lo=b.fixed?b.y:Math.max(b.y,s.contentTop),hi=b.fixed?b.y+b.h:Math.min(b.y+b.h,s.contentBottom);if(hi>lo+8){await page.mouse.click(b.x+b.w/2,(lo+hi)/2);await page.waitForTimeout(35);return;}}await page.mouse.move(width/2,420);await page.mouse.wheel(0,220);await page.waitForTimeout(35);}throw Error('missing '+label);}
  if(id==='home')await page.screenshot({path:'artifacts/life-home.png'});
  else{
   await page.evaluate(()=>window.__sceneImages=[]);await click('继续我的旅程');
   await page.waitForFunction(()=>window.__sceneImages.length>0);assert.ok((await page.evaluate(()=>window.__sceneImages)).every(src=>src===id.toLowerCase()+'.jpg'));
   const q=questions.find(q=>q.life_id===id);assert.equal((await page.evaluate(()=>window.__lastRender)).questionId,q.question_id);
   assert.ok((await page.evaluate(()=>window.__text)).some(t=>t.text===q.prompt&&t.color.toLowerCase()===themes[id].color.toLowerCase()));
   await page.screenshot({path:'artifacts/life-'+id+'-question.png'});
   await click(q.choices[0].text);await click('下一题');await click('上一题');assert.equal((await page.evaluate(()=>window.__lastRender)).selectedChoice,'A');
   await click('返回');await page.screenshot({path:'artifacts/life-'+id+'-intro.png'});
   assert.ok((await page.evaluate(()=>window.__text.map(t=>t.text).join(''))).includes(themes[id].pressure));
  }
  assert.deepEqual(errors,[]);result.runs.push({screen:id,width,status:'PASS'});console.log('PASS '+id+' '+width);await context.close();
 }
 result.status='PASS';
}finally{await browser.close();}})().catch(e=>{result.status='FAIL';result.error=e.stack;process.exitCode=1;}).finally(()=>{fs.writeFileSync('artifacts/life-art-verification.json',JSON.stringify(result,null,2));console.log(result);});
