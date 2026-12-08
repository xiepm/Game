'use strict';
const createPlatform = require('./platform');
const {round} = require('./art');
const data = require('./data');
const {buildRelationshipReport,profiles} = require('./engine/relationship-report');
const {questions:mbtiQuestions}=require('./data/mbti-questions');

const P=createPlatform(), c=P.ctx;
let W=P.width,H=P.height;
const COL={paper:'#f7f8fa',ink:'#25362e',muted:'#89938d',coral:'#07a956',line:'#e6eae7',wash:'#edf6ef',white:'#ffffff'};
const PAD=20;
let CW=W-PAD*2,TOP=P.navBottom,BOTTOM=H-P.bottom-76;
let state={version:2,edition:'female',mode:36,answers:{},reflections:{},trail:[],lifeId:'L1',index:0,screen:'home',started:false,reducedMotion:false};
let screen='home',scroll=0,maxScroll=0,selected=null,hits=[],focusIndex=-1,toast='',confirmAction=null,reportKind=16,reportPage=0,reportScores=false,libraryKind=16,libraryPage=0;
let restored=false,storageIssue=false,choiceLockedUntil=0;
function bank(){return mbtiQuestions.filter(q=>state.mode===72||q.replicate===1);}
function lives(){return data.editions[state.edition].lives;}
function life(){return lives().find(l=>l.id===state.lifeId)||lives()[0];}
function questions(){return bank().filter(q=>q.life_id===state.lifeId);}
function question(){return questions()[state.index];}
function answered(q){return Object.prototype.hasOwnProperty.call(state.answers,q.question_id);}
function validAnswer(q){return q.choices.some(o=>o.choice_id===state.answers[q.question_id]);}
function completed(l){return bank().filter(q=>q.life_id===l.id).every(validAnswer);}
function count(){return bank().filter(validAnswer).length;}
function reportReady(){return bank().every(validAnswer);}
function persist(){state.screen=screen;storageIssue=!P.save(state);}
const saved=P.load();
if(!saved&&P.loadLegacy())toast='题目已更新，旧答案保留；新版需重新作答。';
if(saved){
 const valid=saved.version===2&&['male','female'].includes(saved.edition)&&saved.mode===36&&saved.answers&&typeof saved.answers==='object'&&!Array.isArray(saved.answers)&&typeof saved.started==='boolean'&&Number.isInteger(saved.index)&&saved.index>=0&&saved.index<(saved.mode===72?12:6)&&/^L[1-6]$/.test(saved.lifeId);
 if(valid){state={...state,...saved};const known=bank();const entries=Object.entries(state.answers);if(entries.every(([id,v])=>known.some(q=>q.question_id===id&&(v===null||q.choices.some(o=>o.choice_id===v))))){restored=!!state.started;}else{state.answers={};state.started=false;toast='旧记录无法读取，可以重新开始。';}}
 else toast='记录版本不兼容，可以清除后重新开始。';
}
state.reflections=Object.fromEntries(Object.entries(state.reflections&&typeof state.reflections==='object'&&!Array.isArray(state.reflections)?state.reflections:{}).filter(([k,v])=>/^0[3-8]$/.test(k)&&typeof v==='string').map(([k,v])=>[k,v.slice(0,600)]));
state.trail=[...new Set([...(Array.isArray(state.trail)?state.trail:[]),...Object.keys(state.answers)].filter(id=>bank().some(q=>q.question_id===id)))];
function go(next,keep=false){if(next==='report'&&screen!=='report'){reportPage=0;reportScores=false;}screen=next==='report'&&!reportReady()?'lives':next;scroll=0;selected=screen==='story'&&question()?state.answers[question().question_id]||null:null;if(screen==='story'&&question()&&!state.trail.includes(question().question_id))state.trail.push(question().question_id);focusIndex=-1;if(!keep)persist();P.announce('screen',{screen,answered:count()});render();}
function txt(text,x,y,size=16,color=COL.ink,weight='normal',family='sans-serif'){c.font=`${weight} ${size}px ${family}`;c.fillStyle=color;c.textAlign='left';c.textBaseline='top';c.fillText(String(text),x,y);}
function lines(text,width,size=16,weight='normal'){c.font=`${weight} ${size}px sans-serif`;const hang=/^[，。、；：！？）」』》…]/,result=[];for(const para of String(text||'').split('\n')){let line='';for(const ch of para){if(c.measureText(line+ch).width>width&&line){if(hang.test(ch)&&line.length>1){result.push(line.slice(0,-1));line=line.slice(-1)+ch;}else{result.push(line);line=ch;}}else line+=ch;}if(line)result.push(line);}return result;}
function wrap(text,x,y,width,size=16,color=COL.ink,lh=26,weight='normal'){const ls=lines(text,width,size,weight);ls.forEach((t,i)=>txt(t,x,y+i*lh,size,color,weight));return y+ls.length*lh;}
function box(x,y,w,h,fill=COL.white,stroke=COL.line,r=16){round(c,x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}}
function hit(x,y,w,h,label,fn,fixed=false){const ry=y-(fixed?0:scroll);if(fixed||(ry+h>TOP&&ry<BOTTOM))hits.push({x,y:ry,w,h,label,fn,fixed});}
function button(label,x,y,w,h,fn,style='secondary',fixed=false){const primary=style==='primary',disabled=style==='disabled',active=style==='active';box(x,y,w,h,primary?COL.coral:active?'#eaf8ef':disabled?'#f4f5f5':COL.white,primary?null:active?COL.coral:COL.line,10);const size=15;const ls=lines(label,w-24,size,'600');ls.forEach((l,i)=>{c.font=`600 ${size}px sans-serif`;txt(l,x+(w-c.measureText(l).width)/2,y+(h-ls.length*21)/2+i*21,size,primary?'#ffffff':disabled?'#bdc5c0':active?COL.coral:COL.ink,'600');});if(!disabled)hit(x,y,w,h,label,fn,fixed);}
function heading(kicker,title,subtitle){let y=TOP+12;txt(kicker,PAD,y,11,COL.coral,'600');y+=28;y=wrap(title,PAD,y,CW,29,COL.ink,38,'600');if(subtitle){y+=12;y=wrap(subtitle,PAD,y,CW,14,COL.muted,23);}return y+24;}
function foot(label,fn,enabled=true,secondary){c.fillStyle=COL.white;c.fillRect(0,BOTTOM+1,W,H-BOTTOM);c.strokeStyle=COL.line;c.beginPath();c.moveTo(0,BOTTOM+1);c.lineTo(W,BOTTOM+1);c.stroke();const y=BOTTOM+13;if(secondary){const sw=screen==='story'?(CW-12)/2:100;button(secondary.label,PAD,y,sw,48,secondary.fn,secondary.enabled===false?'disabled':'secondary',true);button(label,PAD+sw+12,y,CW-sw-12,48,fn,enabled?'primary':'disabled',true);}else button(label,PAD,y,CW,48,fn,enabled?'primary':'disabled',true);}
function header(){
 c.fillStyle=COL.white;c.fillRect(0,0,W,TOP);const y=P.navTop+(TOP-P.navTop-18)/2;c.font='600 17px sans-serif';txt('平行人生',(W-c.measureText('平行人生').width)/2,y,17,COL.ink,'600');
 if(screen!=='home'){c.strokeStyle=COL.ink;c.lineWidth=2;c.beginPath();c.moveTo(PAD+8,y+2);c.lineTo(PAD+1,y+9);c.lineTo(PAD+8,y+16);c.stroke();c.lineWidth=1;txt('返回',PAD+18,y+2,14,COL.ink);hit(8,P.navTop,76,TOP-P.navTop,'返回',back,true);}else{txt('设置',PAD,y+2,14,COL.ink);hit(8,P.navTop,64,TOP-P.navTop,'设置',()=>go('settings'),true);}
}
function back(){if(confirmAction){confirmAction=null;render();return;}if(screen==='poster'){go('report');return;}if(screen==='story'){go('prologue');return;}go('home',true);}
function restart(){confirmAction={title:'重新开始一段旅程？',text:'这会清除当前答案与报告补充。',run:()=>{state={version:2,edition:state.edition,mode:state.mode,answers:{},reflections:{},trail:[],lifeId:'L1',index:0,screen:'setup',started:false,reducedMotion:state.reducedMotion};restored=false;go('setup');}};render();}
const lifeOrderIds=['L1','L4','L3','L6','L5','L2'];
const lifeGuide={
 L1:{pressure:'时间不够的时候，你怎么对待亲密关系。',tag:'时间不够'},
 L4:{pressure:'节奏不固定的时候，你会不会往后退。',tag:'节奏不固定'},
 L3:{pressure:'家人和熟人在场时，边界放在哪里。',tag:'家人与熟人'},
 L6:{pressure:'钱和自我价值挤在一起时，你怎么去爱。',tag:'钱与自我价值'},
 L5:{pressure:'风险握在你手里时，你会不会把对方拉进决定。',tag:'风险与决定'},
 L2:{pressure:'当你掌握资源，你还是不是同一种人。',tag:'掌握资源'}
};
function orderedLives(){return lifeOrderIds.map(id=>lives().find(l=>l.id===id)).filter(Boolean);}
function orderedQuestions(){const all=bank();return lifeOrderIds.flatMap(id=>all.filter(q=>q.life_id===id));}
function nextIncomplete(){return orderedLives().find(l=>!completed(l));}
function hasFresh(){return bank().some(q=>!answered(q));}
function hasGap(){return bank().some(q=>answered(q)&&!validAnswer(q));}
function start(){state.started=true;state.lifeId=lifeOrderIds[0];state.index=0;enterLife(lifeOrderIds[0]);}
function enterLife(id){state.lifeId=id;const qs=questions(),i=qs.findIndex(q=>!validAnswer(q));state.index=Math.max(0,i);go(i===0&&!state.trail.includes(qs[0].question_id)?'prologue':'story');}
function visitQuestion(q){if(!q)return;state.lifeId=q.life_id;state.index=questions().findIndex(item=>item.question_id===q.question_id);go('story');}
function previousQuestion(){const i=state.trail.indexOf(question().question_id);if(i>0)visitQuestion(bank().find(q=>q.question_id===state.trail[i-1]));}
function editAnswers(){visitQuestion(bank().find(q=>q.question_id===state.trail[state.trail.length-1])||bank()[bank().length-1]);}
function submit(choiceId,questionId){const q=question();if(screen!=='story'||!q||q.question_id!==questionId||(choiceId!==null&&!q.choices.some(o=>o.choice_id===choiceId)))return;if(Date.now()<choiceLockedUntil&&choiceId===selected)return;choiceLockedUntil=Date.now()+220;state.answers[q.question_id]=choiceId;selected=choiceId;P.announce('answer',{id:q.question_id,choice:choiceId});persist();if(choiceId===null)advance();else render();}
function advance(){
 const all=bank(),q=question(),i=state.trail.indexOf(q.question_id),nextId=state.trail[i+1];
 if(nextId){visitQuestion(all.find(item=>item.question_id===nextId));return;}
 if(reportReady()){go('report');return;}
 const seq=orderedQuestions(),j=seq.findIndex(item=>item.question_id===q.question_id),ordered=[...seq.slice(j+1),...seq.slice(0,j)];
 const next=ordered.find(item=>!answered(item));
 if(!next){go('lives');return;}
 const first=seq.find(item=>item.life_id===next.life_id);
 if(next.life_id!==q.life_id&&first&&next.question_id===first.question_id&&!state.trail.includes(first.question_id)){enterLife(next.life_id);return;}
 visitQuestion(next);
}
function resume(){const q=question();if(state.started&&q&&['feedback','stage','ending'].includes(state.screen)){if(!state.trail.includes(q.question_id))state.trail.push(q.question_id);if(state.screen==='stage')go('story');else advance();}else if(state.started&&q&&state.screen==='story')go('story');else if(reportReady())go('report');else if(state.started&&!hasFresh()&&hasGap())go('lives');else if(state.started){const l=nextIncomplete();if(l)enterLife(l.id);else go('lives');}else go('lives');}
function home(){let y=TOP+18;txt('测一下你的恋爱人格',PAD,y,12,COL.muted);y+=32;txt('开启多段人生，',PAD,y,30,COL.ink,'600','sans-serif');y+=42;txt('看你是哪一种',PAD,y,30,COL.ink,'600','sans-serif');y+=58;
 drawLifeGrid(c,PAD,y,CW,Math.min(242,H*.28));y+=Math.min(242,H*.28)+24;
 y=wrap('走过六种人生里的选择，测出你在恋爱中的人格类型。',PAD,y,CW,15,COL.ink,25);
 y+=22;if(reportReady()){button('我的报告',PAD,y,CW,42,()=>go('report'));y+=62;}
 y=wrap('娱乐体验 · 非心理诊断',PAD,y,CW,12,COL.muted,20);
 foot(state.started?'继续我的旅程':'开启我的人生',()=>state.started?resume():go('setup'),true,state.started?{label:'重新开始',fn:restart}:null);return y+24;
}
function setup(){let y=heading('','选择你的视角');
 button('女生视角',PAD,y,(CW-12)/2,62,()=>{state.edition='female';render();},state.edition==='female'?'active':'secondary');button('男生视角',PAD+(CW+12)/2,y,(CW-12)/2,62,()=>{state.edition='male';render();},state.edition==='male'?'active':'secondary');y+=92;
 txt('六段人生，36个选择',PAD,y,22,COL.ink,'600','sans-serif');y+=42;
 for(const m of [36]){box(PAD,y,CW,94,state.mode===m?'#eaf8ef':COL.white,state.mode===m?COL.ink:COL.line);txt(m===36?'轻旅程 · 36个选择':'深旅程 · 72个选择',PAD+18,y+17,19,COL.ink,'600');txt(m===36?'走过六段人生，适合第一次探索':'每个阶段多一次抉择，看看细微差异',PAD+18,y+52,12,COL.muted);hit(PAD,y,CW,94,`${m}题`,()=>{state.mode=m;render();});y+=108;}
 foot('开始第一段',start);return y+24;
}
function lifeList(){const list=orderedLives();let y=heading('','补答跳过的情境',`${list.filter(completed).length}/6 段已完成 · ${count()}/${state.mode}`);
 y=wrap('六段人生按固定顺序互相照见。这里只用来补上跳过的选择。',PAD,y,CW,15,COL.ink,25);y+=16;
 list.forEach(l=>{const n=bank().filter(q=>q.life_id===l.id&&validAnswer(q)).length,total=state.mode/6;box(PAD,y,CW,108);drawLifeScene(c,PAD+10,y+10,83,88,Number(l.id.slice(1))-1);txt(l.name,PAD+108,y+17,19,COL.ink,'600','sans-serif');txt(lifeGuide[l.id].tag,PAD+108,y+47,12,COL.muted);txt(n===total?'已完成':`补答 ${n}/${total}`,PAD+108,y+76,12,COL.coral);hit(PAD,y,CW,108,l.name,()=>enterLife(l.id));y+=122;});
 const pending=nextIncomplete();foot(reportReady()?'查看结果':'继续补答',()=>reportReady()?go('report'):pending?enterLife(pending.id):go('home',true));return y;
}
function prologue(){const l=life(),guide=lifeGuide[l.id],n=lifeOrderIds.indexOf(l.id)+1;let y=heading(`第 ${n} 段 / 共 6 段`,l.name,guide.pressure);drawLifeScene(c,PAD,y,CW,204,Number(l.id.slice(1))-1);y+=224;y=wrap(l.background,PAD,y,CW,16,COL.ink,27);y+=26;txt(`这一次，你遇见 ${l.partner_name}`,PAD,y,20,COL.ink,'600','sans-serif');y+=38;y=wrap(l.partner_profile,PAD,y,CW,15,COL.muted,25);y+=28;if(hasGap()){txt('去补答跳过的情境',PAD,y,14,COL.coral);hit(PAD,y-8,CW,36,'去补答跳过的情境',()=>go('lives'));y+=40;}foot('进入这一段',()=>go('story'));return y+30;}
function storyScreen(){const q=question();if(!q)return heading('故事暂时无法打开','请返回人生列表','当前记录未找到对应情境。');let y=TOP+14;
 txt(`${life().name} · ${q.stage_name}`,PAD,y,12,COL.muted);txt(`${count()} / ${state.mode}`,W-PAD-52,y,12,COL.coral);y+=27;
 box(PAD,y,CW,3,COL.line,null,1);if(count()>0)box(PAD,y,CW*(count()/state.mode),3,COL.coral,null,1);y+=17;
 const sceneH=Math.min(158,H*.19);drawLifeScene(c,PAD,y,CW,sceneH,Number(state.lifeId.slice(1))-1);y+=sceneH+19;
 y=wrap(q.title,PAD,y,CW,24,COL.ink,33,'600');y+=14;y=wrap(q.story,PAD,y,CW,16,COL.ink,27);y+=16;txt(q.prompt,PAD,y,15,COL.coral,'600');y+=32;
 q.choices.forEach(o=>{const chosen=selected===o.choice_id,ls=lines(o.text,CW-76,15),bh=Math.max(64,ls.length*24+24);box(PAD,y,CW,bh,chosen?'#eaf8ef':COL.white,chosen?COL.coral:COL.line,12);box(PAD+13,y+17,27,27,chosen?COL.coral:'#f2f5f3',null,14);txt(o.choice_id,PAD+20,y+22,14,chosen?COL.white:COL.muted,'600');wrap(o.text,PAD+51,y+13,CW-76,15,COL.ink,24);hit(PAD,y,CW,bh,o.text,()=>submit(o.choice_id,q.question_id));y+=bh+10;});
 if(!validAnswer(q)){txt('暂时跳过这个情境',PAD+(CW-128)/2,y+15,14,COL.muted);hit(PAD,y,CW,44,'暂时跳过这个情境',()=>submit(null,q.question_id));y+=54;}
 foot('下一题',advance,validAnswer(q),{label:'上一题',fn:previousQuestion,enabled:state.trail.indexOf(q.question_id)>0});return y+12;
}
function radar(result,x,y,w){const cx=x+w/2,cy=y+132,r=Math.min(91,w*.27),ds=data.model.dimensions;
 for(let t=1;t<=4;t++){c.beginPath();ds.forEach((d,i)=>{const a=i*Math.PI*2/9-Math.PI/2,xx=cx+Math.cos(a)*r*t/4,yy=cy+Math.sin(a)*r*t/4;i?c.lineTo(xx,yy):c.moveTo(xx,yy);});c.closePath();c.strokeStyle=COL.line;c.stroke();}
 ds.forEach((d,i)=>{const a=i*Math.PI*2/9-Math.PI/2;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);c.strokeStyle=COL.line;c.stroke();const label=d.name.replace('关系确认需求','确认').replace('情感表达偏好','表达').replace('自主与边界','边界');c.font='11px sans-serif';const xx=cx+Math.cos(a)*(r+25);txt(label,xx-c.measureText(label).width/2,cy+Math.sin(a)*(r+25)-5,11,COL.muted);});
 c.beginPath();ds.forEach((d,i)=>{const a=i*Math.PI*2/9-Math.PI/2,v=(result.scores[d.id]||0)/100,xx=cx+Math.cos(a)*r*v,yy=cy+Math.sin(a)*r*v;i?c.lineTo(xx,yy):c.moveTo(xx,yy);});c.closePath();c.fillStyle='rgba(7,169,86,.15)';c.fill();c.strokeStyle=COL.coral;c.lineWidth=2;c.stroke();c.lineWidth=1;
}
function section(title,y){txt(title,PAD,y,20,COL.ink,'600','sans-serif');return y+37;}
function currentReport(){return buildRelationshipReport(bank(),state.answers);}
const sceneSrc=['scenes/l1.jpg','scenes/l2.jpg','scenes/l3.jpg','scenes/l4.jpg','scenes/l5.jpg','scenes/l6.jpg'];
const portraitSrc={'日历恋人':'portraits/calendar-lover.jpg','边界先行':'portraits/boundary.jpg','有话直说':'portraits/speak.jpg','慢热留白':'portraits/slow.jpg','先试再说':'portraits/trial.jpg','善后专家':'portraits/repair.jpg','以后再说':'portraits/later.jpg','不肯将就':'portraits/refuse.jpg'};
const imageCache={};
function cachedImage(src){if(!src)return null;if(imageCache[src])return imageCache[src];imageCache[src]={img:null};P.loadImage(src,img=>{imageCache[src].img=img;render();});return imageCache[src];}
function portraitImage(name){return cachedImage(portraitSrc[name]);}
function drawLifeScene(ctx,x,y,w,h,index){const art=cachedImage(sceneSrc[index]);const r=Math.min(22,w*.12);if(art&&art.img)drawCover(ctx,art.img,x,y,w,h,r);else{ctx.save();round(ctx,x,y,w,h,r);ctx.fillStyle='#e7ece9';ctx.fill();ctx.restore();}}
function drawLifeGrid(ctx,x,y,w,h){const gap=w*.026,dw=(w-gap*2)/3,dh=(h-gap)/2;for(let i=0;i<6;i++)drawLifeScene(ctx,x+(i%3)*(dw+gap),y+Math.floor(i/3)*(dh+gap),dw,dh,i);}
function drawCover(ctx,img,x,y,w,h,r){ctx.save();round(ctx,x,y,w,h,r);ctx.clip();const ir=img.width/img.height,box=w/h;let sx=0,sy=0,sw=img.width,sh=img.height;if(ir>box){sw=img.height*box;sx=(img.width-sw)/2;}else{sh=img.width/box;sy=(img.height-sh)*.12;}ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);ctx.restore();}

function paintPoster(ctx,w,h,r){
 ctx.fillStyle='#f7f8fa';ctx.fillRect(0,0,w,h);ctx.textBaseline='top';let y=70;const pad=65;
 function text(t,size=30,color='#25362e'){ctx.font=size+'px sans-serif';ctx.fillStyle=color;let line='';for(const ch of t){if(ctx.measureText(line+ch).width>w-pad*2){ctx.fillText(line,pad,y);y+=size*1.5;line=ch;}else line+=ch;}if(line){ctx.fillText(line,pad,y);y+=size*1.5;}y+=12;}
 text(r.title,30);text(r.name+' · '+r.code,60,'#07a956');text(r.line,35);text('本次选择比例，非类型概率',23);
 for(const [axis,a] of Object.entries(r.axes))text(axis+'  '+a.left+' '+Math.round(a.percentLeft)+'% / '+a.right+' '+Math.round(100-a.percentLeft)+'%',25);
 for(const part of r.sections){text(part.title,32,'#07a956');text(part.text,29);}
 text('你的作答线索',30,'#07a956');for(const ev of r.evidence.slice(0,2))text(ev.title+'：'+ev.choiceText,25);text(r.matchingNote,23);text(r.caveat,23);
}
function savePoster(){const r=currentReport();if(!r)return;P.exportPoster((ctx,w,h)=>paintPoster(ctx,w,h,r),ok=>{toast=ok?'长图已生成。':'暂时无法保存，可以截图。';render();});}
function report(){
 const r=currentReport();if(!r)return lifeList();let y=heading(r.code,r.name,r.line);txt('本次选择比例，非类型概率',PAD,y,12,COL.muted);y+=28;
 for(const [axis,a] of Object.entries(r.axes)){txt(axis+'  '+a.left+' '+Math.round(a.percentLeft)+'% / '+a.right+' '+Math.round(100-a.percentLeft)+'%',PAD,y,14,COL.ink);y+=25;box(PAD,y,CW,4,COL.line,null,2);if(a.percentLeft>0)box(PAD,y,CW*a.percentLeft/100,4,COL.coral,null,2);y+=24;}
 if(r.near.length){y=wrap(r.near.join('、')+' 接近中点，换个情境可能换一边。',PAD,y,CW,13,COL.muted,22);y+=16;}
 r.sections.forEach((part,i)=>{y=wrap(String(i+1).padStart(2,'0')+' · '+part.title,PAD,y,CW,20,COL.coral,29,'600');y+=12;y=wrap(part.text,PAD,y,CW,16,COL.ink,27);y+=24;});
 y=wrap(r.matchingNote,PAD,y,CW,13,COL.muted,22);y+=24;
 txt('你的作答线索',PAD,y,18,COL.ink,'600');y+=32;
 for(const ev of r.evidence){y=wrap(ev.axis+' · '+ev.title,PAD,y,CW,13,COL.coral,23);y=wrap(ev.choiceText,PAD,y+5,CW,15,COL.ink,25);y+=18;}
 y=wrap(r.caveat,PAD,y,CW,12,COL.muted,21);y+=18;button('研究依据',PAD,y,CW,42,()=>go('research'));y+=60;
 foot('保存分析长图',savePoster,true,{label:'修改答案',fn:editAnswers});return y;
}
function poster(){return report();}
function research(){let y=heading('参考资料','研究依据');
 const refs=[['四轴含义','Myers & Briggs Foundation：E/I、S/N、T/F、J/P是偏好描述，不是能力或道德高低。'],['没有最佳配对表','Myers & Briggs Foundation 的关系说明明确：没有更成功的固定类型组合。报告中的类型例子为编辑推演。'],['婚姻与人格相似','Dyrenforth等（2010），三国代表性夫妻样本：控制双方各自人格后，相似性解释的满意度差异不足0.5%。PMID:20718544。'],['关系质量','Joel等（2020），43项纵向研究、11196对伴侣：关系本身的感知变量比个体特征更有预测价值；预测关联不等于因果。DOI:10.1073/pnas.1917036117。'],['类型的边界','McCrae与Costa（1989）未支持天然二分类型；本游戏保留百分比及接近中点提示。DOI:10.1111/j.1467-6494.1989.tb00759.x。']];
 for(const [title,body] of refs){y=wrap(title,PAD,y,CW,19,COL.coral,28,'600');y=wrap(body,PAD,y+10,CW,15,COL.ink,26)+24;}
 y=wrap('这些资料支持维度解释与关系观察原则，不验证本游戏题目、昵称、锐评或类型配对。完整链接见仓库 design/RESEARCH.md。',PAD,y,CW,13,COL.muted,23);foot('返回报告',()=>go('report'));return y+24;
}
function library(){let y=heading('','人格图鉴');button('16型原型',PAD,y,(CW-12)/2,42,()=>{libraryKind=16;libraryPage=0;go('library');},libraryKind===16?'active':'secondary');button('24型策略',PAD+(CW+12)/2,y,(CW-12)/2,42,()=>{libraryKind=24;libraryPage=0;go('library');},libraryKind===24?'active':'secondary');y+=65;
 const arr=libraryKind===16?data.types16:data.types24;
 for(const t of arr.slice(libraryPage*8,libraryPage*8+8)){let bh=89+lines(t.description,CW-32,14).length*23;box(PAD,y,CW,bh);txt(t.type_id,PAD+16,y+14,11,COL.coral,'600');wrap(t.name,PAD+16,y+37,CW-32,19,COL.ink,27,'600');wrap(t.description,PAD+16,y+76,CW-32,14,COL.muted,23);y+=bh+14;}
 foot(`第 ${libraryPage+1}/${Math.ceil(arr.length/8)} 页 · 翻页`,()=>{libraryPage=(libraryPage+1)%Math.ceil(arr.length/8);go('library');});return y+12;
}
function settings(){let y=heading('留白与边界','设置与隐私');y=section('你的答案，由你保管',y);y=wrap('答案、所选视角与进度仅保存在当前设备。不会上传服务器，不用于模型训练；保留至你主动清除或微信清理本地数据。',PAD,y,CW,16,COL.ink,27);y+=22;y=wrap('游戏无自动音频。所有剧情可在静音状态完整体验。',PAD,y,CW,15,COL.muted,25);y+=24;button(state.reducedMotion?'减少动态：已开启':'减少动态：已关闭',PAD,y,CW,48,()=>{state.reducedMotion=!state.reducedMotion;persist();render();});y+=68;
 button('清除全部本地记录',PAD,y,CW,48,()=>{confirmAction={title:'清除所有本地记录？',text:'当前答案与进度会被删除，清除后无法恢复。',run:()=>{if(!P.clear()){toast='清除失败，请检查存储权限后重试。';render();return;}state.answers={};state.reflections={};state.trail=[];state.started=false;state.index=0;state.lifeId='L1';restored=false;toast='本地记录已清除。';go('home',true);}};render();});y+=75;y=wrap('平行人生 0.1.0 · 内测版\n娱乐性自我探索，不是心理诊断。',PAD,y,CW,13,COL.muted,23);foot('返回故事',()=>go('home',true));return y+24;
}
function render(){if(screen==='report'&&!reportReady())screen='lives';hits=[];c.clearRect(0,0,W,H);c.fillStyle=COL.paper;c.fillRect(0,0,W,H);c.save();c.beginPath();c.rect(0,TOP,W,BOTTOM-TOP);c.clip();c.translate(0,-scroll);
 // Footer is drawn outside the scroll transform after content.
 const end=({home,setup,lives:lifeList,prologue,story:storyScreen,report,poster,research,library,settings}[screen]||home)();
 c.restore();maxScroll=Math.max(0,end-BOTTOM+12);header();
 if(pendingFooter){const args=pendingFooter;pendingFooter=null;drawFoot(...args);}
 if(scroll>maxScroll){scroll=maxScroll;render();return;}
 if(maxScroll>0){const h=(BOTTOM-TOP)*Math.min(1,(BOTTOM-TOP)/(end-TOP));c.fillStyle='#bdc7b8';round(c,W-6,TOP+scroll/maxScroll*(BOTTOM-TOP-h),3,h,1);c.fill();}
 if(toast||storageIssue){box(PAD,TOP+6,CW,48,'#fff1d8','#d6b888',10);wrap(storageIssue?'本机存储不可用，退出可能丢失进度。':toast,PAD+12,TOP+17,CW-24,12,COL.ink,17);}
 if(confirmAction){c.fillStyle='rgba(22,41,37,.5)';c.fillRect(0,0,W,H);hits=[];const y=H/2-130;box(PAD,y,CW,258,COL.paper,null,22);wrap(confirmAction.title,PAD+20,y+24,CW-40,21,COL.ink,29,'600');wrap(confirmAction.text,PAD+20,y+82,CW-40,15,COL.muted,25);button('返回',PAD+18,y+188,(CW-46)/2,48,()=>{confirmAction=null;render();},'secondary',true);button('确认',PAD+28+(CW-46)/2,y+188,(CW-46)/2,48,()=>{const run=confirmAction.run;confirmAction=null;run();},'primary',true);}
 if(focusIndex>=0&&hits[focusIndex]){const b=hits[focusIndex];round(c,b.x+2,b.y+2,b.w-4,b.h-4,12);c.strokeStyle=COL.coral;c.lineWidth=3;c.stroke();c.lineWidth=1;}
 P.announce('render',{screen,scroll,maxScroll,answered:count(),visited:bank().filter(answered).length,reportReady:reportReady(),reportTitle:screen==='report'?'你在亲密关系里的样子':null,reportCode:screen==='report'?currentReport().code:null,reportName:screen==='report'?currentReport().name:null,reportChapter:screen==='report'?reportPage+1:null,reportKind:screen==='report'?reportKind:null,questionId:screen==='story'?question().question_id:null,selectedChoice:screen==='story'?selected:null,lifeId:state.lifeId,questionIndex:state.index,contentTop:TOP,contentBottom:BOTTOM,buttons:hits.map(b=>({label:b.label,x:b.x,y:b.y,w:b.w,h:b.h,fixed:b.fixed}))});
}
// Defer fixed footer until the clipped scrolling content has been painted.
const drawFoot=foot;let pendingFooter=null;foot=(...args)=>{pendingFooter=args;};
let touch=null;
P.touch(e=>{const t=e.touches[0];if(t)touch={x:t.clientX,y:t.clientY,last:t.clientY,moved:false};},e=>{if(!touch)return;const t=e.touches[0];if(!t)return;if(Math.abs(t.clientY-touch.y)>7)touch.moved=true;if(!confirmAction&&touch.moved){scroll=Math.max(0,Math.min(maxScroll,scroll+touch.last-t.clientY));focusIndex=-1;render();}touch.last=t.clientY;},e=>{if(!touch)return;const t=e.changedTouches&&e.changedTouches[0]||{clientX:touch.x,clientY:touch.last};if(!touch.moved){const b=[...hits].reverse().find(b=>t.clientX>=b.x&&t.clientX<=b.x+b.w&&t.clientY>=b.y&&t.clientY<=b.y+b.h&&(b.fixed||(t.clientY>=TOP&&t.clientY<=BOTTOM)));if(b){toast='';b.fn();}}touch=null;});
if(P.api.__onWheel)P.api.__onWheel(d=>{if(confirmAction)return;scroll=Math.max(0,Math.min(maxScroll,scroll+d));render();});
if(P.api.__onKey)P.api.__onKey(key=>{if(key==='Tab'){focusIndex=(focusIndex+1)%hits.length;const b=hits[focusIndex];if(b&&!b.fixed&&(b.y<TOP||b.y+b.h>BOTTOM)){scroll=Math.max(0,Math.min(maxScroll,scroll+(b.y<TOP?b.y-TOP:b.y+b.h-BOTTOM)));}render();}else if(key==='Enter'||key===' '){const b=hits[focusIndex];if(b)b.fn();}else if(key==='ArrowDown'||key==='PageDown'){scroll=Math.min(maxScroll,scroll+(key==='PageDown'?320:80));render();}else if(key==='ArrowUp'||key==='PageUp'){scroll=Math.max(0,scroll-(key==='PageUp'?320:80));render();}else if(key==='Escape')back();});
P.resize(()=>{W=P.width;H=P.height;CW=W-PAD*2;TOP=P.navBottom;BOTTOM=H-P.bottom-76;scroll=0;touch=null;focusIndex=-1;render();});
P.hide(persist);P.show(render);P.shareMenu();P.announce('launch',{version:'0.1.0',restored});render();
