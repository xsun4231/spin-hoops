/* eslint-disable */
// @ts-nocheck
// 由 tools/build-douyin.js 从 game/game.js 生成，不要手改。
export function createSpinHoops(o) {
  const L = {};
  const listen = (t, f) => { (L[t] = L[t] || []).push(f); };
  const fire = (t, x, y, timeStamp) => (L[t] || []).forEach((f) => f({ clientX: x, clientY: y, timeStamp, pointerId: 1, preventDefault() {} }));
  const main = {
    style: {}, addEventListener: listen, setPointerCapture() {},
    getContext: (k) => o.canvas.getContext(k),
    get width() { return o.canvas.width; }, set width(v) { o.canvas.width = v; },
    get height() { return o.canvas.height; }, set height(v) { o.canvas.height = v; },
  };
  const document = {
    getElementById: () => main,
    createElement: () => o.createCanvas(),
    body: { style: {}, appendChild() {}, removeChild() {} },
  };
  const window = {
    innerWidth: o.width, innerHeight: o.height, devicePixelRatio: o.dpr,
    PointerEvent: function () {}, addEventListener: listen,
    __shTop: o.top, __shNoAudio: true, __shArt: o.art,
  };
  const localStorage = o.storage, navigator = {}, performance = { now: () => Date.now() };
  const Image = function () { return o.createImage(); };
  const blit = (g, c, x, y, w, h) => (c.replay ? c.replay(g, x, y, w, h) : g.drawImage(c, x, y, w, h));
  let paused = false, dead = false, pending = null, cancelFrame = null;
  const schedule = () => {
    if (paused || dead || !pending || cancelFrame) return;
    cancelFrame = o.raf(() => {
      cancelFrame = null;
      const cb = pending;
      pending = null;
      if (!cb || dead) return;
      try {
        cb(Date.now());
      } catch (error) {
        console.error('[spin-hoops] frame failed', String(error), error && error.stack);
        if (!pending) pending = cb;
        schedule();
      }
    });
  };
  const requestAnimationFrame = (cb) => { pending = cb; schedule(); };
  const stopFrame = () => { if (cancelFrame) cancelFrame(); cancelFrame = null; };
  {

const DW=360,CAMY=1.6,CAMZ=-3.2,G=14,BR=0.25,RT=0.06,RR=0.55,ELEV=62*Math.PI/180,TAU=Math.PI*2;
const START=[0,0.35,0],CURVE=4,AIM=8,SPINMAX=18.85,INK='#4A3470';
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function clampStar(v){v=v|0;return v<0?0:v>3?3:v}
const FONT='"PingFang SC","HarmonyOS Sans SC","Microsoft YaHei","Noto Sans SC",sans-serif';
const TH=[
  {name:'青草球场',sky:['#93D8FF','#FFF4D6'],sun:'#FFE066',cloud:'#FFFFFF',hillA:'#C6ECB4',hillB:'#A2E4C4',ground:'#9FE5A2',court:'#FFDB8A',obs:'#B79CFF'},
  {name:'夏日海滩',sky:['#6FD0F5','#D9F6F2'],sun:'#FFE066',cloud:'#FFFFFF',hillA:'#7FDDE6',hillB:'#56CBD9',ground:'#FFE6AE',court:'#FFF3D2',obs:'#FF8A8A'},
  {name:'夕阳天台',sky:['#FF9E9E','#FFE9B0'],sun:'#FFF0A8',cloud:'#FFE3D0',hillA:'#FFA9A0',hillB:'#C674A2',ground:'#62C8C4',court:'#93DFD8',obs:'#FFD45C'},
  {name:'星夜祭典',sky:['#27246B','#C56BB7'],sun:'#FFF3B0',cloud:'#8F7DDB',hillA:'#4D3D9C',hillB:'#3F3189',ground:'#5D48B4',court:'#7863D2',obs:'#FFE98A',stars:true}
];
// 关卡。h 篮筐，as 辅助力度，obs 障碍球（mill 是风车）。另外的机关：
// pops 气球（碰一下就破，本关内不再出现）；rings 光圈（同一球先全部穿过，进筐才算）；wind 横风；
// pad 蹦床（球落上去会弹向篮筐）；gate 会开合的滑门；port 传送门（穿进去从篮筐上方掉下来）；
// spin 投得进的转速范围（1 是转满，约 3 圈，负数是逆时针），只在有些转速投不进的关卡写，提示箭头要用；
// g 重力倍数；need 要进几球（h.pos 是每进一球后篮筐挪去的位置）；par 三星允许用几球，默认等于 need。
const LV=[
  {t:0,h:{x:0,y:2.9,z:6.5},as:1,tip:'按住篮球，向上一甩',hint:'flick'},
  {t:0,h:{x:1.1,y:3,z:7},as:1,tip:'往哪边甩，球就往哪边飞',hint:'flick'},
  {t:0,h:{x:0,y:3,z:7},as:1,obs:[{f:.5,r:.34}],spin:[[-1,-.5],[.5,1]],tip:'顺时针画三圈再往左甩，会拐回来',hint:'spin'},
  {t:0,h:{x:-1,y:3.2,z:8},as:1,obs:[{f:.5,r:.36}],spin:[[-1,-.8],[.8,1]],tip:'多画几圈：顺时针右拐，逆时针左拐',hint:'spin'},
  {t:0,h:{x:0,y:3,z:7},as:1,rings:[{f:.55,r:.62}],tip:'先穿过光圈，再进筐才算'},
  {t:0,h:{x:0,y:3,z:7,mx:.8,sp:.6},as:1,tip:'篮筐会动，看准再甩'},
  {t:0,h:{x:0,y:3,z:7},as:1,par:2,pops:[{f:.5,dx:-.95,r:.44},{f:.5,r:.44},{f:.5,dx:.95,r:.44}],tip:'气球一碰就破，先砸开再投'},
  {t:0,h:{x:0,y:3,z:7.5},as:.5,obs:[{f:.5,r:.5,mx:1.2,sp:1.6}]},
  {t:1,h:{x:0,y:3,z:7},as:1,wind:1.5,tip:'有风！往风吹来的那边甩'},
  {t:1,h:{x:.8,y:3.1,z:7,tilt:18},tip:'篮筐歪了，照样能进'},
  {t:1,h:{x:0,y:3,z:8.6},as:1,pad:{z:4.4,r:.8},spin:[[-.6,.6]],tip:'篮筐太远，把球甩到蹦床上弹过去'},
  {t:1,h:{x:0,y:3,z:8,mx:.8,sp:.7},as:.5,obs:[{f:.5,r:.5}],spin:[[-1,-.8],[.8,1]]},
  {t:1,h:{x:-.9,y:3,z:7,pos:[[.9,3.3]]},as:1,need:2,tip:'要进两球，进一球篮筐就挪地方'},
  {t:1,h:{x:0,y:3.2,z:7,my:.6,sp:1}},
  {t:1,h:{x:0,y:3,z:7.5},as:.5,wind:-1.6,obs:[{f:.5,r:.42}],spin:[[-1,-.4]],tip:'顺着风拐，绕过去'},
  {t:1,h:{x:0,y:3,z:7.5},obs:[{f:.52,mill:2,R:.95,r:.38,sp:1.6}],tip:'风车在转，找空档'},
  {t:2,h:{x:0,y:3,z:7.5},as:.8,gate:{f:.5,w:1.1,open:1.7,sp:1.5},tip:'门会开会关，趁门开着甩'},
  {t:2,h:{x:-1.2,y:3.1,z:7.5,tilt:-20},as:.4,obs:[{f:.5,r:.42}],spin:[[-1,-.6],[.9,1]]},
  {t:2,h:{x:1,y:4,z:8.5},as:.6,port:{x:-.7,y:2.6,z:4.6,r:.62},tip:'篮筐够不着，把球甩进传送门'},
  {t:2,h:{x:0,y:3,z:8.5,mx:.9,sp:.8},as:.5,obs:[{f:.5,dx:-1.1,r:.42},{f:.5,dx:1.1,r:.42}]},
  {t:2,h:{x:0,y:3,z:7.5},as:.8,obs:[{f:.5,r:.36}],rings:[{f:.34,dx:-.72,r:.6},{f:.66,dx:-.72,r:.6}],spin:[[.5,1]],tip:'转起来，一条弧线穿过两个光圈'},
  {t:2,h:{x:0,y:3.1,z:7.5,mx:1.1,my:.4,sp:.9},as:.4},
  {t:2,h:{x:0,y:3,z:8.8},as:.8,pad:{z:4.4,r:.75,mx:.9,sp:.9},spin:[[-.6,.7]],tip:'蹦床会跑，等它到中间'},
  {t:2,h:{x:1,y:3,z:8,tilt:20},obs:[{f:.52,mill:3,R:1,r:.34,sp:1.3}],spin:[[-1,-.7],[-.4,1]]},
  {t:3,h:{x:0,y:3.2,z:8},as:.8,g:.45,obs:[{f:.5,r:.55}],spin:[[-.7,-.4],[.4,.7]],tip:'这里重力小，球飞得慢，拐得更弯'},
  {t:3,h:{x:0,y:3.2,z:8.5,mx:1.2,sp:1.1},as:.5,obs:[{f:.48,r:.5,my:.5,sp:2}]},
  {t:3,h:{x:.5,y:4,z:8.5,mx:.9,sp:1.1},as:.6,port:{x:-1.35,y:2.6,z:4.6,r:.6},tip:'出口不动，篮筐会动，算好时间'},
  {t:3,h:{x:-1,y:3,z:7.5,pos:[[1,3.4],[0,3]]},as:.6,need:3,par:5,pops:[{f:.5,dx:-.5,r:.42},{f:.5,dx:.5,r:.42}],tip:'要进三球，气球碍事就砸破它'},
  {t:3,h:{x:0,y:3.3,z:9,mx:1.2,my:.4,sp:1.1,tilt:12},as:.7,obs:[{f:.5,mill:2,R:1.1,r:.34,sp:1.8},{f:.5,r:.28}]},
  {t:3,h:{x:0,y:3,z:8},as:.6,wind:1.6,gate:{f:.5,w:1.05,open:1.8,sp:1.7},tip:'又有风又有门，稳住'},
  {t:3,h:{x:0,y:3.2,z:8},as:.6,g:.45,rings:[{f:.5,r:.6,mx:.9,sp:1.1}],spin:[[-.7,.5]],tip:'光圈会飘，球飞得慢，要提前甩'},
  {t:3,h:{x:-.9,y:3,z:8,pos:[[.9,3.3],[0,3.1]]},as:.6,need:3,par:4,obs:[{f:.5,mill:2,R:1,r:.34,sp:1.5}],tip:'最后一关：绕开风车，连进三球'}
];
// 旧版只有 16 关：旧关卡号 → 现在的位置，用来换算旧存档。
const OLD=[0,1,2,3,5,7,9,11,13,15,17,19,21,23,25,28],SAVE_N=2;
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let W=0,H=0,S=1,SC=1,DH=640,OX=0,HZ=330,BY=549,F=560,HR=44,TOP=0,TOPPX=0,CAPPX=0;
let scr='play',L=0,lv=LV[0],th=TH[0],T=0,goals=0,left=0,thrown=0,done=null,doneT=0,shot=null,nextT=0;
let cheerT=0,cheerMsg='',shake=0,netS=0,rimS=0,menuT=0,resT=0,lastStars=0,starShown=0,cover=false;
let say='',sayT=0,dry=false;
let HP={x:0,y:3,z:7,tilt:0},OB=[],MILLS=[],RG=[],GT=null,PD=null,PT=null,GV=G,WIND=0,noNet=false,menuPage=0,parts=[],hits=[],pressed=null,ac=null;
const SP={pals:[],obs:[]};
const ART={};let artDirty=false;
function img(n){let a=ART[n];if(!a){a=ART[n]={im:new Image(),ok:false};a.im.onload=()=>{a.ok=true;artDirty=true};a.im.onerror=()=>{a.bad=true};a.im.src=window.__shArt?window.__shArt(n):'art/'+n}return a.ok?a.im:null}
['ball','ball_dizzy','ball_happy','ball_sad','board','hub','obs0','obs1','obs2','obs3','obs_mill','ui_pill','ui_bubble','cheer0','cheer1','cheer2',
 'cloud0','cloud1','cloud2','cloud3','pal0','pal1','pal2','pal3','pal0_cheer','pal1_cheer','pal2_cheer','pal3_cheer',
 'fx_conf0','fx_conf1','fx_conf2','fx_conf3','fx_conf4','fx_dot0','fx_dot1','fx_dot2','fx_dot3','fx_dot4','fx_star0','fx_star1','fx_heart0','fx_heart1','fx_spark0','fx_spark1'].forEach(n=>img(n+'.png'));
['bg0','bg1','bg2','bg3'].forEach(n=>img(n+'.jpg'));
const BG_GF=[.66,.71,.7,.665],OBS_META={obs0:[1,.56],obs1:[.78,.52],obs2:[.88,.56],obs3:[.86,.6],obs_mill:[.95,.52]};
let BGK=null,ballFace=null,ballSq=0;
const hand={pid:-1,grab:false,x:0,y:0,sx:0,sy:0,spin:0,rot:0,samples:[],lv:null,tick:0};
// 存档。普通浏览器和抖音用 localStorage。
// 小红书小工具按官方文档（§3.6/§3.7）：客户端 9.46+ 用 xhs.miniTool 的 getStorage/setStorage；
// 明确低于 9.46 才用 localStorage；版本未知、方法缺失或读取失败时只留在内存里，不回退、也不拿默认值覆盖。
const KEY='spinhoops.v2';
let save={n:SAVE_N,lv:0,top:0,stars:[],mute:false},saveMode='local',saveDirty=false,saveTouched=false;
const xhsTool=()=>{try{const x=window.xhs;return(x&&x.miniTool)||null}catch(e){return null}};
const xhsHas=n=>{const m=xhsTool();return!!m&&typeof m[n]==='function'};
const readBV=o=>{const v=o&&o.miniToolEnv&&o.miniToolEnv.buildVersion;if(typeof v!=='number'&&typeof v!=='string')return null;if(!/^[1-9]\d{6,}$/.test(String(v)))return null;const n=Number(v);return Number.isSafeInteger(n)?n:null};
let xhsVerP=null;
function xhsVersion(){
  if(xhsVerP)return xhsVerP;
  xhsVerP=new Promise(res=>{
    try{const x=window.xhs,v=readBV(x&&x.launchOptions);if(v!==null)return res(Math.floor(v/1000));
      if(!xhsHas('getLaunchOptions'))return res(null);
      Promise.resolve(xhsTool().getLaunchOptions()).then(o=>{const b=readBV(o);res(b===null?null:Math.floor(b/1000))},()=>res(null));
    }catch(e){res(null)}
  });
  return xhsVerP;
}
function absorb(r,merge){
  if(!r||typeof r!=='object')return;
  if(r.n!==SAVE_N){
    const o=r,at=i=>OLD[clamp(i|0,0,OLD.length-1)];r=Object.assign({},o,{lv:at(o.lv),stars:[]});
    if(Array.isArray(o.stars))OLD.forEach((n,i)=>{r.stars[n]=o.stars[i]});
    if(o.top!=null)r.top=at(o.top);
  }
  const st=Array.isArray(r.stars)?LV.map((_,i)=>clampStar(r.stars[i])):[];
  // top：打到过的最远一关，决定选关里哪些能点。旧存档没有这一项，用关卡号和星级推出来。
  const top=Math.max(r.lv|0,r.top|0,st.reduce((m,v,i)=>v?i+1:m,0));
  save.top=Math.min(Math.max(save.top,top),LV.length-1);
  if(merge){save.stars=LV.map((_,i)=>Math.max(clampStar(save.stars[i]),st[i]|0));return}
  if(r.lv>=0&&r.lv<LV.length)save.lv=r.lv|0;
  save.stars=st;save.mute=r.mute===true;
}
function writeSave(){
  const data=JSON.stringify(save);
  if(saveMode==='local'){try{localStorage.setItem(KEY,data)}catch(e){}}
  else if(saveMode==='xhs'){try{Promise.resolve(xhsTool().setStorage({key:KEY,data})).catch(()=>{})}catch(e){}}
  else if(saveMode==='pending')saveDirty=true;
}
const persist=()=>{saveTouched=true;writeSave()};
if(!xhsTool()){
  try{absorb(JSON.parse(localStorage.getItem(KEY)))}catch(e){}
}else{
  saveMode='pending';
  xhsVersion().then(v=>{
    if(v===null){saveMode='none';return null}
    if(v>=9460){
      if(!xhsHas('getStorage')||!xhsHas('setStorage')){saveMode='none';return null}
      return Promise.resolve(xhsTool().getStorage({key:KEY})).then(r=>{const d=r&&r.data;saveMode='xhs';let o=null;if(d!=null&&d!=='')try{o=JSON.parse(d)}catch(e){}return o});
    }
    saveMode='local';
    let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}return o;
  }).then(r=>{
    if(r){const fresh=!saveTouched;absorb(r,!fresh);if(fresh&&scr==='play'&&L===0&&!thrown&&!done&&!shot)startLevel(save.lv)}
    if(saveDirty&&saveMode!=='none'){saveDirty=false;writeSave()}
  },()=>{saveMode='none'});
}
const starTotal=()=>save.stars.reduce((a,b)=>a+(b|0),0);
const needOf=()=>lv.need||1,starsFor=n=>{const p=lv.par||needOf();return n<=p?3:n===p+1?2:1};


function P(x,y,z){const d=z-CAMZ,k=F/d;return{x:180+x*k,y:HZ-(y-CAMY)*k,k}}
function vIdeal(h){const D=h.z,c=Math.cos(ELEV);return Math.sqrt(GV*D*D/(2*c*c*(D*Math.tan(ELEV)-(h.y-START[1]))))}
function yAt(z,v){const c=Math.cos(ELEV);return START[1]+Math.tan(ELEV)*z-GV*z*z/(2*v*v*c*c)}

function tone(f,d,type,vol,slide){
  if(!ac||save.mute)return;
  try{
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
    o.type=type||'sine';o.frequency.setValueAtTime(f,t);
    if(slide)o.frequency.exponentialRampToValueAtTime(f*slide,t+d);
    g.gain.setValueAtTime(vol||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d);
  }catch(e){}
}
function noise(d,vol){
  if(!ac||save.mute)return;
  try{
    const n=Math.floor(ac.sampleRate*d),buf=ac.createBuffer(1,n,ac.sampleRate),a=buf.getChannelData(0);
    for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
    const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();
    f.type='bandpass';f.frequency.value=2400;s.buffer=buf;g.gain.value=vol||.2;
    s.connect(f);f.connect(g);g.connect(ac.destination);s.start();
  }catch(e){}
}
// 振动：小红书里用 vibrateShort（9.50+），并跳过转球时的高频小振动；其他环境用 navigator.vibrate。
let xhsVib=false;
if(xhsTool())xhsVersion().then(v=>{xhsVib=v!==null&&v>=9500&&xhsHas('vibrateShort')});
const buzz=ms=>{if(dry)return;try{
  if(xhsTool()){if(xhsVib&&ms>=10)Promise.resolve(xhsTool().vibrateShort({type:ms>=30?'medium':'light'})).catch(()=>{});return}
  navigator.vibrate&&navigator.vibrate(ms);
}catch(e){}};
// 预演（rehearse）时换成不出声的那一套。
const SFX={
  tick:p=>tone(500+p*500,.05,'triangle',.06),
  throw:()=>tone(300,.18,'sine',.12,2.2),
  bounce:()=>tone(150,.12,'sine',.2,.6),
  rim:()=>tone(620,.12,'square',.07,.8),
  boing:()=>tone(240,.2,'triangle',.14,1.8),
  pop:()=>{noise(.09,.3);tone(520,.08,'square',.08,.4)},
  ring:()=>[880,1175].forEach((f,i)=>setTimeout(()=>tone(f,.16,'triangle',.13),i*60)),
  spring:()=>tone(180,.3,'triangle',.18,3),
  warp:()=>tone(900,.3,'sine',.13,.3),
  nope:()=>tone(260,.2,'triangle',.12,.7),
  goal:()=>{noise(.25,.22);[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.22,'triangle',.14),i*80))},
  win:()=>[523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>tone(f,.3,'triangle',.14),i*110)),
  fail:()=>[392,330,262].forEach((f,i)=>setTimeout(()=>tone(f,.3,'triangle',.12),i*140)),
  tap:()=>tone(700,.06,'triangle',.08)
};
const HUSH={};for(const k in SFX)HUSH[k]=()=>{};
let sfx=SFX;

const rrT=(x,y,w,h,r)=>c=>{c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const circT=(x,y,r)=>c=>{c.moveTo(x+r,y);c.arc(x,y,r,0,TAU);c.closePath()};
const ellT=(x,y,rx,ry,rot)=>c=>{rot=rot||0;c.moveTo(x+rx*Math.cos(rot),y+rx*Math.sin(rot));c.ellipse(x,y,rx,ry,rot,0,TAU);c.closePath()};
const cloudT=(x,y,k)=>c=>{const p=(a,b)=>[x+a*k,y+b*k];c.moveTo(...p(-38,20));c.bezierCurveTo(...p(-58,18),...p(-56,-8),...p(-36,-7));c.bezierCurveTo(...p(-34,-32),...p(-2,-38),...p(6,-17));c.bezierCurveTo(...p(18,-32),...p(42,-20),...p(36,-3));c.bezierCurveTo(...p(54,-2),...p(52,20),...p(34,20));c.closePath()};
const starT=(x,y,r)=>c=>{for(let j=0;j<10;j++){const a=(-90+36*j)*Math.PI/180,q=j%2?r*.52:r;c[j?'lineTo':'moveTo'](x+q*Math.cos(a),y+q*Math.sin(a))}c.closePath()};

function puff(c,trace,fill,o){
  o=o||{};
  const d=o.d||[4,6];
  c.save();
  if(o.drop!==false){c.shadowColor='rgba(59,42,106,.24)';c.shadowBlur=5*S;c.shadowOffsetX=0;c.shadowOffsetY=5*S}
  c.fillStyle=fill;c.beginPath();trace(c);c.fill();
  c.restore();
  c.save();c.beginPath();trace(c);c.clip();
  c.shadowBlur=(o.blur||6)*S;
  c.fillStyle='#6A2C7A';c.shadowColor='rgba(106,44,122,'+(o.dark||.3)+')';c.shadowOffsetX=-d[0]*S;c.shadowOffsetY=-d[1]*S;
  c.beginPath();c.rect(-3000,-3000,6000,6000);trace(c);c.fill('evenodd');
  c.fillStyle='#fff';c.shadowColor='rgba(255,255,255,'+(o.light||.6)+')';c.shadowOffsetX=d[0]*S;c.shadowOffsetY=d[1]*S;
  c.beginPath();c.rect(-3000,-3000,6000,6000);trace(c);c.fill('evenodd');
  c.restore();
  if(o.line!==false){c.lineWidth=o.lw||3.2;c.strokeStyle=INK;c.lineJoin='round';c.lineCap='round';c.beginPath();trace(c);c.stroke()}
}
function sprite(w,h,ax,ay,draw){
  const c=document.createElement('canvas');
  c.width=Math.max(2,Math.ceil(w*S));c.height=Math.max(2,Math.ceil(h*S));
  const x=c.getContext('2d');x.scale(S,S);x.translate(ax,ay);draw(x);
  return{c,w,h,ax,ay};
}
function put(sp,x,y,sc,rot,sy){
  sc=sc||1;sy=sy||sc;
  if(rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);blit(ctx,sp.c,-sp.ax*sc,-sp.ay*sy,sp.w*sc,sp.h*sy);ctx.restore()}
  else blit(ctx,sp.c,x-sp.ax*sc,y-sp.ay*sy,sp.w*sc,sp.h*sy);
}

function bakeStatic(){
  SP.ball=sprite(104,104,52,52,c=>puff(c,circT(0,0,44),'#FF9838',{line:false,drop:false,dark:.46,light:.6,blur:9,d:[6,8]}));
  SP.mini=sprite(30,34,15,15,c=>puff(c,circT(0,0,9),'#FF9838',{line:false,dark:.4,light:.55,blur:3,d:[2,3]}));
  SP.deco=sprite(104,104,52,52,c=>{
    const b=44;
    c.strokeStyle='#D9631A';c.lineWidth=3.2;c.lineCap='round';
    c.beginPath();c.moveTo(-b*.95,0);c.lineTo(b*.95,0);
    c.moveTo(-b*.7,-b*.66);c.quadraticCurveTo(0,-b*.12,b*.7,-b*.66);
    c.moveTo(-b*.7,b*.66);c.quadraticCurveTo(0,b*.12,b*.7,b*.66);c.stroke();
    c.fillStyle=INK;c.beginPath();c.arc(-b*.3,1,4,0,TAU);c.arc(b*.3,1,4,0,TAU);c.fill();
    c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(-6,9);c.quadraticCurveTo(0,18,6,9);c.stroke();
    c.globalAlpha=.75;c.fillStyle='#FF5F86';
    c.beginPath();c.ellipse(-b*.52,10,6,3.6,0,0,TAU);c.fill();c.beginPath();c.ellipse(b*.52,10,6,3.6,0,0,TAU);c.fill();
  });
  SP.pals=[['#FFFFFF',1],['#FFDC78',0],['#AFE0FF',1],['#FFFFFF',0]].map(([col,bunny])=>sprite(64,84,32,54,c=>{
    const o={lw:2.5,blur:4,d:[2.5,4]};
    c.scale(.9,.9);
    puff(c,ellT(-21,-12,10,5,Math.PI/2-.49),col,o);puff(c,ellT(21,-12,10,5,Math.PI/2+.49),col,o);
    if(bunny){puff(c,ellT(-8,-31,14,5.5,Math.PI/2),col,o);puff(c,ellT(8,-31,14,5.5,Math.PI/2),col,o)}
    else{puff(c,circT(-13,-18,7),col,o);puff(c,circT(13,-18,7),col,o)}
    puff(c,rrT(-18,-21,36,44,18),col,o);
    c.fillStyle=INK;c.beginPath();c.arc(-7,-5,2.7,0,TAU);c.arc(7,-5,2.7,0,TAU);c.fill();
    c.fillStyle='#FF6B81';c.strokeStyle=INK;c.lineWidth=1.6;c.lineJoin='round';
    c.beginPath();c.moveTo(-5,2);c.quadraticCurveTo(0,12,5,2);c.closePath();c.fill();c.stroke();
    c.globalAlpha=.75;c.fillStyle='#FF8FA3';
    c.beginPath();c.ellipse(-12,2,3.6,2.2,0,0,TAU);c.fill();c.beginPath();c.ellipse(12,2,3.6,2.2,0,0,TAU);c.fill();
  }));
}
function obsSprite(r,col,name){
  const oi=img(name+'.png');
  if(oi){const mt=OBS_META[name],w=2*r/mt[0],h=w*oi.height/oi.width,m=Math.max(w,h)*.65+4;return sprite(m*2,m*2,m,m,c=>c.drawImage(oi,-w/2,-mt[1]*h,w,h))}
  const m=r+12;
  return sprite(m*2,m*2+6,m,m,c=>{
    puff(c,circT(0,0,r),col,{lw:Math.max(2.2,r*.11),blur:r*.2,d:[r*.13,r*.2]});
    const e=r*.3;
    c.strokeStyle=INK;c.lineWidth=Math.max(1.8,r*.09);c.lineCap='round';
    c.beginPath();c.moveTo(-e*1.6,-r*.36);c.lineTo(-e*.4,-r*.2);c.moveTo(e*1.6,-r*.36);c.lineTo(e*.4,-r*.2);c.stroke();
    c.fillStyle=INK;c.beginPath();c.arc(-e,0,r*.09,0,TAU);c.arc(e,0,r*.09,0,TAU);c.fill();
    c.beginPath();c.moveTo(-r*.16,r*.36);c.quadraticCurveTo(0,r*.22,r*.16,r*.36);c.stroke();
    c.globalAlpha=.6;c.fillStyle='#FF6B81';
    c.beginPath();c.ellipse(-r*.56,r*.2,r*.14,r*.09,0,0,TAU);c.fill();c.beginPath();c.ellipse(r*.56,r*.2,r*.14,r*.09,0,0,TAU);c.fill();
  });
}
// 气球：圆身子加一截绳子
function popSprite(r,i){
  const col=['#FF8FA3','#FFD45C','#8FD0FF','#B79CFF'][i%4],m=r*1.35+6;
  return sprite(m*2,m*2+r*1.3,m,m,c=>{
    c.strokeStyle=INK;c.lineWidth=Math.max(1.6,r*.07);c.lineCap='round';c.beginPath();c.moveTo(0,r*1.1);c.quadraticCurveTo(r*.4,r*1.6,0,r*2.1);c.stroke();
    puff(c,k=>{k.moveTo(-r*.2,r*1.26);k.lineTo(0,r*.96);k.lineTo(r*.2,r*1.26);k.closePath()},col,{lw:Math.max(1.8,r*.09),blur:r*.1,d:[1,2],drop:false});
    puff(c,ellT(0,0,r*.94,r*1.06),col,{lw:Math.max(2.2,r*.11),blur:r*.2,d:[r*.13,r*.2]});
    c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-r*.38,-r*.45,r*.13,r*.24,.6,0,TAU);c.fill();
  });
}
function bakeLevel(){
  const x0=-OX-40,x1=DW+OX+40,hz=lv.h.z;
  SP.bg=sprite(DW+OX*2,DH,OX,0,c=>{
    const bi=img('bg'+lv.t+'.jpg');BGK=null;
    if(bi){
      const gf=BG_GF[lv.t],gy=HZ+16,k=Math.max((DW+OX*2)/720,gy/(gf*1280),(DH-gy)/((1-gf)*1280));
      BGK={k,top:gy-gf*1280*k,left:180-360*k};c.drawImage(bi,BGK.left,BGK.top,720*k,1280*k);
    }else{
    const g=c.createLinearGradient(0,0,0,HZ+30);g.addColorStop(0,th.sky[0]);g.addColorStop(1,th.sky[1]);
    c.fillStyle=g;c.fillRect(-OX,0,DW+OX*2,DH);
    if(th.stars){let s=7;const r=()=>(s=(s*1664525+1013904223)%4294967296)/4294967296;c.fillStyle='#FFF8D6';for(let i=0;i<60;i++){c.globalAlpha=.4+r()*.6;c.beginPath();c.arc(-OX+r()*(DW+OX*2),110+r()*(HZ-130),.8+r()*1.8,0,TAU);c.fill()}c.globalAlpha=1}
    puff(c,circT(296,HZ-154,30),th.sun);
    [[64,-104,1.1],[250,-68,.75],[128,-30,.55]].forEach(q=>puff(c,cloudT(q[0],HZ+q[1],q[2]),th.cloud,{lw:2.8}));
    const hill=(off,pk,base)=>k=>{k.moveTo(x0,HZ+60);k.lineTo(x0,HZ+base);for(let x=x0+off;x<x1;x+=124)k.quadraticCurveTo(x+62,HZ-pk-((Math.round(x/124)&1)*18),x+124,HZ+base);k.lineTo(x1,HZ+60);k.closePath()};
    puff(c,hill(-30,92,14),th.hillA);puff(c,hill(-92,60,24),th.hillB);
    puff(c,k=>{k.moveTo(x0,DH+40);k.lineTo(x0,HZ+22);k.quadraticCurveTo(180,HZ-2,x1,HZ+22);k.lineTo(x1,DH+40);k.closePath()},th.ground,{blur:10,d:[0,8]});
    }
    const a=P(-2.3,0,hz+1.3),b=P(2.3,0,hz+1.3),n1=P(-2.3,0,-2.2),n2=P(2.3,0,-2.2);
    puff(c,k=>{k.moveTo(n1.x,n1.y);k.lineTo(a.x,a.y);k.quadraticCurveTo(180,a.y-8,b.x,b.y);k.lineTo(n2.x,n2.y);k.closePath()},th.court,{blur:10,d:[5,7]});
    const ring=(z,r)=>{c.beginPath();for(let i=0;i<=40;i++){const an=i/40*TAU,q=P(Math.cos(an)*r,0,z+Math.sin(an)*r);c[i?'lineTo':'moveTo'](q.x,q.y)}c.closePath();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=5;c.lineJoin='round';c.stroke()};
    ring(hz-1.6,1.25);ring(0,.62);
  });
  const hk=F/(hz-CAMZ);
  SP.board=sprite(1.9*hk+20,1.4*hk+24,.95*hk+10,1.25*hk+8,c=>{
    const bi=img('board.png');
    if(bi){const w=1.56*hk,h=w*bi.height/bi.width;c.drawImage(bi,-w/2,-.6*hk-h/2,w,h);return}
    puff(c,rrT(-.735*hk,-1.1*hk,1.47*hk,1*hk,.24*hk),'#FFFFFF',{lw:Math.max(2.4,hk*.06),blur:hk*.1,d:[hk*.06,hk*.09]});
    c.strokeStyle='#FF8FA3';c.lineWidth=hk*.066;c.lineJoin='round';c.beginPath();rrT(-.28*hk,-.68*hk,.56*hk,.45*hk,.12*hk)(c);c.stroke();
  });
  SP.obs=OB.map((o,i)=>o.pop?popSprite(o.r*F/(o.z0-CAMZ),i):obsSprite(o.r*F/(o.z0-CAMZ),o.mill?'#FF8FA3':th.obs,o.mill?'obs_mill':'obs'+lv.t));
  document.body.style.background=th.sky[0];
}
// 顶部避让：刘海安全区，以及小红书胶囊按钮（9.55+ 的 getWindowInfo 给出 menuButtons.capsule）。
function safeTop(){
  if(typeof window.__shTop==='number')return window.__shTop;// 抖音落地页由外层量好顶栏高度传进来
  try{const d=document.createElement('div');d.style.cssText='position:fixed;top:0;left:0;width:1px;height:env(safe-area-inset-top);visibility:hidden';
    document.body.appendChild(d);const h=d.offsetHeight||0;document.body.removeChild(d);return h}catch(e){return 0}
}
if(xhsHas('getWindowInfo'))xhsVersion().then(v=>{
  if(v===null||v<9550)return;
  return Promise.resolve(xhsTool().getWindowInfo()).then(w=>{
    const c=w&&w.menuButtons&&w.menuButtons.capsule;if(!c)return;
    const b=typeof c.bottom==='number'?c.bottom:(+c.top||0)+(+c.height||0);
    if(b>0&&b<200){CAPPX=b+6;resize()}
  });
}).catch(()=>{});
function resize(){
  const dpr=Math.min(window.devicePixelRatio||1,2.5);
  W=window.innerWidth;H=window.innerHeight;
  if(!(W>0&&H>0)){W=0;return}// 容器还没给尺寸，等下一帧再量
  TOPPX=Math.max(safeTop(),CAPPX);
  SC=Math.min(W/DW,(H-TOPPX)/560);S=SC*dpr;DH=H/SC;OX=(W/SC-DW)/2;TOP=TOPPX/SC;
  fitView();
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px';
  bakeStatic();bakeLevel();
}

// 这一关出手要瞄准的点：有传送门瞄传送门，有蹦床瞄蹦床，否则瞄篮筐。
const aimAt=()=>PT||PD||lv.h;
function viewTop(){
  const r=(y,z)=>(y-CAMY)/(z-CAMZ),h=lv.h,v=vIdeal(aimAt())*1.06,vy=v*Math.sin(ELEV),vh=v*Math.cos(ELEV);
  let t=Math.max(r(START[1]+vy*vy/(2*GV)+BR,vh*vy/GV),r(h.y+1.25+(h.my||0),h.z));
  for(const o of OB){const y=o.mill?o.mill.y+o.mill.R+o.r:o.by+Math.abs(o.d.my||0)+o.r;t=Math.max(t,r(y,o.z0))}
  for(const q of h.pos||[])t=Math.max(t,r(q[1]+1.25,h.z));
  for(const o of RG)t=Math.max(t,r(o.by+Math.abs(o.d.my||0)+o.r+.1,o.z));
  if(GT)t=Math.max(t,r(GT.y+GT.hh+.2,GT.z));
  if(PD)t=Math.max(t,r(BR+PD.vy*PD.vy/(2*GV)+BR,PD.z+vh*PD.vy/GV));
  if(PT)t=Math.max(t,r(PT.oy+.35,h.z),r(PT.y+PT.r,PT.z));
  return Math.max(.56,t+.03);
}
function fitView(){
  if(!DH)return;
  const t=viewTop(),m=(cover?150:66)+TOP;// 顶上只留关卡号和星星那一行；封面图还要放标题，多留一些
  F=Math.min(560,(DH-m-30)/(t+.47));{const lb=m+t*F,ub=DH-30-.47*F;HZ=Math.round(lb+Math.max(0,ub-lb)*.4)}BY=P(START[0],START[1],START[2]).y;HR=BR*F/(-CAMZ);
}
function startLevel(i){
  L=i;lv=Object.assign({},LV[i]);lv.h=Object.assign({},lv.h);GV=G*(lv.g||1);WIND=lv.wind||0;th=TH[lv.t];T=0;goals=0;thrown=0;left=1e9;done=null;shot=null;parts=[];cheerT=0;netS=0;nextT=0;starShown=0;lastStars=0;
  hand.grab=false;hand.spin=0;sayT=0;
  OB=[];MILLS=[];PD=PT=GT=null;
  if(lv.port){const o=lv.port;PT={x:o.x,y:o.y,z:o.z,r:o.r,ox:lv.h.x,oy:lv.h.y+1.7,oz:lv.h.z,hit:0}}
  if(lv.pad){// 起跳速度按「正中蹦床的那一球」算，让它刚好落进篮筐
    const o=lv.pad,z=o.z;PD={bx:lv.h.x*z/lv.h.z,x:lv.h.x*z/lv.h.z,y:BR,z,r:o.r,mx:o.mx||0,sp:o.sp||0,vy:0,hit:0};
    const t=(lv.h.z-z)/(vIdeal(PD)*Math.cos(ELEV));PD.vy=(lv.h.y-BR+GV*t*t/2)/t;
  }
  const v=vIdeal(lv.h);
  RG=(lv.rings||[]).map(o=>({d:o,bx:lv.h.x*o.f+(o.dx||0),by:yAt(lv.h.z*o.f,v)+(o.dy||0),x:0,y:0,z:lv.h.z*o.f,r:o.r,on:false,hit:0}));
  if(lv.gate){const o=lv.gate,z=lv.h.z*o.f;GT={x:lv.h.x*o.f,y:yAt(z,v),z,w:o.w,hh:.55,open:o.open,sp:o.sp,gap:0,hit:0}}
  (lv.obs||[]).forEach(o=>{
    const z=lv.h.z*o.f,cx=lv.h.x*o.f+(o.dx||0),cy=yAt(z,v)+(o.dy||0);
    if(o.mill){const m={x:cx,y:cy,z,R:o.R,n:o.mill,sp:o.sp};MILLS.push(m);for(let k=0;k<o.mill;k++)OB.push({mill:m,i:k,r:o.r,z0:z,p:[cx,cy,z],hit:0})}
    else OB.push({d:o,bx:cx,by:cy,r:o.r,z0:z,p:[cx,cy,z],hit:0});
  });
  (lv.pops||[]).forEach(o=>{const z=lv.h.z*o.f,x=lv.h.pos?o.dx||0:lv.h.x*o.f+(o.dx||0),y=yAt(z,v)+(o.dy||0);OB.push({pop:true,d:o,bx:x,by:y,r:o.r,z0:z,p:[x,y,z],hit:0})});
  const f0=F,h0=HZ;fitView();if(f0!==F||h0!==HZ)bakeStatic();
  moveWorld();netReset();bakeLevel();
  if(lv.hint)lv.demo=guideFor(lv.hint==='spin'?1:0).ang;
}
function moveWorld(){
  for(const o of RG){const d=o.d,s=d.sp||0;o.x=o.bx+(d.mx||0)*Math.sin(T*s);o.y=o.by+(d.my||0)*Math.cos(T*s)}
  if(PD)PD.x=PD.bx+PD.mx*Math.sin(T*PD.sp);
  if(GT)GT.gap=GT.open*clamp(.5-.75*Math.cos(T*GT.sp),0,1);// 全关和全开各停一小会儿
  const h=lv.h,sp=h.sp||0;
  HP.x=h.x+(h.mx||0)*Math.sin(T*sp);HP.y=h.y+(h.my||0)*Math.sin(T*sp*1.3+1);HP.z=h.z;HP.tilt=(h.tilt||0)*Math.PI/180;
  OB.forEach(o=>{
    if(o.mill){const a=T*o.mill.sp+o.i*TAU/o.mill.n;o.p[0]=o.mill.x+Math.cos(a)*o.mill.R;o.p[1]=o.mill.y+Math.sin(a)*o.mill.R}
    else{const d=o.d,s=d.sp||0;o.p[0]=o.bx+(d.mx||0)*Math.sin(T*s);o.p[1]=o.by+(d.my||0)*Math.cos(T*s)}
  });
}
function ballOf(v,phi,s){
  const vh=v*Math.cos(ELEV);
  return{p:START.slice(),v:[vh*Math.tan(phi),v*Math.sin(ELEV),vh],s,mg:CURVE*s/vh,w:s?s*SPINMAX*1.3:6,t:0,b:0,touched:false,scored:false,st:0,rot:hand.rot,ph:null,trail:[]};
}
function launch(v,phi,s){
  if(shot||left<=0||done)return false;
  shot=ballOf(v,phi,s);shot.cast={v,phi,s,T};
  RG.forEach(o=>{o.on=false});
  left--;thrown++;sfx.throw();
  return true;
}
function burst(x,y,n,up){
  if(dry)return;
  const cols=['#FF6B81','#FFD45C','#6BD6C9','#8FA8FF','#FFFFFF'];
  for(let i=0;i<n;i++){const a=Math.random()*TAU,sp=60+Math.random()*220;parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(up||0),g:420,life:1+Math.random()*.8,t:0,c:cols[i%5],ci:i%5,s:3+Math.random()*4,r:Math.random()*TAU,vr:(Math.random()-.5)*12,k:i%7===6?3:i%7===5?4:i%3})}
}
function goal(b){
  b.scored=true;b.st=b.t;
  if(dry)return;
  goals++;
  b.v[0]*=.15;b.v[2]*=.1;if(b.v[1]>-2)b.v[1]=-2;
  const swish=!b.touched,curve=Math.abs(b.s)>.3;
  cheerMsg=curve?'弧线球！':swish?'空心！':'好球！';
  cheerT=1.9;shake=9;netS=1;sfx.goal();buzz(40);
  const q=P(HP.x,HP.y,HP.z);burst(q.x,q.y,26,60);
  for(let i=0;i<46;i++)parts.push({x:-OX+Math.random()*(DW+OX*2),y:104+Math.random()*16,vx:(Math.random()-.5)*90,vy:30+Math.random()*120,g:160,life:1.6+Math.random(),t:0,c:['#FF6B81','#FFD45C','#6BD6C9','#8FA8FF','#FFFFFF'][i%5],ci:i%5,s:3+Math.random()*4,r:Math.random()*TAU,vr:(Math.random()-.5)*12,k:i%9===8?4:i%3});
  if(goals<needOf())return;
  lastStars=starsFor(thrown);save.stars[L]=Math.max(save.stars[L]|0,lastStars);
  done='win';doneT=0;save.lv=(L+1)%LV.length;save.top=Math.max(save.top,Math.min(L+1,LV.length-1));persist();
}
// 光圈、传送门、蹦床、滑门。z0 是这一步之前球的纵深，用来判断有没有穿过某个平面。
function stepGear(b,z0){
  const p=b.p,v=b.v;
  for(const o of RG)if(!o.on&&z0<o.z&&p[2]>=o.z&&Math.hypot(p[0]-o.x,p[1]-o.y)<o.r){
    o.on=true;o.hit=1;sfx.ring();buzz(12);const q=P(o.x,o.y,o.z);burst(q.x,q.y,8,20);
  }
  if(PT&&!b.warp&&z0<PT.z&&p[2]>=PT.z){
    const dx=p[0]-PT.x,dy=p[1]-PT.y;
    if(Math.hypot(dx,dy)<PT.r){
      b.warp=true;PT.hit=1;b.mg=0;b.ph=null;b.trail=[];sfx.warp();buzz(20);
      p[0]=PT.ox+dx*.4;p[1]=PT.oy;p[2]=PT.oz;v[0]=dx*.5;v[1]=-1.5;v[2]=0;
    }
  }
  if(PD&&!b.b&&v[1]<0&&p[1]<BR+.06&&Math.hypot(p[0]-PD.x,p[2]-PD.z)<PD.r+.08){
    p[1]=BR+.06;v[1]=PD.vy;b.mg=0;b.sq=1;PD.hit=1;sfx.spring();buzz(20);
  }
  if(GT)for(const d of[-1,1]){
    const a=GT.x+d*GT.gap/2,c=a+d*GT.w,ux=p[0]-clamp(p[0],Math.min(a,c),Math.max(a,c)),uy=p[1]-clamp(p[1],GT.y-GT.hh,GT.y+GT.hh),uz=p[2]-clamp(p[2],GT.z-.06,GT.z+.06),q=Math.hypot(ux,uy,uz);
    if(q>=BR||q<.0001)continue;
    const nx=ux/q,ny=uy/q,nz=uz/q,vn=v[0]*nx+v[1]*ny+v[2]*nz;
    if(vn<0){v[0]-=1.5*vn*nx;v[1]-=1.5*vn*ny;v[2]-=1.5*vn*nz;if(vn<-1)sfx.boing();GT.hit=1;b.touched=true;b.mg*=.3}
    p[0]+=nx*(BR-q);p[1]+=ny*(BR-q);p[2]+=nz*(BR-q);
  }
}
function stepShot(b,dt){
  b.t+=dt;
  b.v[1]-=GV*dt;
  const p=b.p,v=b.v,z0=p[2];
  if(!b.scored&&!b.b)v[0]+=WIND*dt;
  if(!b.scored&&b.mg){const ax=b.mg*v[2],az=-b.mg*v[0];v[0]+=ax*dt;v[2]+=az*dt}
  p[0]+=v[0]*dt;p[1]+=v[1]*dt;p[2]+=v[2]*dt;
  if(!b.scored)stepGear(b,z0);
  const ct=Math.cos(HP.tilt),sn=Math.sin(HP.tilt);
  const rx=p[0]-HP.x,ry=p[1]-HP.y,rz=p[2]-HP.z;
  const pu=rx*ct+ry*sn,h=-rx*sn+ry*ct,pw=rz,rad=Math.hypot(pu,pw);
  const as=lv.as||0;
  if(!b.scored&&!b.touched&&v[1]<0&&h>0&&h<2.6&&rad<1.2+.5*as){const m=AIM*(1+as)*dt;v[0]-=(rx*m+v[0]*m*.22);v[2]-=(rz*m+(v[2]-1.5)*m*.22)}
  if(!b.scored){
    if(b.ph!==null&&b.ph>0&&h<=0&&rad<RR&&(-v[0]*sn+v[1]*ct)<0&&!b.void){
      if(RG.every(o=>o.on))goal(b);
      else{b.void=true;sfx.nope();if(!dry){say='要先穿过光圈，进筐才算';sayT=2.4}}
    }
    else if(rad>.001){
      const qu=pu/rad*RR,qw=pw/rad*RR,du=pu-qu,dw=pw-qw,dist=Math.hypot(du,h,dw),lim=BR+RT;
      if(dist<lim&&dist>.0001){
        const nu=du/dist,nh=h/dist,nw=dw/dist,nx=nu*ct-nh*sn,ny=nu*sn+nh*ct,nz=nw,vn=v[0]*nx+v[1]*ny+v[2]*nz;
        if(vn<0){v[0]-=1.3*vn*nx;v[1]-=1.3*vn*ny;v[2]-=1.3*vn*nz;v[0]*=.94;v[2]*=.94;if(!b.touched||vn<-2){sfx.rim();rimS=1}b.touched=true;b.mg*=.5;b.w*=.6;netKick(nx,ny,nz,vn)}
        const ps=lim-dist;p[0]+=nx*ps;p[1]+=ny*ps;p[2]+=nz*ps;
      }
    }
    if(b.touched&&rad>.001&&h>-BR&&h<BR+RT+.12&&rad<RR+RT+.08){const k=3.2*dt;v[0]-=rx/rad*k;v[2]-=rz/rad*k}
    // 篮板当成一块薄板，取球心到板的最近点来碰撞：正面、顶边、侧边、背面都按接触方向弹开。
    const bw=RR+.1,ux=pu-clamp(pu,-.8,.8),uh=h-clamp(h,0,1.2),uw=pw-clamp(pw,bw,bw+.1),bd=Math.hypot(ux,uh,uw);
    if(bd<BR&&bd>.0001){
      const nu=ux/bd,nh=uh/bd,nx=nu*ct-nh*sn,ny=nu*sn+nh*ct,nz=uw/bd,vn=v[0]*nx+v[1]*ny+v[2]*nz;
      if(vn<0){v[0]-=1.42*vn*nx;v[1]-=1.42*vn*ny;v[2]-=1.42*vn*nz;v[0]*=.85;if(vn<-.6)sfx.rim();b.touched=true;b.mg=0;b.w*=.5}
      const ps=BR-bd;p[0]+=nx*ps;p[1]+=ny*ps;p[2]+=nz*ps;
    }
  }
  b.ph=h;
  for(const o of OB){
    if(o.dead)continue;
    const dx=p[0]-o.p[0],dy=p[1]-o.p[1],dz=p[2]-o.p[2],d=Math.hypot(dx,dy,dz),lim=BR*.85+o.r;
    if(o.pop&&d<lim){// 气球：破掉，球被拖慢一截
      o.dead=b.popped=true;v[0]*=.62;v[2]*=.62;b.touched=true;b.mg*=.5;sfx.pop();buzz(12);const q=P(o.p[0],o.p[1],o.p[2]);burst(q.x,q.y,14,30);continue;
    }
    if(d<lim&&d>.0001){
      const nx=dx/d,ny=dy/d,nz=dz/d,vn=v[0]*nx+v[1]*ny+v[2]*nz;
      if(vn<0){v[0]-=1.6*vn*nx;v[1]-=1.6*vn*ny;v[2]-=1.6*vn*nz;o.hit=1;sfx.boing();b.touched=true;b.mg*=.3;b.w*=.6}
      p[0]+=nx*(lim-d);p[1]+=ny*(lim-d);p[2]+=nz*(lim-d);
    }
  }
  if(p[1]<BR&&v[1]<0){b.sq=1;b.mg=0;b.w*=.6;p[1]=BR;v[1]=-v[1]*.55;v[0]*=.75;v[2]*=.75;b.b++;b.bt=b.t;if(b.b<3)sfx.bounce()}
}
const NC=12,NR=4,NL=.74,NH=1/120,NET={p:[],q:[],c:[],acc:0,still:0};
function netAt(u,h,w){const ct=Math.cos(HP.tilt),sn=Math.sin(HP.tilt);return[HP.x+u*ct-h*sn,HP.y+u*sn+h*ct,HP.z+w]}
function netRest(i,j){const a=(i+j*.5)*TAU/NC,r=RR*(1-.5*j/NR);return netAt(Math.cos(a)*r,-NL*j/NR,Math.sin(a)*r)}
function netReset(){
  NET.p=[];NET.q=[];NET.c=[];NET.acc=0;NET.still=0;
  for(let j=0;j<=NR;j++)for(let i=0;i<NC;i++){const r=netRest(i,j);NET.p.push(r);NET.q.push(r.slice())}
  const id=(i,j)=>j*NC+(i+NC)%NC,link=(a,b,k)=>{const A=NET.p[a],B=NET.p[b];NET.c.push([a,b,Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]),k])};
  for(let j=0;j<NR;j++)for(let i=0;i<NC;i++){link(id(i,j),id(i,j+1),0);link(id(i,j),id(i-1,j+1),0)}
  for(let j=1;j<=NR;j++)for(let i=0;i<NC;i++)link(id(i,j),id(i+1,j),1);
}
function netKick(nx,ny,nz,vn){
  if(dry)return;
  NET.still=0;
  const k=Math.min(.03,-vn*.006);
  for(let n=NC;n<NC*3;n++){const q=NET.q[n];q[0]+=nx*k;q[1]+=ny*k;q[2]+=nz*k}
}
function stepNet(dt,b){
  const A=NET.p,Q=NET.q;if(!A.length)return;
  const mv=!!(b||lv.h.sp||lv.h.pos||NET.still<240);
  if(!mv)return;
  for(let i=0;i<NC;i++){const r=netRest(i,0);A[i]=r;Q[i]=r.slice()}
  const damp=Math.pow(.2,dt),g=G*.7*dt*dt;
  for(let n=NC;n<A.length;n++){const p=A[n],q=Q[n];for(let a=0;a<3;a++){const v=(p[a]-q[a])*damp;q[a]=p[a];p[a]+=v}p[1]-=g}
  const lim=BR+.035;let touch=0;
  for(let it=0;it<4;it++){
    for(const c of NET.c){
      const P0=A[c[0]],P1=A[c[1]],dx=P1[0]-P0[0],dy=P1[1]-P0[1],dz=P1[2]-P0[2],d=Math.hypot(dx,dy,dz);
      if(d<1e-6||(c[3]===0&&d<=c[2]))continue;
      const f=(d-c[2])/d*(c[3]?.25:.5),w0=c[0]<NC?0:1,w1=1,s=f/(w0+w1);
      P0[0]+=dx*s*w0;P0[1]+=dy*s*w0;P0[2]+=dz*s*w0;P1[0]-=dx*s;P1[1]-=dy*s;P1[2]-=dz*s;
    }
    if(b)for(let n=NC;n<A.length;n++){
      const p=A[n],dx=p[0]-b.p[0],dy=p[1]-b.p[1],dz=p[2]-b.p[2],d=Math.hypot(dx,dy,dz);
      if(d<lim&&d>1e-6){const s=(lim-d)/d;p[0]+=dx*s;p[1]+=dy*s;p[2]+=dz*s;if(it===0)touch++}
    }
  }
  let ke=0;for(let n=NC;n<A.length;n++)ke+=Math.abs(A[n][0]-Q[n][0])+Math.abs(A[n][1]-Q[n][1])+Math.abs(A[n][2]-Q[n][2]);
  NET.still=ke<1e-4?NET.still+1:0;
  if(touch){const k=Math.pow(.25,dt*Math.min(1,touch/6));b.v[0]*=k;b.v[2]*=k;if(b.v[1]<0)b.v[1]*=Math.pow(.6,dt*Math.min(1,touch/6))}
}
function drawNet(front,k){
  const A=NET.p;if(!A.length)return;
  const pr=A.map(p=>P(p[0],p[1],p[2]));
  const path=()=>{ctx.beginPath();for(const c of NET.c){if(c[3])continue;const z=(A[c[0]][2]+A[c[1]][2])/2;if((z<HP.z)!==front)continue;ctx.moveTo(pr[c[0]].x,pr[c[0]].y);ctx.lineTo(pr[c[1]].x,pr[c[1]].y)}};
  ctx.lineCap='round';ctx.lineJoin='round';
  path();ctx.lineWidth=Math.max(3.4,k*.085);ctx.strokeStyle=front?'rgba(74,52,112,.32)':'rgba(74,52,112,.22)';ctx.stroke();
  path();ctx.lineWidth=Math.max(1.8,k*.045);ctx.strokeStyle=front?'#fff':'#ECE6F6';ctx.stroke();
}
// 三星很快进下一关；没拿满时多停一会儿，留出点「再试一次」的时间。点屏幕可以直接跳过。
const winHold=()=>lastStars<3?3:1.3;
// 没进的球：方向和转速不变，只换力度就能进的话，告诉玩家是轻了还是重了。
function powerTip(b){
  const c=b.cast;if(!c||b.scored||b.void||b.popped||(sayT>0&&say))return;
  const v0=vIdeal(aimAt());
  for(const sp of[REF,1150,2000]){
    const v=powerOf(sp,v0);if(Math.abs(v-c.v)<.12||!rehearse(v,c.phi,c.s,c.T-T))continue;
    // 会动的关卡，下一球的时机不一样，只说这一球
    say=moving()?(v>c.v?'这球轻了':'这球重了'):v>c.v?'方向对了，再用力一点':'方向对了，轻一点';sayT=2;return;
  }
}
function endShot(){
  if(shot&&!done)powerTip(shot);
  shot=null;nextT=goals&&!done&&lv.h.pos?.35:.1;
  if(!done&&left<=0){done='fail';doneT=0}
}
function finish(){
  sfx.win();
  if(L===LV.length-1){scr='clear';resT=0;leavePlay();burst(180,300,40,120);return}
  startLevel(L+1);
}
function leavePlay(){cheerT=0;parts=[];shot=null;hand.grab=false;hand.spin=0;shake=0}
function update(dt){
  menuT+=dt;
  if(cheerT>0)cheerT-=dt;
  shake*=Math.pow(.002,dt);netS*=Math.pow(.03,dt);rimS*=Math.pow(.001,dt);
  for(const o of[...OB,...RG,GT,PD,PT])if(o)o.hit*=Math.pow(.01,dt);
  for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.t+=dt;q.vy+=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=q.vr*dt;q.vx*=Math.pow(.4,dt);if(q.t>q.life)parts.splice(i,1)}
  if(scr==='menu')return;
  T+=dt;
  if(goals&&!done&&!shot&&lv.h.pos){// 进一球后篮筐滑到下一个位置
    const q=lv.h.pos[Math.min(goals,lv.h.pos.length)-1],k=1-Math.pow(.002,dt);lv.h.x+=(q[0]-lv.h.x)*k;lv.h.y+=(q[1]-lv.h.y)*k;
  }
  moveWorld();
  if(scr!=='play'){resT+=dt;return}
  if(nextT>0)nextT-=dt;
  if(sayT>0)sayT-=dt;
  if(hand.grab){
    hand.rot+=hand.spin*1.3*dt;
    const tk=Math.floor(Math.abs(hand.spin)/1.2);
    if(tk!==hand.tick){if(tk>hand.tick){sfx.tick(Math.min(1,Math.abs(hand.spin)/SPINMAX));buzz(6)}hand.tick=tk}
    if(Math.abs(hand.spin)>2.5&&Math.random()<dt*24){const a=Math.random()*TAU;parts.push({x:180+Math.cos(a)*(HR+12),y:BY+Math.sin(a)*(HR+12),vx:-Math.sin(a)*80*Math.sign(hand.spin),vy:Math.cos(a)*80*Math.sign(hand.spin),g:0,life:.35,t:0,c:'#FFFFFF',s:3,r:Math.random()*TAU,vr:9,k:5})}
  }else hand.rot+=dt*.6;
  {
    const n=Math.max(1,Math.ceil(dt*240));
    for(let i=0;i<n;i++){
      if(shot){
        stepShot(shot,dt/n);
        const b=shot;
        if((b.scored&&b.t-b.st>.6)||b.b>=2||(b.b&&!b.scored&&b.t-b.bt>.3)||b.t>5||b.p[2]>HP.z+5||Math.abs(b.p[0])>9)endShot();
      }
      NET.acc+=dt/n;
      if(noNet)NET.acc=0;
      while(NET.acc>=NH){NET.acc-=NH;stepNet(NH,shot)}
    }
  }
  if(shot){
    if(shot.sq)shot.sq*=Math.pow(.004,dt);
    if(shot){shot.rot+=shot.w*dt;const q=P(shot.p[0],shot.p[1],shot.p[2]);shot.trail.push([q.x,q.y,BR*q.k]);if(shot.trail.length>12)shot.trail.shift()}
  }
  if(done&&!shot){
    doneT+=dt;
    const k=clamp(Math.floor((doneT-.15)/.22)+1,0,3);
    if(k>starShown){starShown=k;if(k<=lastStars){tone(660+k*220,.16,'triangle',.12);buzz(12)}}
    if(doneT>winHold())finish();
  }
}

function txt(s,x,y,size,fill,sw,align){
  ctx.font='900 '+size+'px '+FONT;ctx.textAlign=align||'center';ctx.textBaseline='middle';
  if(sw){ctx.lineWidth=sw;ctx.strokeStyle=INK;ctx.lineJoin='round';ctx.strokeText(s,x,y)}
  ctx.fillStyle=fill;ctx.fillText(s,x,y);
}
function panel(x,y,w,h,r,fill,lw){
  const t=rrT(x,y,w,h,r);
  ctx.save();ctx.translate(0,5);ctx.beginPath();t(ctx);ctx.fillStyle='rgba(59,42,106,.24)';ctx.fill();ctx.restore();
  ctx.beginPath();t(ctx);ctx.fillStyle=fill;ctx.fill();
  ctx.save();ctx.clip();
  const g=ctx.createLinearGradient(x,y,x+w*.25,y+h);g.addColorStop(0,'rgba(255,255,255,.6)');g.addColorStop(.42,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(106,44,122,.24)');
  ctx.fillStyle=g;ctx.fillRect(x,y,w,h);ctx.restore();
  ctx.beginPath();t(ctx);ctx.lineWidth=lw||3.2;ctx.strokeStyle=INK;ctx.lineJoin='round';ctx.stroke();
}
function btn(id,x,y,w,h,label,fill,size,col){
  const dn=pressed===id?2:0;
  panel(x,y+dn,w,h,Math.min(h/2,20),fill);
  if(label)txt(label,x+w/2,y+h/2+1+dn,size||20,col||'#fff',col?0:4);
  hits.push({id,x,y,w,h});
}
function drawStar(x,y,r,on){
  ctx.beginPath();starT(x,y,r)(ctx);ctx.fillStyle=on?'#FFD45C':'rgba(74,52,112,.18)';ctx.fill();
  ctx.lineWidth=Math.max(1.6,r*.16);ctx.strokeStyle=INK;ctx.lineJoin='round';ctx.stroke();
}
function drawBall(x,y,r,rot,o){
  o=o||{};
  const bi=img((o.face?'ball_'+o.face:'ball')+'.png')||img('ball.png');
  if(!bi){put(SP.ball,x,y,r/44);put(SP.deco,x,y,r/44,rot);return}
  const st=o.st||1,sa=o.sa||0,d=r*2.04;
  ctx.save();ctx.translate(x,y);ctx.rotate(sa);ctx.scale(st,1/st);ctx.rotate(rot-sa);
  ctx.drawImage(bi,-d/2,-d/2*bi.height/bi.width,d,d*bi.height/bi.width);ctx.restore();
}
function groundShadow(p,r){
  const q=P(p[0],0,p[2]),k=q.k,a=.2*clamp(1-p[1]/7,.25,1);
  ctx.fillStyle='rgba(59,42,106,'+a+')';ctx.beginPath();ctx.ellipse(q.x,q.y,r*k*.9,r*k*.9*clamp(CAMY/(p[2]-CAMZ),.12,.5),0,0,TAU);ctx.fill();
}
function hoopStand(q,k,g,pw){
  const h=lv.h,mode=h.mx||h.pos?'cart':Math.abs(h.x)>=.8?'wall':'pole',ink=()=>{ctx.lineWidth=2.8;ctx.strokeStyle=INK;ctx.stroke()};
  const shadow=(x,y,rx,ry)=>{ctx.fillStyle='rgba(59,42,106,.2)';ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill()};
  if(mode==='wall'){
    const sd=h.x>0?1:-1,ex=sd>0?DW+OX+10:-OX-10,xw=(sd>0?DW+OX:-OX)-sd*pw*2.6,top=q.y-k*1.55,ay=q.y-k*.55;
    shadow(xw+sd*pw,g.y+pw*.2,pw*3.2,pw*.7);
    const bx=xw+(q.x-xw)*.5;
    ctx.beginPath();ctx.moveTo(xw,q.y+k*.15);ctx.lineTo(bx,ay);ctx.lineWidth=pw*.75+5.6;ctx.strokeStyle=INK;ctx.lineCap='round';ctx.stroke();ctx.lineWidth=pw*.75;ctx.strokeStyle='#fff';ctx.stroke();
    ctx.beginPath();rrT(Math.min(xw,q.x),ay-pw*.5,Math.abs(q.x-xw),pw,pw/2)(ctx);ctx.fillStyle='#fff';ctx.fill();ink();
    ctx.beginPath();ctx.rect(Math.min(xw,ex),top,Math.abs(ex-xw),g.y-top+pw*.3);ctx.fillStyle='#fff';ctx.fill();ink();
    ctx.beginPath();ctx.moveTo(xw+sd*pw*.9,top);ctx.lineTo(xw+sd*pw*.9,g.y+pw*.3);ctx.lineWidth=Math.max(2,pw*.4);ctx.strokeStyle='#FF8FA3';ctx.stroke();
    ctx.beginPath();rrT(xw-(sd>0?pw*.9:0),ay-pw*1.1,pw*.9,pw*2.2,pw*.3)(ctx);ctx.fillStyle='#FFD45C';ctx.fill();ink();
    return;
  }
  const cart=mode==='cart',foot=cart?g.y-pw*2.1:g.y;
  shadow(g.x,g.y+pw*.15,pw*(cart?3.4:1.6),pw*(cart?.8:.45));
  ctx.beginPath();rrT(q.x-pw/2,q.y-k*.5,pw,foot-q.y+k*.5+(cart?0:pw*.2),pw/2)(ctx);ctx.fillStyle='#fff';ctx.fill();ink();
  if(!cart)return;
  ctx.beginPath();rrT(g.x-pw*2.8,g.y-pw*2.4,pw*5.6,pw*1.4,pw*.6)(ctx);ctx.fillStyle='#fff';ctx.fill();ink();
  ctx.beginPath();ctx.moveTo(g.x-pw*2.2,g.y-pw*1.7);ctx.lineTo(g.x+pw*2.2,g.y-pw*1.7);ctx.lineWidth=Math.max(2,pw*.34);ctx.strokeStyle='#FF8FA3';ctx.lineCap='round';ctx.stroke();
  const wr=pw*.85,rot=HP.x*k/wr;
  for(const d of[-1,1]){
    const wx=g.x+d*pw*1.75,wy=g.y-wr;
    ctx.beginPath();ctx.arc(wx,wy,wr,0,TAU);ctx.fillStyle='#FFD45C';ctx.fill();ink();
    ctx.beginPath();for(let i=0;i<3;i++){const a=rot+i*Math.PI/3;ctx.moveTo(wx+Math.cos(a)*wr*.62,wy+Math.sin(a)*wr*.62);ctx.lineTo(wx-Math.cos(a)*wr*.62,wy-Math.sin(a)*wr*.62)}
    ctx.lineWidth=2;ctx.strokeStyle=INK;ctx.stroke();
    ctx.beginPath();ctx.arc(wx,wy,wr*.22,0,TAU);ctx.fillStyle=INK;ctx.fill();
  }
}
function hoopBack(){
  const q=P(HP.x,HP.y,HP.z),k=q.k,g=P(HP.x,0,HP.z+RR+.1),pw=Math.max(6,k*.2);
  hoopStand(q,k,g,pw);
  ctx.save();ctx.translate(q.x,q.y);ctx.rotate(-HP.tilt+Math.sin(T*60)*rimS*.03);
  {const bp=1+netS*.05+.006*Math.sin(T*2.2);ctx.save();ctx.translate(0,-.6*k);ctx.scale(bp,bp);ctx.translate(0,.6*k);put(SP.board,0,0);ctx.restore()}
  ctx.restore();
  drawNet(false,k);
  ctx.save();ctx.translate(q.x,q.y);ctx.rotate(-HP.tilt+Math.sin(T*60)*rimS*.03);
  const rx=RR*k,ry=rx*.3;
  ctx.lineCap='round';
  ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,Math.PI,TAU);ctx.lineWidth=Math.max(5,k*.16);ctx.strokeStyle=INK;ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,Math.PI,TAU);ctx.lineWidth=Math.max(2.6,k*.09);ctx.strokeStyle='#E84A5F';ctx.stroke();
  ctx.restore();
}
function hoopFront(){
  const q=P(HP.x,HP.y,HP.z),k=q.k,rx=RR*k,ry=rx*.3;
  drawNet(true,k);
  ctx.save();ctx.translate(q.x,q.y);ctx.rotate(-HP.tilt+Math.sin(T*60)*rimS*.03);
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI);ctx.lineWidth=Math.max(5,k*.16);ctx.strokeStyle=INK;ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI);ctx.lineWidth=Math.max(2.6,k*.09);ctx.strokeStyle='#FF5A6E';ctx.stroke();
  ctx.restore();
}
function skyFx(){
  if(!BGK)return;
  const k=BGK.k,X=ix=>BGK.left+ix*k,Y=iy=>BGK.top+iy*k,t=lv.t;
  const sx=X(596),sy=Y(450),gr=ctx.createRadialGradient(sx,sy,0,sx,sy,95*k*(1+.12*Math.sin(T*1.6)));
  gr.addColorStop(0,'rgba(255,250,200,'+(.32+.1*Math.sin(T*2.1))+')');gr.addColorStop(1,'rgba(255,250,200,0)');
  ctx.fillStyle=gr;ctx.fillRect(sx-120*k,sy-120*k,240*k,240*k);
  const ci=img('cloud'+t+'.png');
  if(ci){
    const span=DW+OX*2+260;
    [[0,330,1,7],[.55,640,.5,4.5],[.3,140,.75,10]].forEach(([o,iy,sc,v],j)=>{
      const w=ci.width*k*sc*1.05,h=ci.height*k*sc*1.05,x=-OX-130+((o*span+T*v)%span),y=Y(iy)+Math.sin(T*.7+j*2)*2*k;
      ctx.drawImage(ci,x-w/2,y-h/2,w,h);
    });
  }
  const tw=(x,y,r,ph,col)=>{const a=Math.max(0,Math.sin(T*2.2+ph));if(a<.05)return;ctx.save();ctx.globalAlpha=a;ctx.fillStyle=col;ctx.translate(x,y);ctx.rotate(T*.8+ph);ctx.beginPath();ctx.moveTo(0,-r);ctx.quadraticCurveTo(0,0,r,0);ctx.quadraticCurveTo(0,0,0,r);ctx.quadraticCurveTo(0,0,-r,0);ctx.quadraticCurveTo(0,0,0,-r);ctx.fill();ctx.restore()};
  let sd=11+t;const rnd=()=>(sd=(sd*1664525+1013904223)%4294967296)/4294967296;
  if(t===3){
    for(let i=0;i<14;i++)tw(X(40+rnd()*640),Y(180+rnd()*520),(5+rnd()*5)*k*2,rnd()*9,'#FFF6C8');
    [[52,722],[100,730],[150,722],[620,722],[668,730],[700,718]].forEach(([lx,ly],i)=>{const g=ctx.createRadialGradient(X(lx),Y(ly),0,X(lx),Y(ly),26*k*2);g.addColorStop(0,'rgba(255,200,110,'+(.35+.2*Math.sin(T*3+i))+')');g.addColorStop(1,'rgba(255,200,110,0)');ctx.fillStyle=g;ctx.fillRect(X(lx)-60*k,Y(ly)-60*k,120*k,120*k)});
  }else if(t===1){
    for(let i=0;i<10;i++)tw(X(30+rnd()*660),Y(790+rnd()*90),(4+rnd()*4)*k*2,rnd()*9,'#FFFFFF');
  }else{
    for(let i=0;i<8;i++){const u=(T*.04+rnd())%1;tw(X(40+rnd()*640)+Math.sin(T+i)*6,Y(760-u*420),(3+rnd()*3)*k*2,rnd()*9,t===2?'#FFF1C9':'#FFFDE8')}
  }
}
function drawShotBall(b,q){
  const tl=b.trail,n=tl.length,vx=n>1?tl[n-1][0]-tl[n-2][0]:0,vy=n>1?tl[n-1][1]-tl[n-2][1]:0,sp=Math.hypot(vx,vy);
  const face=b.scored?'happy':b.b>0?'sad':Math.abs(b.s)>.45&&b.t<.6?'dizzy':null;
  const sq=b.sq||0,st=sq>.02?1+.3*sq:1+Math.min(.22,sp*.012);
  drawBall(q.x,q.y,BR*q.k,b.rot,{face,st:sq>.02?1/st:st,sa:sq>.02?0:Math.atan2(vy,vx)});
}
// 观众站在球场两边的地上，进球时一起蹦。
function drawPal(i,x,z){
  const up=cheerT>0,q=P(x,0,z),h=clamp(q.k*1.15,44,62),ph=menuT*11+i*1.1;
  ctx.fillStyle='rgba(59,42,106,.18)';ctx.beginPath();ctx.ellipse(q.x,q.y,h*.3,h*.08,0,0,TAU);ctx.fill();
  const pi=img('pal'+i+'.png');
  if(!pi){const hop=up?Math.abs(Math.sin(ph))*12:0;put(SP.pals[i],q.x,q.y-h*.4-hop,h/76);return}
  const ci=up&&img('pal'+i+'_cheer.png'),im=ci||pi,hop=up?Math.abs(Math.sin(ph))*(ci?12:15):0,land=up?Math.max(0,-Math.cos(ph))**4:0;
  const br=up?.08*land:.025*Math.sin(menuT*2.6+i*1.3),w=h*im.width/im.height;
  ctx.save();ctx.translate(q.x,q.y-hop);ctx.rotate(up?Math.sin(ph*.5)*(ci?.08:.16):Math.sin(menuT*1.7+i*2)*.05);ctx.scale(1+br,1-br);
  ctx.drawImage(im,-w/2,-h,w,h);ctx.restore();
}
function ringPath(x,y,r,col,w){ctx.beginPath();ctx.ellipse(x,y,r,r,0,0,TAU);ctx.lineWidth=w+5.5;ctx.strokeStyle=INK;ctx.stroke();ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke()}
function drawRing(o){
  const q=P(o.x,o.y,o.z),r=(o.r+.1)*q.k*(1+.12*o.hit),n=10;
  ctx.fillStyle=o.on?'rgba(107,214,160,.28)':'rgba(255,236,150,.2)';ctx.beginPath();ctx.arc(q.x,q.y,r,0,TAU);ctx.fill();
  ringPath(q.x,q.y,r,o.on?'#5FD49A':'#FFD45C',Math.max(5,q.k*.1));
  ctx.fillStyle='#fff';for(let i=0;i<n;i++){const a=T*.9+i*TAU/n;ctx.beginPath();ctx.arc(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r,Math.max(1.3,q.k*.024),0,TAU);ctx.fill()}
}
function swirl(x,y,rx,ry,c0,c1,dir){
  ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);
  const g=ctx.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,'#fff');g.addColorStop(.35,c0);g.addColorStop(1,c1);
  ctx.beginPath();ctx.arc(0,0,rx,0,TAU);ctx.fillStyle=g;ctx.fill();
  ctx.lineCap='round';ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=Math.max(2,rx*.08);
  for(let i=0;i<3;i++){ctx.beginPath();for(let k=0;k<=12;k++){const u=k/12,a=dir*(T*3+u*3.4)+i*TAU/3,r=rx*(.16+.72*u);ctx[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}ctx.stroke()}
  ctx.restore();
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.lineWidth=4;ctx.strokeStyle=INK;ctx.stroke();
}
function drawGate(){
  const c=P(GT.x,GT.y,GT.z),k=c.k,h=GT.hh*2*k,top=c.y-h/2,span=(GT.open/2+GT.w+.08)*k,gy=P(GT.x,0,GT.z).y,ink=w=>{ctx.lineWidth=w;ctx.strokeStyle=INK;ctx.stroke()};
  ctx.lineCap='round';
  for(const d of[-1,1]){ctx.beginPath();ctx.moveTo(c.x+d*span,top-6);ctx.lineTo(c.x+d*span,gy);ink(11);ctx.lineWidth=5.5;ctx.strokeStyle='#fff';ctx.stroke()}
  ctx.beginPath();ctx.moveTo(c.x-span,top-6);ctx.lineTo(c.x+span,top-6);ink(11);ctx.lineWidth=5.5;ctx.strokeStyle='#FFD45C';ctx.stroke();
  for(const d of[-1,1]){
    const x0=c.x+d*GT.gap/2*k,w=GT.w*k,x=d<0?x0-w:x0,y=top+Math.sin(T*40)*GT.hit*2;
    panel(x,y,w,h,10,th.obs,3.2);
    ctx.fillStyle='rgba(255,255,255,.45)';for(let i=0;i<3;i++){ctx.beginPath();rrT(x+w*(.16+i*.25),y+h*.14,w*.13,h*.72,w*.06)(ctx);ctx.fill()}
    ctx.beginPath();ctx.arc(x0+d*w*.09,c.y,Math.max(3,k*.06),0,TAU);ctx.fillStyle='#fff';ctx.fill();ink(2.2);
  }
}
function drawPad(){
  const q=P(PD.x,0,PD.z),rx=PD.r*q.k,ry=rx*clamp(CAMY/(PD.z-CAMZ),.12,.5)*1.25,hh=q.k*.2,dip=Math.sin(T*26)*PD.hit*5;
  ctx.fillStyle='rgba(59,42,106,.22)';ctx.beginPath();ctx.ellipse(q.x,q.y+3,rx*1.12,ry*1.2,0,0,TAU);ctx.fill();
  ctx.lineCap='round';for(const a of[-.85,-.35,.35,.85]){ctx.beginPath();ctx.moveTo(q.x+a*rx,q.y-hh);ctx.lineTo(q.x+a*rx,q.y+ry*Math.sqrt(1-a*a)*.8);ctx.lineWidth=7;ctx.strokeStyle=INK;ctx.stroke();ctx.lineWidth=2.6;ctx.strokeStyle='#fff';ctx.stroke()}
  ctx.beginPath();ctx.ellipse(q.x,q.y-hh,rx,ry,0,0,TAU);ctx.fillStyle='#FF8FA3';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();
  ctx.beginPath();ctx.ellipse(q.x,q.y-hh+dip,rx*.76,ry*.72,0,0,TAU);ctx.fillStyle='#6C7BE8';ctx.fill();ctx.lineWidth=2.4;ctx.stroke();
  ctx.beginPath();ctx.ellipse(q.x,q.y-hh+dip,rx*.36,ry*.34,0,0,TAU);ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=3;ctx.stroke();
}
// 横风：一道道白线顺着风向飘
function drawWind(){
  if(!WIND)return;
  const d=Math.sign(WIND),span=DW+OX*2+160;ctx.lineCap='round';ctx.strokeStyle='#fff';
  for(let i=0;i<9;i++){
    const u=((i*.37+T*(.32+.05*(i%3)))%1),x=d>0?-OX-80+u*span:DW+OX+80-u*span,y=TOP+80+((i*71)%240)+Math.sin(T*2+i)*4,l=46+(i%3)*20;
    ctx.globalAlpha=.6*Math.sin(u*Math.PI);ctx.lineWidth=3.2-(i%3)*.6;
    ctx.beginPath();ctx.moveTo(x-d*l,y);ctx.quadraticCurveTo(x-d*l*.4,y-6,x,y);ctx.arc(x,y-5,5,Math.PI/2,Math.PI/2-d*4,d>0);ctx.stroke();
  }
  ctx.globalAlpha=1;
}
function drawWorld(){
  put(SP.bg,0,0);skyFx();
  for(const o of OB)if(!o.dead)groundShadow(o.p,o.r);
  for(const o of RG)groundShadow([o.x,o.y,o.z],o.r);
  if(shot)groundShadow(shot.p,BR);
  const items=[{z:HP.z+RR,f:hoopBack},{z:HP.z-RR,f:hoopFront}];
  if(!cover){const e=(DW/2+OX)*(lv.h.z+1.2-CAMZ)/F,w=!lv.h.mx&&!lv.h.pos&&Math.abs(lv.h.x)>=.8?Math.sign(lv.h.x):0;
    [-.86,-.62,.62,.86].forEach((u,i)=>{const m=w&&Math.sign(u)===w;items.push({z:lv.h.z+1.2+(i%3?.1:0),f:()=>drawPal(i,(m?-w*(Math.abs(u)>.7?.38:.14):u)*Math.min(e,3.6),lv.h.z+1.2)})})}
  for(const o of RG)items.push({z:o.z,f:()=>drawRing(o)});
  if(GT)items.push({z:GT.z,f:drawGate});
  if(PD)items.push({z:PD.z+PD.r,f:drawPad});
  if(PT){
    items.push({z:PT.z,f:()=>{const q=P(PT.x,PT.y,PT.z),r=(PT.r+.08)*q.k*(1+.15*PT.hit+.02*Math.sin(T*4));swirl(q.x,q.y,r,r,'#7FD6FF','#3E7BEA',1)}});
    items.push({z:PT.oz+.3,f:()=>{const q=P(PT.ox,PT.oy+.1,PT.oz),r=.6*q.k*(1+.15*PT.hit);swirl(q.x,q.y,r,r*.34,'#FFC27A','#F0683C',-1)}});
  }
  for(const m of MILLS)items.push({z:m.z+.01,f:()=>{
    const c=P(m.x,m.y,m.z);
    ctx.lineCap='round';
    ctx.beginPath();for(let i=0;i<m.n;i++){const a=T*m.sp+i*TAU/m.n,e=P(m.x+Math.cos(a)*m.R,m.y+Math.sin(a)*m.R,m.z);ctx.moveTo(c.x,c.y);ctx.lineTo(e.x,e.y)}
    ctx.lineWidth=8;ctx.strokeStyle=INK;ctx.stroke();ctx.lineWidth=3.6;ctx.strokeStyle='#FFD45C';ctx.stroke();
    const hi=img('hub.png');
    if(hi){const z=30*c.k/80;ctx.save();ctx.translate(c.x,c.y);ctx.rotate(T*m.sp+Math.PI/2);ctx.drawImage(hi,-z/2,-z/2*hi.height/hi.width,z,z*hi.height/hi.width);ctx.restore()}
    else{ctx.beginPath();ctx.arc(c.x,c.y,7,0,TAU);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2.8;ctx.strokeStyle=INK;ctx.stroke()}
  }});
  OB.forEach((o,i)=>o.dead||items.push({z:o.p[2],f:()=>{const q=P(o.p[0],o.p[1],o.p[2]),w=Math.sin(T*30)*o.hit*.22;const br=.03*Math.sin(T*3.1+i*1.7);put(SP.obs[i],q.x,q.y+Math.sin(T*2.4+i)*2,1+w-br,Math.sin(T*1.6+i)*.07,1-w+br)}}));
  if(shot)items.push({z:shot.p[2],f:()=>{
    const b=shot,q=P(b.p[0],b.p[1],b.p[2]);
    b.trail.forEach((t,i)=>{ctx.globalAlpha=(i/b.trail.length)*.5;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(t[0],t[1],t[2]*(.25+.5*i/b.trail.length),0,TAU);ctx.fill()});
    ctx.globalAlpha=1;
    drawShotBall(b,q);
  }});
  items.sort((a,b)=>b.z-a.z);
  for(const it of items)it.f();
  if(!cover)drawWind();
}
function arrowArc(x,y,R,a0,a1,w){
  ctx.beginPath();ctx.arc(x,y,R,a0,a1,a1<a0);ctx.stroke();
  const d=a1<a0?-1:1,ex=x+R*Math.cos(a1),ey=y+R*Math.sin(a1),tx=-Math.sin(a1)*d,ty=Math.cos(a1)*d,nx=Math.cos(a1),ny=Math.sin(a1);
  ctx.beginPath();ctx.moveTo(ex+tx*w*1.6,ey+ty*w*1.6);ctx.lineTo(ex+nx*w*1.1,ey+ny*w*1.1);ctx.lineTo(ex-nx*w*1.1,ey-ny*w*1.1);ctx.closePath();ctx.fill();ctx.stroke();
}
function spinArrows(x,y,spin,idle){
  const m=clamp(Math.abs(spin)/SPINMAX,0,1),d=spin<0?-1:1,len=idle?1.6:.5+m*1.9,off=hand.rot*.5;
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const pass of[0,1]){
    ctx.strokeStyle=ctx.fillStyle=pass?'#fff':'rgba(74,52,112,.3)';ctx.lineWidth=pass?6:11;
    ctx.globalAlpha=idle?.75:.55+m*.45;
    arrowArc(x,y,HR+17,off-2.7*d,off-2.7*d+len*d,pass?5:6.5);
    arrowArc(x,y,HR+17,off+Math.PI-2.7*d,off+Math.PI-2.7*d+len*d,pass?5:6.5);
  }
  ctx.globalAlpha=1;
}
function drawHand(guided){
  if(done||shot||left<=0||nextT>0)return;
  let x=180,y=BY;
  if(hand.grab){const dx=hand.x-hand.sx,dy=hand.y-hand.sy,d=Math.hypot(dx,dy),k=d>50?50/d:1;x+=dx*k;y+=dy*k}
  else y+=Math.sin(menuT*3)*3;
  ctx.fillStyle='rgba(59,42,106,.2)';ctx.beginPath();ctx.ellipse(180,BY+HR+6,HR*.8,HR*.18,0,0,TAU);ctx.fill();
  if(hand.grab)spinArrows(x,y,hand.spin,false);
  const br=hand.grab?1+Math.min(.12,Math.abs(hand.spin)*.006)*Math.sin(menuT*30):1+.035*Math.sin(menuT*3.2);
  drawBall(x,y,HR,hand.rot,{face:hand.grab&&Math.abs(hand.spin)>9?'dizzy':ballFace,st:br});
  if(hand.grab&&!guided&&Math.abs(hand.spin)>1.9){
    const d=hand.spin>0?1:-1;
    txt(d>0?'往右拐 ›':'‹ 往左拐',x+d*4,y-HR-34,17,'#fff',5);
  }
  if(!hand.grab&&lv.hint&&thrown===0){
    // 示范的手势照着做就能进：要转的先画满三圈，再往预演出来的方向甩
    const sp=lv.hint==='spin',t=menuT%(sp?3:2.2),turn=sp?1.9:0;let fx=180,fy=BY,a=1;
    if(t<turn){const an=t/turn*TAU*3-Math.PI/2;fx+=Math.cos(an)*30;fy+=Math.sin(an)*30}
    else{const v=Math.min(1,(t-turn)/(sp?.8:1.1)),d=v*150;fx+=Math.sin(lv.demo)*d;fy-=Math.cos(lv.demo)*d+(sp?30:0);a=1-v}
    ctx.globalAlpha=.7*a;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(fx,fy,15,0,TAU);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();ctx.globalAlpha=1;
  }
}
function drawParts(){
  for(const q of parts){
    ctx.globalAlpha=clamp((q.life-q.t)*2,0,1);ctx.fillStyle=q.c;
    const pn=q.k===3?'fx_star'+(q.ci&1):q.k===4?'fx_heart'+(q.ci&1):q.k===5?'fx_spark'+(q.ci&1||0):q.k===1?'fx_dot'+(q.ci||0):'fx_conf'+(q.ci||0),pi=(q.ci!=null||q.k===5)&&img(pn+'.png');
    if(pi){const z=q.k===1?q.s*2.6:q.k>=3?q.s*4:q.s*3.4,fl=q.k===0||q.k===2?Math.cos(q.r*1.7):1;ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.r);ctx.scale(1,fl);ctx.drawImage(pi,-z/2,-z/2,z,z);ctx.restore()}
    else if(q.k===1){ctx.beginPath();ctx.arc(q.x,q.y,q.s*.6,0,TAU);ctx.fill()}
    else{ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.r);ctx.beginPath();rrT(-q.s,-q.s*.5,q.s*2,q.s,q.s*.4)(ctx);ctx.fill();ctx.restore()}
  }
  ctx.globalAlpha=1;
}
// 顶上一行：关卡号、机关小牌、星星。喝彩字在它下面弹出来。
function drawTop(){
  if(cover)return;
  ctx.save();ctx.translate(0,TOP);
  if(cheerT>0){
    const u=1.9-cheerT,sc=u<.18?u/.18*1.25:u<.3?1.25-(u-.18)/.12*.25:1;
    const wi=img('cheer'+(cheerMsg==='好球！'?0:cheerMsg==='空心！'?1:2)+'.png');
    ctx.save();ctx.translate(180,98);ctx.globalAlpha=clamp(cheerT*4,0,1);ctx.scale(sc*(1+.04*Math.sin(menuT*14)),sc*(1-.04*Math.sin(menuT*14)));ctx.rotate(Math.sin(menuT*9)*.05);
    if(wi){const w=172,h=w*wi.height/wi.width;ctx.drawImage(wi,-w/2,-h/2,w,h)}else txt(cheerMsg,0,0,cheerMsg.length>3?34:40,'#FFD45C',8);
    ctx.restore();
  }
  const pl=img('ui_pill.png'),pop=T<.5?1+Math.sin(T/.5*Math.PI)*.18:1,bob=Math.sin(menuT*2.2)*1.2;
  const pill=(x,y,w,f)=>{ctx.save();ctx.translate(x,y);if(pl)ctx.drawImage(pl,-w/2,-19,w,88*pl.height/pl.width);else panel(-w/2+2,-16,w-4,32,16,'#FFFFFF');f();ctx.restore()};
  ctx.save();ctx.translate(66,29+bob);ctx.scale(pop,pop);ctx.rotate(Math.sin(menuT*1.3)*.03);
  pill(0,0,112,()=>txt('第 '+(L+1)+'/'+LV.length+' 关',0,1,16,INK));ctx.restore();
  pill(306,29-bob,92,()=>{});
  const pot=done==='win'?lastStars:starsFor(thrown-(shot&&!shot.scored?1:0)+needOf()-goals);// 球还在飞时先不扣星
  for(let i=0;i<3;i++)drawStar(284+i*22,29,9.5,i<pot);
  const tag=needOf()>1?'进 '+goals+'/'+needOf():WIND?(WIND>0?'风 ›››':'‹‹‹ 风'):lv.g?'低重力':'';
  if(tag)pill(191,29,84,()=>txt(tag,0,1,15,INK));
  ctx.restore();
}
function bubble(cx,y,w,h){
  const bi=img('ui_bubble.png');
  if(!bi){panel(cx-w/2,y,w,h,h/2,'#FFFFFF');return}
  const k=h/89,ih=bi.height*k,cap=60*k,mid=60*k,side=(w-2*cap-mid)/2;
  if(side<0){ctx.drawImage(bi,cx-w/2,y,w,ih);return}
  const sl=[[0,60,cap],[60,90,side],[150,60,mid],[210,90,side],[300,60,cap]];
  let x=cx-w/2;for(const[s0,sw,dw]of sl){ctx.drawImage(bi,s0,0,sw,bi.height,x,y,dw+.5,ih);x+=dw}
}
function drawWinStars(){
  if(done!=='win'||shot||scr!=='play'||cover)return;
  const a=clamp(doneT/.12,0,1);
  ctx.save();ctx.globalAlpha=a;ctx.translate(180,176+TOP);ctx.scale(.85+.15*a,.85+.15*a);panel(-92,-34,184,68,34,'#FFFFFF');ctx.restore();
  for(let i=0;i<3;i++){
    const u=doneT-.15-i*.22;if(u<0)continue;
    const sc=u<.12?u/.12*1.3:u<.22?1.3-(u-.12)/.1*.3:1,x=180+(i-1)*54,y=178+TOP-(i===1?4:0);
    ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);drawStar(0,0,i===1?24:21,i<lastStars);ctx.restore();
  }
  if(lastStars<3){
    btn('retry',66,224+TOP,108,42,'再试一次','#FFB23E',17);
    btn('next',186,224+TOP,108,42,'下一关','#FF6B81',17);
  }
}
// 预演一球：用真正的飞行算法把这一球从头飞到尾，返回进没进。不出声、不动分数，算完世界原样放回。
// wait 是多少秒以后出手（会动的机关按那时的位置算）。没破的气球当它不在：先砸破再投也是正路。
let viaPop=false;// 刚预演的这一球路上会不会先碰到没破的气球
function rehearse(v,phi,s,wait){
  const pops=OB.filter(o=>o.pop&&!o.dead);viaPop=false;
  const T0=T,rim0=rimS,gear=[...OB,...RG,GT,PD,PT].filter(Boolean).map(o=>[o,o.hit,o.on,o.dead]),b=ballOf(v,phi,s),dt=1/60;
  dry=true;sfx=HUSH;T+=wait||0;
  for(const o of RG)o.on=false;
  for(const o of OB)if(o.pop)o.dead=true;
  while(!b.scored&&!b.b&&!b.void&&b.t<5){
    T+=dt;moveWorld();
    for(let i=0;i<4&&!b.scored;i++)stepShot(b,dt/4);
    for(const o of pops)if(Math.hypot(b.p[0]-o.p[0],b.p[1]-o.p[1],b.p[2]-o.p[2])<o.r+BR)viaPop=true;
    if(b.p[2]>HP.z+5||Math.abs(b.p[0])>9)break;
  }
  for(const[o,hit,on,dead]of gear){o.hit=hit;if(on!==undefined)o.on=on;if(dead!==undefined)o.dead=dead;else delete o.dead}
  dry=false;sfx=SFX;T=T0;rimS=rim0;moveWorld();
  return b.scored;
}
// 连丢 3 球后，按住球时画一支箭头，指出照现在的转速手指该往哪边甩。
// 先按没有障碍的路线估一个方向，再从那里往两边一格一格预演，找到能进的一段就指向它的正中。
// 一次要预演十几到几十球，所以分到很多帧里做：step 每次只试一球，做完把 done 置真。
const REF=1500,AIMSTEP=.05,AIMMAX=.95;// 预演用的甩手速度；手指最多能偏多少（再偏就不算往上甩了）
function roughAim(s){
  const h=aimAt(),ay=h===lv.h?HP.y:h.y,v=vIdeal(h),vh=v*Math.cos(ELEV),mg=CURVE*s/vh,dt=1/60;
  const fly=phi=>{
    const p=START.slice(),q=[vh*Math.tan(phi),v*Math.sin(ELEV),vh];let t=0;
    for(;t<2.5&&!(q[1]<0&&p[1]<ay);t+=dt){
      q[1]-=GV*dt;const ax=mg*q[2]+WIND,az=-mg*q[0];q[0]+=ax*dt;q[2]+=az*dt;for(let a=0;a<3;a++)p[a]+=q[a]*dt;
    }
    return{x:p[0],t};
  };
  const hx=t=>(h===PD?PD.bx:h.x)+(h.mx||0)*Math.sin((T+t+.1)*(h.sp||0));// 会动的篮筐按球飞到时的位置算
  let a=-.8,b=.8,m=0;
  for(let i=0;i<12;i++){m=(a+b)/2;const f=fly(m);if(f.x<hx(f.t))a=m;else b=m}
  return clamp(m/.8,-AIMMAX,AIMMAX);
}
// waits：出手时刻，都能进才算数。会动的关卡给几个时刻，免得刚看到箭头就过时。
function seek(s,waits){
  const mid=roughAim(s),v=powerOf(REF,vIdeal(aimAt())),n=Math.ceil(2*AIMMAX/AIMSTEP),turn=[0],o={s,ang:mid,ok:false,done:false};
  for(let i=1;i<=n;i++)turn.push(i,-i);
  const at=i=>mid+i*AIMSTEP,fits=i=>Math.abs(at(i))<=AIMMAX+1e-6,pop={},hit=i=>fits(i)&&waits.every(w=>rehearse(v,at(i)*.8,s,w)&&(pop[i]=viaPop||pop[i],true));
  let k=0,lo=null,hi=0,up=true;
  o.step=()=>{
    if(o.done)return;
    if(lo===null){
      while(k<turn.length&&!fits(turn[k]))k++;
      if(k>=turn.length){o.done=true;return}
      const i=turn[k++];if(hit(i))lo=hi=i;
    }else if(up){if(hi-lo<8&&hit(hi+1))hi++;else up=false}
    else if(hi-lo<8&&hit(lo-1))lo--;
    else{const i=Math.round((lo+hi)/2);o.ok=o.done=true;o.ang=at(i);o.pop=!!pop[i]}
  };
  return o;
}
const moving=()=>!!(GT||MILLS.length||lv.h.sp||(PD&&PD.mx)||OB.some(o=>o.d&&o.d.sp)||RG.some(o=>o.d.sp));
// 这一关只有某些转速投得进时（关卡里的 spin），看现在差在哪：0 没问题，1 多转，-1 少转，2 换方向，±3 顺/逆时针多转。
function spinAdvice(s){
  const ok=lv.spin;
  if(!ok||ok.some(q=>s>=q[0]-.03&&s<=q[1]+.03))return 0;
  let e=0,d=9;for(const q of ok)for(const x of q)if(Math.abs(x-s)<d){d=Math.abs(x-s);e=x}
  if(Math.abs(s)<.1)return ok.length>1?1:e>0?3:-3;
  return e*s<0?2:Math.abs(e)>Math.abs(s)?1:-1;
}
// 给测试用：一口气算完现在就出手的方向。
function guideFor(s){
  const o=seek(s,[0]);while(!o.done)o.step();
  return{ang:o.ang,ok:o.ok,advice:spinAdvice(s)};
}
let aid=null,aidJob=null;// aid 是最近一次算完的结果
function stepGuide(){
  if(cover||scr!=='play'||!hand.grab||thrown<3){aid=aidJob=null;return}
  let s=clamp(hand.spin/SPINMAX,-1,1);if(Math.abs(s)<.1)s=0;
  const mv=moving();
  if(!aidJob){
    if(!mv&&aid&&aid.ok&&Math.abs(aid.s-s)<.03)return;// 不动的关卡、转速没变，不用重算
    aidJob=seek(s,mv?[.3,.55,.8]:[0]);
  }
  const t0=performance.now();
  for(let i=0;i<8&&!aidJob.done;i++){aidJob.step();if(performance.now()-t0>4)break}
  if(aidJob.done){aid=aidJob;aidJob=null}
}
function guideText(s){
  const why=RG.length?'才穿得过光圈':'才绕得开';
  switch(spinAdvice(s)){
    case 1:return '多转几圈，'+why;
    case -1:return '少转一点，拐过头了';
    case 2:return '换个方向转，'+why;
    case 3:return '顺时针多转几圈';
    case -3:return '逆时针多转几圈';
  }
  if(!aid)return '';
  return aid.ok?aid.pop?'先砸破气球':'往箭头方向甩':moving()?'等一等，看准空档':'换个转速试试';
}
// 字放在球的上方：放在下面会被手指挡住，矮屏上还会出界。
function drawGuide(){
  if(cover||scr!=='play'||!hand.grab||thrown<3)return '';
  const s=clamp(hand.spin/SPINMAX,-1,1),msg=guideText(s);
  if(!aid)return msg;
  const r0=HR+58,r1=HR+168,col=aid.ok&&!spinAdvice(s)?'#FFD45C':'#D9D4E6';
  ctx.save();ctx.translate(180,BY);ctx.rotate(aid.ang);ctx.lineCap='round';ctx.lineJoin='round';
  for(const pass of[0,1]){
    ctx.strokeStyle=ctx.fillStyle=pass?col:INK;ctx.lineWidth=pass?7:13;
    ctx.setLineDash([12,15]);ctx.beginPath();ctx.moveTo(0,-r0);ctx.lineTo(0,-r1+14);ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();ctx.moveTo(0,-r1-10);ctx.lineTo(12,-r1+10);ctx.lineTo(-12,-r1+10);ctx.closePath();ctx.lineWidth=pass?1:7;ctx.fill();ctx.stroke();
  }
  ctx.restore();
  return msg;
}
function toolBtn(id,x,y,icon){
  const dn=pressed===id?2:0;
  panel(x,y+dn,44,44,16,'#FFFFFF',2.8);
  ctx.save();ctx.translate(x+22,y+22+dn);ctx.strokeStyle=ctx.fillStyle=INK;ctx.lineWidth=3.2;ctx.lineCap='round';ctx.lineJoin='round';icon();ctx.restore();
  hits.push({id,x,y,w:44,h:44});
}
function drawTools(){
  if(cover)return;
  const y=DH-62;
  toolBtn('menu',12,y,()=>{for(const a of[-1,1])for(const b of[-1,1]){ctx.beginPath();rrT(a*5.5-4,b*5.5-4,8,8,2)(ctx);ctx.fill()}});
  if(thrown>0&&!done)toolBtn('retry',12,y-54,()=>{
    ctx.beginPath();ctx.arc(0,0,9,-.9,Math.PI*1.35);ctx.stroke();
    ctx.beginPath();ctx.moveTo(1,-9);ctx.lineTo(10,-12);ctx.lineTo(9.5,-2.5);ctx.closePath();ctx.fill();
  });
  if(!window.__shNoAudio)toolBtn('mute',304,y,()=>{
    ctx.beginPath();ctx.moveTo(-11,-4);ctx.lineTo(-6,-4);ctx.lineTo(0,-10);ctx.lineTo(0,10);ctx.lineTo(-6,4);ctx.lineTo(-11,4);ctx.closePath();ctx.fill();
    ctx.beginPath();
    if(save.mute){ctx.moveTo(5,-4);ctx.lineTo(12,4);ctx.moveTo(12,-4);ctx.lineTo(5,4)}
    else{ctx.arc(1,0,5.5,-.8,.8);ctx.moveTo(1+10.5*Math.cos(-.8),10.5*Math.sin(-.8));ctx.arc(1,0,10.5,-.8,.8)}
    ctx.stroke();
  });
}
function drawMenu(){
  hits=[];
  ctx.fillStyle='rgba(59,42,106,.42)';ctx.fillRect(-OX,0,DW+OX*2,DH);
  const y=Math.max(TOP+20,(DH-446)/2);
  panel(24,y,312,446,28,'#FFFFFF');
  txt('选关',180,y+36,26,'#FFD45C',7);
  txt('★ '+starTotal()+' / '+LV.length*3,180,y+66,15,'#6A6890');
  toolBtn('close',280,y+12,()=>{ctx.beginPath();ctx.moveTo(-7,-7);ctx.lineTo(7,7);ctx.moveTo(7,-7);ctx.lineTo(-7,7);ctx.stroke()});
  for(let p=0;p*16<LV.length;p++)btn('pg'+p,54+p*132,y+388,120,40,(p*16+1)+'–'+Math.min(LV.length,p*16+16),p===menuPage?'#FF6B81':'#C9C2DC',17);
  for(let i=menuPage*16;i<Math.min(LV.length,menuPage*16+16);i++){
    const x=40+(i%4)*71,cy=y+86+Math.floor(i%16/4)*74,open=i<=save.top,id='go'+i,dn=pressed===id?2:0;
    ctx.globalAlpha=open?1:.45;
    panel(x,cy+dn,66,64,16,!open?'#D9D4E6':i===L?'#FFE9A8':TH[LV[i].t].sky[1],i===L?4:2.6);
    txt(''+(i+1),x+33,cy+23+dn,22,INK);
    for(let k=0;k<3;k++)drawStar(x+15+k*18,cy+47+dn,7,k<(save.stars[i]|0));
    ctx.globalAlpha=1;
    if(open)hits.push({id,x,y:cy,w:66,h:64});
  }
}
function drawClear(){
  ctx.fillStyle='rgba(59,42,106,.32)';ctx.fillRect(-OX,0,DW+OX*2,DH);
  const tot=starTotal(),max=LV.length*3,miss=LV.filter((_,i)=>(save.stars[i]|0)<3).length;
  const y=Math.max(140+TOP,DH*.5-150),k=Math.min(1,resT/.25),sc=k<1?.6+.4*k:1;
  ctx.save();ctx.translate(180,y+130);ctx.scale(sc,sc);ctx.translate(-180,-(y+130));
  panel(36,y,288,260,28,'#FFFFFF');
  txt('全部通关！',180,y+48,34,'#FFD45C',8);
  const label=tot+' / '+max;ctx.font='900 30px '+FONT;const tw=ctx.measureText(label).width,x0=180-(tw+50)/2;
  drawStar(x0+20,y+108,20,true);txt(label,x0+50,y+111,30,INK,0,'left');
  txt(miss?'还有 '+miss+' 关没拿满三星':'全部三星，太强了！',180,y+156,16,'#6A6890');
  btn('menu',54,y+186,120,54,'选关补星','#FFB23E',19);
  btn('again',186,y+186,120,54,'再玩一轮','#FF6B81',19);
  ctx.restore();
}
function drawPlayHud(){
  if(cover)return;
  const tip=sayT>0?say:thrown===0?lv.tip:'';
  if(tip&&!hand.grab&&!shot&&!done){
    ctx.font='900 15px '+FONT;const w=ctx.measureText(tip).width+30;
    if(PD){// 蹦床就在气泡那个位置，提示挪到顶上，免得挡住
      panel(180-w/2,64+TOP,w,32,16,'#FFFFFF',2.8);txt(tip,180,81+TOP,15,INK);return;
    }
    const pop=T<.4?Math.sin(T/.4*Math.PI/2):1,bob=Math.sin(menuT*2.5)*2;
    ctx.save();ctx.translate(180,BY-HR-48+bob);ctx.scale(pop,pop);ctx.translate(-180,-(BY-HR-48));
    bubble(180,BY-HR-64,w,32);txt(tip,180,BY-HR-47,15,INK);ctx.restore();
  }
}
function render(){
  ctx.setTransform(S,0,0,S,OX*S,0);
  hits=[];
  ctx.save();
  if(shake>.3)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  drawWorld();
  const gt=drawGuide();drawHand(!!gt);if(gt)txt(gt,180,BY-HR-34,16,'#fff',5);
  drawParts();drawTop();
  drawPlayHud();drawWinStars();
  if(scr==='play')drawTools();
  if(scr==='menu')drawMenu();
  if(scr==='clear')drawClear();
  ctx.restore();
}

let menuFrom='play';
function act(id){
  if(id==='again'){sfx.tap();scr='play';startLevel(0)}
  else if(id==='retry'){sfx.tap();startLevel(L)}
  else if(id==='next')finish();
  else if(id==='menu'){sfx.tap();menuFrom=scr;hand.grab=false;hand.spin=0;menuPage=L>>4;scr='menu'}
  else if(id.indexOf('pg')===0){sfx.tap();menuPage=+id.slice(2)}
  else if(id==='close'){sfx.tap();scr=menuFrom}
  else if(id==='mute'){save.mute=!save.mute;persist();sfx.tap()}
  else if(id.indexOf('go')===0){sfx.tap();scr='play';save.lv=+id.slice(2);persist();startLevel(save.lv)}
  else if(id.indexOf('lv')===0)startLevel(+id.slice(2));
}
const pt=e=>({x:e.clientX/SC-OX,y:e.clientY/SC});
// 一个采样点。t 是事件自带的时间，w 是收到它的时间：掉帧时事件会晚到，按 w 算速度就不准。
const sample=e=>{const p=pt(e),w=performance.now();return{t:typeof e.timeStamp==='number'?e.timeStamp:w,w,x:p.x,y:p.y}};
const hitAt=(x,y)=>{for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(x>=h.x-4&&x<=h.x+h.w+4&&y>=h.y-4&&y<=h.y+h.h+4)return h.id}return null};
function down(e){
  if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(err){}}
  if(ac&&ac.state==='suspended')ac.resume();
  if(hand.grab||pressed)return;
  const p=pt(e);
  hand.pid=e.pointerId;
  pressed=hitAt(p.x,p.y);
  if(pressed)return;
  const onBall=Math.hypot(p.x-180,p.y-BY)<HR+40;
  if(scr==='play'&&done==='win'&&!shot&&doneT>(onBall?.1:.35)){finish();if(scr!=='play')return}// 直接接着按住下一关的球，这一甩不白甩
  if(scr==='play'&&!done&&!shot&&left>0&&nextT<=0&&onBall){
    hand.grab=true;hand.sx=hand.x=p.x;hand.sy=hand.y=p.y;hand.spin=0;hand.tick=0;hand.lv=null;aid=aidJob=null;
    hand.mark=sample(e);hand.samples=[hand.mark];
    try{cv.setPointerCapture(e.pointerId)}catch(err){}
  }
}
function move(e){
  if(!hand.grab||e.pointerId!==hand.pid)return;
  // 掉帧时浏览器会把中间的点合并成一个事件，拆开来用，圈数和速度才准
  const all=typeof e.getCoalescedEvents==='function'?e.getCoalescedEvents():[];
  for(const q of all.length?all:[e])track(sample(q));
}
function track(p){
  const s=hand.samples,l=s[s.length-1],dx=p.x-l.x,dy=p.y-l.y;
  // 圈数隔 6 像素才算一段：点很密、手指发抖时，相邻两点的方向是乱的。力度仍用每个点
  const m=hand.mark,ex=p.x-m.x,ey=p.y-m.y;
  if(Math.hypot(ex,ey)>6){
    if(hand.lv){const c=hand.lv[0]*ey-hand.lv[1]*ex,d=hand.lv[0]*ex+hand.lv[1]*ey;hand.spin=clamp(hand.spin+clamp(Math.atan2(c,d),-1.1,1.1),-SPINMAX*1.05,SPINMAX*1.05)}
    hand.lv=[ex,ey];hand.mark=p;
  }
  if(Math.hypot(dx,dy)>2.5){s.push(p);if(s.length>120)s.shift()}
  hand.x=p.x;hand.y=p.y;
}
function up(e){
  if(ac&&ac.state==='suspended')ac.resume();
  if(e.pointerId!==hand.pid)return;
  const p=pt(e);
  if(pressed){const id=pressed;pressed=null;if(hitAt(p.x,p.y)===id)act(id);return}
  if(!hand.grab)return;
  hand.grab=false;
  const s=hand.samples,end=sample(e),k0=end.t-s[0].t,k1=end.w-s[0].w;
  s.push(end);
  if(!(k0>k1*.3&&k0<k1*3+30))for(const q of s)q.t=q.w;// 有的环境事件时间不动或单位不对，退回收到的时间
  // 从 i 往回看 ms 毫秒，返回这一段的整体方向
  const back=(i,ms)=>{while(i>0&&Math.hypot(s[i].x-s[i-1].x,s[i].y-s[i-1].y)<=.5)i--;// 松手前停住的那一下没有方向
    let j=Math.max(0,i-1);while(j>0&&s[i].t-s[j-1].t<ms)j--;const x=s[i].x-s[j].x,y=s[i].y-s[j].y,l=Math.hypot(x,y)||1;return[x/l,y/l]};
  // 第 k 小段有没有偏离方向 u；没动的不算
  const off=(k,u)=>{const x=s[k].x-s[k-1].x,y=s[k].y-s[k-1].y,l=Math.hypot(x,y);return l>.5&&(x*u[0]+y*u[1])/l<.8};
  // 抬手时手指常会滚一下。末尾 60 毫秒里跟这一甩的大方向不一致的小段去掉，按滚之前算
  let n=s.length-1;const main=back(n,100);
  for(let k=n;k>1&&end.t-s[k-1].t<60;k--)if(off(k,main))n=k-1;
  const p1=s[n],t1=end.t,u=back(n,40);
  // 往回找这一甩从哪里开始：隔 6 像素看方向，点再密也能分清画圈和上甩
  const turned=i=>{let k=i-1;while(k>0&&Math.hypot(s[i].x-s[k].x,s[i].y-s[k].y)<6)k--;const x=s[i].x-s[k].x,y=s[i].y-s[k].y,l=Math.hypot(x,y);return l>4&&(x*u[0]+y*u[1])/l<.8};
  let i=n;while(i>0&&t1-s[i-1].t<140&&!turned(i))i--;
  const a=s[i],dt=(t1-a.t)/1000;
  const weak=msg=>{hand.spin=0;if(Math.hypot(p.x-hand.sx,p.y-hand.sy)>18||s.length>8){say=msg||'再用力一点，往上甩';sayT=1.6}};
  if(dt<.012){weak();return}
  const vx=(p1.x-a.x)/dt,vy=(p1.y-a.y)/dt,sp=Math.hypot(vx,vy);
  if(sp>=480&&Math.abs(vx)>-vy*1.5){weak('太斜了，往上甩');return}
  if(vy>-420||sp<480){weak();return}
  flick(sp,Math.atan2(vx,-vy),hand.spin);
  hand.spin=0;
}
// 甩手速度换成出手速度：越用力越远，辅助大的关卡差得少一些。
function powerOf(sp,v0){
  const q=Math.sqrt(lv.g||1);
  return clamp(v0+1.5*q*(1-.7*(lv.as||0))*Math.log(sp/1300),v0-2.5*q,v0+1.6*q);
}
function flick(sp,ang,spin){
  const v0=vIdeal(aimAt()),v=powerOf(sp,v0),phi=clamp(ang*.8,-.8,.8);
  let s=clamp(spin/SPINMAX,-1,1);if(Math.abs(s)<.1)s=0;
  return launch(v,phi,s);
}
// 输入：有 Pointer Events 就用它；没有的环境（部分小游戏/互动容器的适配层只发 touch 事件）退回 touch。
const on=(t,ev,f,o)=>{try{t&&t.addEventListener&&t.addEventListener(ev,f,o)}catch(e){}};
const cancel=()=>{pressed=null;hand.grab=false;hand.spin=0};
if(typeof window.PointerEvent==='function'){
  on(cv,'pointerdown',down);
  on(window,'pointermove',move);
  on(window,'pointerup',up);
  on(window,'pointercancel',cancel);
}else{
  const tw=f=>e=>{
    const ts=e.changedTouches||[];
    for(let i=0;i<ts.length;i++){const t=ts[i];f({clientX:t.clientX,clientY:t.clientY,pointerId:t.identifier,timeStamp:e.timeStamp})}
    if(e.cancelable&&e.preventDefault)e.preventDefault();
  };
  on(cv,'touchstart',tw(down),{passive:false});
  on(window,'touchmove',tw(move),{passive:false});
  on(window,'touchend',tw(up),{passive:false});
  on(window,'touchcancel',cancel);
}
on(window,'contextmenu',e=>e.preventDefault());
on(window,'resize',resize);

window.__sh={
  flick,launch,act,P,guide:guideFor,rehearse,
  aid(){const s=clamp(hand.spin/SPINMAX,-1,1);return{ok:!!(aid&&aid.ok)&&!spinAdvice(s),ang:aid?aid.ang:0,msg:guideText(s)}},
  setCover(v){cover=!!v},setNet(v){noNet=!v},levels:LV.length,oldMap:OLD,
  get state(){return{saveMode,say:sayT>0?say:'',stars:save.stars.slice(),top:save.top,mute:save.mute,hits:hits.map(h=>Object.assign({},h)),TOP,scr,L,goals,left,thrown,done,shot:shot?{p:shot.p.slice(),t:shot.t,scored:shot.scored}:null,hoop:{x:HP.x,y:HP.y,z:HP.z},saved:save.lv,ideal:vIdeal(aimAt()),need:needOf(),T,rings:RG.map(o=>o.on),pops:OB.filter(o=>o.dead).length,ball:{x:180,y:BY},view:{SC,OX,DH}}},
  step(sec){const n=Math.round(sec*120);for(let i=0;i<n;i++)update(1/120)}
};

let last=0;
function frame(ts){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
  if(!W)resize();
  if(!W)return;
  if(artDirty){artDirty=false;bakeStatic();bakeLevel()}
  ballFace=done==='win'?'happy':done==='fail'?'sad':null;
  update(dt);stepGuide();render();
}
startLevel(save.lv);scr='play';
resize();
requestAnimationFrame(frame);

  }
  return {
    down: (x, y, time) => fire('pointerdown', x, y, time),
    move: (x, y, time) => fire('pointermove', x, y, time),
    up: (x, y, time) => fire('pointerup', x, y, time),
    cancel: () => fire('pointercancel', 0, 0),
    pause() { paused = true; stopFrame(); fire('pointercancel', 0, 0); },
    resume() { paused = false; schedule(); },
    destroy() { dead = true; stopFrame(); pending = null; },
  };
}
