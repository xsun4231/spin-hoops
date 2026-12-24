import {createCardGame,TOTAL} from '../../douyin-card/opencard/src/lib/card-game.ts';
import {createSpinHoops} from '../../douyin-card/src/lib/spin-hoops.js';
const $=id=>document.getElementById(id),dpr=Math.min(3,window.devicePixelRatio||1);
// 文案和 opencard/src/pages/index/index.tsx 里的一致
const TITLES=['手滑了，再来','热热身','有点手感','越投越准','差一球全中','五球全中！'];
const pics={};
for(const n of['bg0','ball','ball_happy','ball_sad','ball_dizzy','board','obs0','pal0','pal1','pal2','pal3','pal0_cheer','pal1_cheer','fx_conf0','fx_conf1','fx_conf2','fx_star0','fx_heart0','fx_dot3']){const i=new Image();i.onload=()=>{pics[n]=i};i.src='art/'+n+(n==='bg0'?'.jpg':'.png')}
const show=(el,on)=>{el.hidden=!on};
function paint(s){
  $('dots').innerHTML='';for(let i=0;i<TOTAL;i++){const d=document.createElement('div');d.className='sh-dot'+(s.shots[i]?' is-'+s.shots[i]:i===s.round&&s.phase!=='over'?' is-now':'');$('dots').append(d)}
  show($('tip'),!!s.tip);$('tip').firstElementChild.textContent=s.tip;
  show($('cheer'),!!s.cheer);const c=$('cheer').firstElementChild;c.textContent=s.cheer;c.className='sh-cheer-text'+(s.cheer==='差一点'?' is-miss':'');
  const n=s.shots.filter(x=>x==='hit').length;show($('over'),s.phase==='over');$('title').textContent=TITLES[n];$('score').textContent=TOTAL+' 投 '+n+' 中';
}
const card=createCardGame(n=>pics[n]||null,paint);window.__card=card;paint(card.state);
function size(w,h){
  $('card').style.width=w+'px';$('card').style.height=h+'px';
  const c=$('hoop'),r=c.getBoundingClientRect();c.width=r.width*dpr;c.height=r.height*dpr;card.resize(c.getContext('2d'),r.width,r.height,dpr);
  document.querySelectorAll('#sizes button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.w===w)));
}
document.querySelectorAll('#sizes button').forEach(b=>b.onclick=()=>size(+b.dataset.w,+b.dataset.h));
size(343,300);
// 网址后面加 ?taplog，每次点击在控制台记一行
const taplog=/[?&]taplog/.test(location.search);$('tap').onclick=()=>{const how=card.tap();if(taplog)console.info('[spin-hoops] tap',Date.now(),how)};$('again').onclick=()=>card.restart();
let full=null,onCard=true,last=0;
(function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(onCard){card.step(dt);card.draw()}requestAnimationFrame(loop)})(0);
const mem={};const storage={getItem:k=>{try{return localStorage.getItem(k)}catch(e){return mem[k]||null}},setItem:(k,v)=>{mem[k]=v;try{localStorage.setItem(k,v)}catch(e){}}};
$('go').onclick=()=>{
  onCard=false;$('feed').style.display='none';$('full').style.display='block';
  if(full){full.resume();return}
  const c=$('game');
  full=createSpinHoops({canvas:c,width:innerWidth,height:innerHeight,dpr:Math.min(2.5,dpr),top:48,createCanvas:()=>document.createElement('canvas'),createImage:()=>new Image(),art:f=>'art/'+f,raf:cb=>{const i=requestAnimationFrame(cb);return()=>cancelAnimationFrame(i)},storage});
  c.addEventListener('pointerdown',e=>{try{c.setPointerCapture(e.pointerId)}catch(x){}full.down(e.clientX,e.clientY,e.timeStamp)});
  c.addEventListener('pointermove',e=>{const all=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const q of all.length?all:[e])full.move(q.clientX,q.clientY,q.timeStamp)});c.addEventListener('pointerup',e=>full.up(e.clientX,e.clientY,e.timeStamp));c.addEventListener('pointercancel',()=>full.cancel());
};
$('back').onclick=()=>{if(full)full.pause();$('full').style.display='none';$('feed').style.display='flex';onCard=true};
