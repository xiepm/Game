'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{spawn}=require('child_process');
let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=require('D:/游戏/.game-tools/node_modules/playwright'));}
const args=process.argv.slice(2),oi=args.indexOf('--output'),output=path.resolve(oi>=0?args[oi+1]:'artifacts/mbti-verification.json'),dir=path.dirname(output);fs.mkdirSync(dir,{recursive:true});
const result={status:'NOT_RUN',checks:{launch:'NOT_RUN',render:'NOT_RUN',input:'NOT_RUN',coreLoop:'NOT_RUN',outcome:'NOT_RUN',restart:'NOT_RUN'},runs:[],limitations:['浏览器共用画布验证，不等于微信真机或心理测量学验证。']};fs.writeFileSync(output,JSON.stringify(result));
let server,browser;
(async()=>{server=spawn(process.execPath,['scripts/serve.cjs'],{env:{...process.env,PORT:'4181'},windowsHide:true,stdio:'pipe'});await new Promise((res,rej)=>{server.stdout.once('data',res);server.once('error',rej);});browser=await chromium.launch({channel:'chrome',headless:true});
const {questions}=require('../src/data/mbti-questions');
for(const [code,width,height,edition,mode] of [['INFP',390,844,'female',36],['ESTJ',360,740,'male',questions.length>=72?72:36]]){
const context=await browser.newContext({viewport:{width,height},acceptDownloads:true});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>{localStorage.setItem('parallel-life-v1',JSON.stringify({version:1,answers:{old:'A'},started:true}));localStorage.setItem('parallel-life-mbti-v2',JSON.stringify({version:2,answers:{old:'B'},started:true}));});
await page.goto('http://127.0.0.1:4181');await page.waitForFunction(()=>window.__lastRender);const snap=()=>page.evaluate(()=>window.__lastRender);assert.equal((await snap()).answered,0);result.checks.launch='PASS';
async function click(label){for(let k=0;k<22;k++){const s=await snap(),b=s.buttons.find(b=>b.label===label);if(b){const lo=b.fixed?b.y:Math.max(b.y,s.contentTop),hi=b.fixed?b.y+b.h:Math.min(b.y+b.h,s.contentBottom);if(hi>lo+8){await page.mouse.click(b.x+b.w/2,(lo+hi)/2);await page.waitForTimeout(230);return;}}await page.mouse.move(width/2,height/2);await page.mouse.wheel(0,200);await page.waitForTimeout(35);}throw Error('Missing '+label+' screen '+(await snap()).screen);}
await click('开启我的人生');if(edition==='male')await click('男生视角');if(mode===72)await click('72题');await click('开始第一段');
const qs=questions.filter(q=>mode===72||q.replicate===1);let n=0;
while((await snap()).screen!=='report'){
 const s=await snap();if(s.screen==='prologue'){await click('进入这一段');continue;}assert.equal(s.screen,'story');const q=qs.find(q=>q.question_id===s.questionId);assert.ok(q);const o=q.choices.find(c=>code.includes(c.mbti.pole));
 if(n===0){await page.screenshot({path:path.join(dir,'question-'+code+'.png')});result.checks.render='PASS';}
 await click(o.text);n++;assert.equal((await snap()).answered,n);result.checks.input='PASS';await click('下一题');
 if(n===1){await click('上一题');assert.equal((await snap()).selectedChoice,o.choice_id);await page.reload();await page.waitForFunction(()=>window.__lastRender);await click('继续我的旅程');assert.equal((await snap()).selectedChoice,o.choice_id);await click('下一题');}
 assert.ok(n<=mode);
}
assert.equal(n,mode);assert.equal((await snap()).reportCode,code);result.checks.coreLoop='PASS';result.checks.outcome='PASS';await page.screenshot({path:path.join(dir,'report-'+code+'.png')});
const download=page.waitForEvent('download');await click('保存分析长图');await (await download).saveAs(path.join(dir,'poster-'+code+'.png'));
await click('修改答案');const current=await snap();const q=qs.find(q=>q.question_id===current.questionId);const other=q.choices.find(c=>c.choice_id!==current.selectedChoice);await click(other.text);assert.equal((await snap()).answered,mode);await click('下一题');assert.equal((await snap()).screen,'report');
assert.ok(!(await snap()).buttons.some(b=>b.label==='研究依据'));await page.mouse.move(width/2,height/2);await page.mouse.wheel(0,10000);await click('查看完整排名');await click('收起排名');await click('返回');await click('重新开始');await click('确认');assert.equal((await snap()).answered,0);result.checks.restart='PASS';assert.equal(errors.length,0,errors.join('\n'));assert.equal(await page.evaluate(()=>localStorage.getItem('parallel-life-v1')),null);assert.equal(await page.evaluate(()=>localStorage.getItem('parallel-life-mbti-v2')),null);result.runs.push({code,mode,width,height,answers:n});await context.close();
}
result.status='PASS';
})().catch(e=>{result.status='FAIL';result.error=e.stack;process.exitCode=1;}).finally(async()=>{if(browser)await browser.close();if(server)server.kill();fs.writeFileSync(output,JSON.stringify(result,null,2));console.log(JSON.stringify(result));});
