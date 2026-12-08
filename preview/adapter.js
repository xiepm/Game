(function(){
 'use strict';
 const canvas=document.getElementById('game');
 const viewSize=()=>{const vv=window.visualViewport;return {w:Math.min(vv&&vv.width||innerWidth,430),h:Math.round(vv&&vv.height||innerHeight)};};
 let width=viewSize().w,height=viewSize().h;
 const fit=()=>{const next=viewSize();width=next.w;height=next.h;canvas.style.width=width+'px';canvas.style.height=height+'px';};
 fit();
 let start,move,end,wheel,key,resize;const show=[],hide=[],events=[];
 const point=e=>{const r=canvas.getBoundingClientRect();return {clientX:e.clientX-r.left,clientY:e.clientY-r.top};};
 const touchPoint=e=>point(e.changedTouches[0]);
 canvas.addEventListener('touchstart',e=>{if(!e.changedTouches[0])return;e.preventDefault();if(start)start({touches:[touchPoint(e)]});},{passive:false});
 canvas.addEventListener('touchmove',e=>{if(!e.changedTouches[0])return;e.preventDefault();if(move)move({touches:[touchPoint(e)]});},{passive:false});
 canvas.addEventListener('touchend',e=>{if(!e.changedTouches[0])return;e.preventDefault();if(end)end({changedTouches:[touchPoint(e)]});},{passive:false});
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;try{canvas.setPointerCapture(e.pointerId);}catch(_){}if(start)start({touches:[point(e)]});});
 canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||!e.buttons)return;if(move)move({touches:[point(e)]});});
 canvas.addEventListener('pointerup',e=>{if(e.pointerType==='touch')return;if(end)end({changedTouches:[point(e)]});});
 canvas.addEventListener('wheel',e=>{e.preventDefault();if(wheel)wheel(e.deltaY);},{passive:false});
 addEventListener('keydown',e=>{if(['Tab','Enter',' ','ArrowDown','ArrowUp','Escape','PageDown','PageUp'].includes(e.key)){e.preventDefault();if(key)key(e.key);}});
 document.addEventListener('visibilitychange',()=>{for(const f of(document.hidden?hide:show))f();});
 const onResize=()=>{fit();if(resize)resize({windowWidth:width,windowHeight:height});};
 addEventListener('resize',onResize);
 if(window.visualViewport)window.visualViewport.addEventListener('resize',onResize);
 window.__events=events;
 window.__wx={
  createCanvas:()=>canvas,createImage:()=>new Image(),
  getWindowInfo:()=>({windowWidth:width,windowHeight:height,pixelRatio:devicePixelRatio,safeArea:{top:0,bottom:height-16}}),
  getMenuButtonBoundingClientRect:()=>({left:width-100,top:14,right:width-14,bottom:46,width:86,height:32}),
  getStorageSync:k=>{const raw=localStorage.getItem(k);return raw?JSON.parse(raw):null;},
  setStorageSync:(k,v)=>localStorage.setItem(k,JSON.stringify(v)),removeStorageSync:k=>localStorage.removeItem(k),
  onTouchStart:f=>start=f,onTouchMove:f=>move=f,onTouchEnd:f=>end=f,
  onHide:f=>hide.push(f),onShow:f=>show.push(f),onWindowResize:f=>resize=f,__onWheel:f=>wheel=f,__onKey:f=>key=f,
  __editText:(value,callback)=>{const next=prompt('写下你的真实经历，或修正这段描述（仅存本机，最多600字）',value);callback(next===null?null:next.slice(0,600));},
  showShareMenu:()=>{},shareAppMessage:o=>{if(navigator.share)navigator.share({title:o.title,text:'平行人生：你的恋爱剧本'}).catch(()=>{});else alert('微信小游戏中可使用右上角菜单分享这段旅程。');},
  __exportPoster(draw,height=1920){const poster=document.createElement('canvas');poster.width=1080;poster.height=height;draw(poster.getContext('2d'),1080,height);window.__posterBytes=poster.toDataURL('image/png').length;const link=document.createElement('a');link.href=poster.toDataURL('image/png');link.download='平行人生-人格画像.png';link.click();},
  __audit:(type,detail)=>{events.push({type,detail,time:Date.now()});if(events.length>3000)events.shift();if(type==='render'){document.getElementById('reader').textContent=detail.buttons.map(b=>b.label).join('；');window.__lastRender=detail;}}
 };
})();
