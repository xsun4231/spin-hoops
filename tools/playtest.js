// 逐关自动试玩：每关先故意投丢 0/1/2 次，再搜一组能进的出手参数，
// 检查星级、存档、第 16 关之后的通关画面和「再玩一轮」。
// 用法：node tools/playtest.js
const path=require('path');
const {boot}=require('./harness');
const GAME=path.join(__dirname,'..','game','game.js');
const g=boot(GAME,{nullDraw:true});g.frames(2);
const sh=g.sh,st=()=>sh.state;
const N=16;
function seq(i,m){sh.act('lv'+i);sh.step(1.0);for(let k=0;k<m;k++){sh.launch(4,0,0);for(let j=0;j<100&&st().shot;j++)sh.step(.05);sh.step(.2)}}
function attempt(i,m,p){seq(i,m);if(!sh.launch(st().ideal+p[0],p[1],p[2]))return false;for(let k=0;k<70;k++){sh.step(1/15);if(st().goals>0)return true}return false}
function solve(i,m){for(let dv=-1;dv<=1;dv+=.25)for(let phi=-.5;phi<=.5;phi+=.05)for(const s of[0,.5,-.5,1,-1]){if(attempt(i,m,[dv,phi,s]))return [dv,phi,s]}return null}
let fail=0;const res=[];
for(let i=0;i<N;i++){
  const m=i%3,p=solve(i,m);
  if(!p){console.log(`第 ${i+1} 关：没找到能进的出手`);fail++;continue}
  attempt(i,m,p);
  for(let k=0;k<400&&st().scr==='play'&&st().L===i;k++)sh.step(1/30);
  res.push(`${i+1}关${m+1}投`);
}
console.log(res.join(' '));
const sv=JSON.parse(g.store['spinhoops.v2']||'{}');
const want=Array.from({length:N},(_,i)=>3-i%3);
const check=(ok,msg)=>{console.log((ok?'通过':'失败')+'：'+msg);if(!ok)fail++};
check(JSON.stringify(sv.stars)===JSON.stringify(want),'星级 1投3星/2投2星/3投以上1星 '+JSON.stringify(sv.stars));
check(st().scr==='clear','最后一关进球后显示通关画面');
sh.act('again');check(st().scr==='play'&&st().L===0,'「再玩一轮」回到第 1 关');
sh.act('lv0');sh.launch(4,0,0);sh.step(6);const t1=st().thrown;sh.act('retry');
check(t1===1&&st().thrown===0,'「重来」清零本关用球数');
sh.act('mute');check(JSON.parse(g.store['spinhoops.v2']).mute===true,'静音设置写进存档');sh.act('mute');
sh.act('menu');check(st().scr==='menu','打开选关');sh.act('go2');check(st().scr==='play'&&st().L===2,'选关进入第 3 关');
{// 从篮板后上方落下的球不能瞬移到篮板前面
  let jump=0;
  for(let k=0;k<60;k++){sh.act('lv6');sh.launch(st().ideal+.4+k*.03,.11,0);let z=null;for(let j=0;j<500&&st().shot;j++){sh.step(1/120);const b=st().shot;if(!b)break;if(z!==null)jump=Math.max(jump,Math.abs(b.p[2]-z));z=b.p[2]}}
  check(jump<.14,'球碰篮板不瞬移（单步最大位移 '+jump.toFixed(2)+'）');
}
const old=boot(GAME,{nullDraw:true,store:{'spinhoops.v2':JSON.stringify({lv:5})}});
check(old.sh.state.L===5&&old.sh.state.top===5,'旧存档（只有关卡号）照常读取，之前的关都能选');
const bad=boot(GAME,{nullDraw:true,store:{'spinhoops.v2':'{坏'}});
check(bad.sh.state.L===0,'存档损坏时从第 1 关开始');
const nols=boot(GAME,{nullDraw:true,noLocalStorage:true});
check(nols.sh.state.L===0,'没有 localStorage 也能启动');
process.exit(fail?1:0);
