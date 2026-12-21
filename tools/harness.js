// 无界面运行 game/game.js：用 @napi-rs/canvas 画图，配一层很薄的 DOM 替身。
// 试玩脚本（playtest.js）和封面脚本（cover.js）都靠它。
const fs=require('fs'),vm=require('vm'),path=require('path');
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
// 游戏字体栈第一个是 PingFang SC，这里把本机能找到的中文字体注册成这个名字。
const FONTS=[process.env.SH_FONT,'/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc','C:\\Windows\\Fonts\\msyhbd.ttc','C:\\Windows\\Fonts\\msyh.ttc','/System/Library/Fonts/PingFang.ttc'];
for(const f of FONTS){if(f&&fs.existsSync(f)){GlobalFonts.registerFromPath(f,'PingFang SC');break}}

function boot(gamePath,opt){
  opt=opt||{};
  const W=opt.w||390,H=opt.h||844,dpr=opt.dpr||2;
  const listeners={};
  const store=opt.store||{};
  let rafCb=null;
  const noop=new Proxy(function(){},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'?()=>({addColorStop(){}}):noop,set:()=>true,apply:()=>undefined});
  const mk=opt.nullDraw?()=>({style:{},width:2,height:2,getContext:()=>noop,addEventListener:(t,f)=>{(listeners['cv:'+t]=listeners['cv:'+t]||[]).push(f)},setPointerCapture(){}}):()=>{const c=createCanvas(2,2);c.style={};c.addEventListener=(t,f)=>{(listeners['cv:'+t]=listeners['cv:'+t]||[]).push(f)};c.setPointerCapture=()=>{};return c};
  const main=mk();
  const document={
    getElementById:()=>main,
    createElement:t=>mk(),
    body:{style:{}},
    addEventListener(){},
  };
  const window={
    innerWidth:W,innerHeight:H,devicePixelRatio:dpr,
    addEventListener:(t,f)=>{(listeners['w:'+t]=listeners['w:'+t]||[]).push(f)},
    AudioContext:undefined,
  };
  let now=0;
  const sandbox={
    window,document,console,Math,JSON,Date,
    localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},
    navigator:{},performance:{now:()=>now},
    requestAnimationFrame:cb=>{rafCb=cb},
    setTimeout:(f)=>0,clearTimeout(){},
    Image:class{},
  };
  if(opt.noLocalStorage)delete sandbox.localStorage;
  if(opt.xhs)window.xhs=opt.xhs;
  window.window=window;
  Object.assign(window,{document,localStorage:sandbox.localStorage,navigator:sandbox.navigator,performance:sandbox.performance,requestAnimationFrame:sandbox.requestAnimationFrame});
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(gamePath,'utf8'),sandbox,{filename:path.basename(gamePath)});
  const api={
    sandbox,window,main,listeners,store,
    get sh(){return window.__sh},
    frames(n,dt){dt=dt||1/60;for(let i=0;i<n;i++){now+=dt*1000;const cb=rafCb;rafCb=null;if(cb)cb(now)}},
    png(file){fs.writeFileSync(file,main.toBuffer('image/png'))},
    fire(kind,type,ev){(listeners[kind+':'+type]||[]).forEach(f=>f(Object.assign({preventDefault(){},pointerId:1},ev)))},
    get now(){return now},
  };
  return api;
}
module.exports={boot};
