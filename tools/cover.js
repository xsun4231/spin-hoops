// 生成抖音小站要的 9:16 竖版封面（1080×1920），直接用游戏本身的画面。
// 用法：node tools/cover.js [输出路径]，默认 store/cover-9x16.png
const path=require('path'),fs=require('fs');
const {boot}=require('./harness');
const GAME=path.join(__dirname,'..','game','game.js');
const OUT=process.argv[2]||path.join(__dirname,'..','store','cover-9x16.png');
const LEVEL=2,SIZE={w:432,h:768,dpr:2.5}; // 432×768 × 2.5 = 1080×1920，逻辑高度 640
// 1) 无画面模式里找一记带旋转、绕过障碍进框的球，并记下整条轨迹
const n=boot(GAME,Object.assign({nullDraw:true},SIZE));n.frames(2);
let sh=n.sh,P=null,path3=[];
outer:for(const s of[1,-1])for(let dv=-1;dv<=1;dv+=.25)for(let phi=-.5;phi<=.5;phi+=.05){
  sh.act('lv'+LEVEL);sh.step(1);if(!sh.launch(sh.state.ideal+dv,phi,s))continue;
  const pts=[];
  for(let k=0;k<70;k++){sh.step(1/15);const b=sh.state.shot;if(b)pts.push(b.p.slice());if(sh.state.goals>0){P=[dv,phi,s];path3=pts;break outer}}
}
if(!P)throw new Error('没找到弧线进球');
// 2) 真画面里重放到球飞到一半左右
const g=boot(GAME,SIZE);g.frames(2);sh=g.sh;sh.setCover(true);
sh.act('lv'+LEVEL);sh.step(1-2/60);sh.launch(sh.state.ideal+P[0],P[1],P[2]);
const hz=sh.state.hoop.z;
for(let k=0;k<600;k++){g.frames(1,1/120);const b=sh.state.shot;if(b&&b.p[2]>1.3)break}
g.frames(1,1/120);
const ctx=g.main.getContext('2d'),S=g.main.width/360; // 逻辑宽度 360
ctx.setTransform(S,0,0,S,0,0);
// 3) 前方虚线轨迹
const bz=sh.state.shot.p[2];
const ahead=path3.filter(p=>p[2]>bz+.25).map(p=>sh.P(p[0],p[1],p[2]));
ctx.lineCap='round';ctx.setLineDash([2,13]);
for(const [w,c] of [[9,'rgba(74,52,112,.35)'],[6,'#FFFFFF']]){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();ahead.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](q.x,q.y));ctx.stroke()}
ctx.setLineDash([]);
// 4) 标题和一句话玩法
const FONT='"PingFang SC",sans-serif',INK='#4A3470';
const txt=(s,x,y,size,fill,sw)=>{ctx.font='900 '+size+'px '+FONT;ctx.textAlign='center';ctx.textBaseline='middle';if(sw){ctx.lineJoin='round';ctx.lineWidth=sw;ctx.strokeStyle=INK;ctx.strokeText(s,x,y)}ctx.fillStyle=fill;ctx.fillText(s,x,y)};
ctx.save();ctx.translate(180,92);ctx.rotate(-.05);
txt('转转投篮',0,6,70,'rgba(59,42,106,.25)',16);
txt('转转投篮',0,0,70,'#FFD45C',14);ctx.restore();
ctx.font='900 19px '+FONT;const tag='画个圈，甩出弧线球',tw=ctx.measureText(tag).width+40;
ctx.beginPath();ctx.roundRect(180-tw/2,142,tw,40,20);ctx.fillStyle='#FFFFFF';ctx.fill();ctx.lineWidth=3.2;ctx.strokeStyle=INK;ctx.stroke();
txt(tag,180,163,19,INK);
fs.mkdirSync(path.dirname(OUT),{recursive:true});
fs.writeFileSync(OUT,g.main.toBuffer('image/png'));
console.log('封面已写入',OUT,g.main.width+'×'+g.main.height);
