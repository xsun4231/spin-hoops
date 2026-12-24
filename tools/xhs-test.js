// 小红书小工具环境的模拟测试：存档按客户端版本选存储方式、读失败不覆盖、胶囊避让。
// 用法：node tools/xhs-test.js
const path=require('path');
const {boot}=require('./harness');
const GAME=path.join(__dirname,'..','game','game.js');
const tick=()=>new Promise(r=>setImmediate(r));
async function settle(g){for(let i=0;i<10;i++)await tick();g.frames(2)}
function mockXhs(o){
  const calls=[],kv=Object.assign({},o.kv||{});
  const miniTool={};
  if(o.getStorage!==false)miniTool.getStorage=async({key})=>{calls.push(['get',key]);if(o.getFails)throw {errCode:-1};return {data:key in kv?kv[key]:''}};
  if(o.setStorage!==false)miniTool.setStorage=async({key,data})=>{calls.push(['set',key,data]);kv[key]=data};
  if(o.capsule)miniTool.getWindowInfo=async()=>({menuButtons:{capsule:o.capsule}});
  miniTool.vibrateShort=async a=>{calls.push(['vib',a.type])};
  const x={miniTool};
  if(o.bv)x.launchOptions={miniToolEnv:{buildVersion:o.bv}};
  return {x,calls,kv};
}
function scoreOnce(g){
  const sh=g.sh,st=()=>sh.state,L=st().L;
  for(let dv=-1;dv<=1;dv+=.25)for(let phi=-.5;phi<=.5;phi+=.05){
    sh.act('lv'+L);sh.step(1);
    if(!sh.launch(st().ideal+dv,phi,0))continue;
    for(let k=0;k<70;k++){sh.step(1/15);if(st().goals>0)return true}
  }
  return false;
}
let fail=0;
const check=(ok,msg)=>{console.log((ok?'通过':'失败')+'：'+msg);if(!ok)fail++};
(async()=>{
  { // 9.47：用 xhs 存储，读到旧进度，进球后写回 xhs，不碰 localStorage
    const m=mockXhs({bv:9470001,kv:{'spinhoops.v2':JSON.stringify({lv:5,stars:[3,3,2]})}});
    const g=boot(GAME,{nullDraw:true,xhs:m.x});await settle(g);
    check(g.sh.state.saveMode==='xhs'&&g.sh.state.L===g.sh.oldMap[5],'9.47：从 xhs 存储读出旧进度，换算到新关卡号');
    check(scoreOnce(g),'9.47：这一关能投进');await settle(g);
    const w=m.calls.filter(c=>c[0]==='set');
    check(w.length>0&&JSON.parse(w[w.length-1][2]).stars[0]===3,'9.47：进球后写回 xhs 存储，旧星级保留');
    check(Object.keys(g.store).length===0,'9.47：没有写 localStorage');
    check(!m.calls.some(c=>c[0]==='vib'),'9.47：低于 9.50，不调用振动');
  }
  { // 版本未知：只在内存里
    const m=mockXhs({});
    const g=boot(GAME,{nullDraw:true,xhs:m.x});await settle(g);
    check(g.sh.state.saveMode==='none','版本未知：不选任何存储');
    scoreOnce(g);await settle(g);
    check(!m.calls.some(c=>c[0]==='set')&&Object.keys(g.store).length===0,'版本未知：进球后既不写 xhs 也不写 localStorage');
    check(!m.calls.some(c=>c[0]==='vib'),'版本未知：不调用振动');
  }
  { // 明确低于 9.46：用 localStorage
    const m=mockXhs({bv:9450123});
    const g=boot(GAME,{nullDraw:true,xhs:m.x,store:{'spinhoops.v2':JSON.stringify({lv:3})}});await settle(g);
    check(g.sh.state.saveMode==='local'&&g.sh.state.L===g.sh.oldMap[3],'9.45：退回 localStorage 并读到进度');
  }
  { // 读失败：不拿默认值覆盖
    const m=mockXhs({bv:9480000,getFails:true,kv:{'spinhoops.v2':JSON.stringify({lv:7})}});
    const g=boot(GAME,{nullDraw:true,xhs:m.x});await settle(g);
    scoreOnce(g);await settle(g);
    check(g.sh.state.saveMode==='none'&&!m.calls.some(c=>c[0]==='set'),'读取失败：之后不写，原存档不被覆盖');
  }
  { // 9.55 胶囊：顶部让出位置
    const m=mockXhs({bv:9550000,capsule:{top:54,left:290,width:88,height:32}});
    const g=boot(GAME,{xhs:m.x});await settle(g);g.frames(5);
    check(g.sh.state.TOP>80,'9.55：按胶囊位置下移顶栏（TOP='+g.sh.state.TOP.toFixed(1)+'）');
    if(process.env.SH_SHOT)g.png(process.env.SH_SHOT);
    scoreOnce(g);await settle(g);
    check(m.calls.some(c=>c[0]==='vib'),'9.55：进球用 vibrateShort 振动');
  }
  process.exit(fail?1:0);
})();
