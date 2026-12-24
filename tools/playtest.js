// 逐关自动试玩：每关先故意投丢 0/1/2 次，再逐球搜能进的出手，直到过关，
// 检查星级、存档、旧存档换算、最后一关之后的通关画面和「再玩一轮」。
// 搜的时候关掉篮网模拟（快很多），搜到后开着篮网从头重放一遍确认。
// 用法：node tools/playtest.js
const path=require('path');
const {boot}=require('./harness');
const GAME=path.join(__dirname,'..','game','game.js');
const g=boot(GAME,{nullDraw:true});g.frames(2);
const sh=g.sh,st=()=>sh.state;
const N=sh.levels;
// 一球：等 wait 秒，再按 [速度差, 角度, 转速] 出手；返回这一球进没进
function shoot([wait,dv,phi,s]){
  sh.step(wait);const g0=st().goals;
  if(!sh.launch(st().ideal+dv,phi,s))return false;
  for(let k=0;k<120&&st().shot;k++){sh.step(1/15);if(st().goals>g0&&st().done)return true}
  sh.step(.5);return st().goals>g0;
}
const MISS="miss";// 故意投丢：轻轻一扔
function replay(i,shots){sh.act('lv'+i);sh.step(1);let ok=false;for(const q of shots){if(q===MISS){sh.launch(4,0,0);for(let k=0;k<100&&st().shot;k++)sh.step(.05);sh.step(.5)}else ok=shoot(q)}return ok}
const DV=[0,-.25,.25,-.5,.5,-.75,.75,1],PHI=[0];for(let a=.05;a<.56;a+=.05)PHI.push(a,-a);
function solve(i,m){
  const shots=Array(m).fill(MISS);let popped=0;
  replay(i,shots);const need=st().need;
  for(let goals=0;goals<need;){
    let hit=null;
    search:for(const w of[0,.7,1.4])for(const s of[0,.5,-.5,.75,-.75])for(const dv of DV)for(const phi of PHI)if(replay(i,shots.concat([[w,dv,phi,s]]))){hit=[w,dv,phi,s];break search}
    if(hit){shots.push(hit);goals++;continue}
    if(popped++)return null;
    shots.push([0,0,0,0]);// 直着投一球先把挡路的气球砸破
    if(replay(i,shots)||!st().pops)return null;
  }
  return shots;
}
let fail=0;const res=[],want=[];
const PAR={6:2,12:2,27:5,31:4};// 三星允许用几球，没列的是 1
const from=+(process.env.FROM||1)-1,to=+(process.env.TO||N);
for(let i=from;i<to;i++){
  const m=i%3;sh.setNet(false);const p=solve(i,m);
  if(!p){console.log(`第 ${i+1} 关：没找到能过关的出手`);fail++;continue}
  sh.setNet(true);
  if(!replay(i,p)||st().done!=='win'){console.log(`第 ${i+1} 关：开着篮网重放没过关`);fail++}
  const n=p.length,par=PAR[i]||1;want[i]=n<=par?3:n===par+1?2:1;
  if(st().stars[i]!==want[i]){console.log(`第 ${i+1} 关：投了 ${n} 球，应得 ${want[i]} 星，实得 ${st().stars[i]}`);fail++}
  for(let k=0;k<400&&st().scr==='play'&&st().L===i;k++)sh.step(1/30);
  res.push(`${i+1}关${n}投${want[i]}星`);
}
console.log(res.join(' '));
if(to<N)process.exit(fail?1:0);// 分段跑时，后面的检查只在最后一段做
const check=(ok,msg)=>{console.log((ok?'通过':'失败')+'：'+msg);if(!ok)fail++};
check(st().scr==='clear','最后一关进球后显示通关画面');
sh.act('again');check(st().scr==='play'&&st().L===0,'「再玩一轮」回到第 1 关');
sh.act('lv0');sh.launch(4,0,0);sh.step(6);const t1=st().thrown;sh.act('retry');
check(t1===1&&st().thrown===0,'「重来」清零本关用球数');
sh.act('mute');check(JSON.parse(g.store['spinhoops.v2']).mute===true,'静音设置写进存档');sh.act('mute');
sh.act('menu');check(st().scr==='menu','打开选关');sh.act('go2');check(st().scr==='play'&&st().L===2,'选关进入第 3 关');
{// 从篮板后上方落下的球不能瞬移到篮板前面
  let jump=0;
  for(let k=0;k<60;k++){sh.act('lv9');sh.launch(st().ideal+.4+k*.03,.11,0);let z=null;for(let j=0;j<500&&st().shot;j++){sh.step(1/120);const b=st().shot;if(!b)break;if(z!==null)jump=Math.max(jump,Math.abs(b.p[2]-z));z=b.p[2]}}
  check(jump<.14,'球碰篮板不瞬移（单步最大位移 '+jump.toFixed(2)+'）');
}
const old=boot(GAME,{nullDraw:true,store:{'spinhoops.v2':JSON.stringify({lv:5})}});
check(old.sh.state.L===sh.oldMap[5]&&old.sh.state.top===sh.oldMap[5],'旧存档（只有关卡号）换算到新位置，之前的关都能选');
{
  const os=[3,2,1,3,3,2,1,3,3,2,1,3,3,2,1,3],b=boot(GAME,{nullDraw:true,store:{'spinhoops.v2':JSON.stringify({lv:0,top:15,stars:os,mute:true})}});
  const s1=b.sh.state;check(os.every((v,i)=>s1.stars[sh.oldMap[i]]===v)&&s1.stars.reduce((a,c)=>a+c,0)===36&&s1.top===29&&s1.mute,'旧 16 关存档：星星跟着关卡走，全部通关过的能选到第 30 关');
  b.sh.act('mute');const c=boot(GAME,{nullDraw:true,store:b.store}).sh.state;
  check(JSON.stringify(c.stars)===JSON.stringify(s1.stars)&&c.top===29,'换算只做一次，再次打开星星不变');
}
const bad=boot(GAME,{nullDraw:true,store:{'spinhoops.v2':'{坏'}});
check(bad.sh.state.L===0,'存档损坏时从第 1 关开始');
const nols=boot(GAME,{nullDraw:true,noLocalStorage:true});
check(nols.sh.state.L===0,'没有 localStorage 也能启动');
process.exit(fail?1:0);
