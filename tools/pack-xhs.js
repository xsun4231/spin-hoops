// 把 game/ 打成小红书「小工具」可上传的离线 zip，并按官方文档的规则先做检查。
// 规则来源：小红书小工具开发文档 https://miniapp-sandbox.xiaohongshu.com/minitool/doc
//   - 只能有一个 HTML 入口 index.html；脚本必须是包内 .js 文件用 <script src> 引用，不能内联、不能 onclick=
//   - 只允许 html/css/js/图片/音视频/字体/json 这些文件类型
//   - 不能联网（fetch/XHR/WebSocket…）、不能 eval/new Function/WebAssembly/window.open 等
//   - Android 端按 Chrome 61 兼容：JS 语法不超过 ES2017
// 文档没写 zip 大小和文件数上限；这里按第三方打包工具的说法（≤10 MiB、解压 ≤30 MiB、≤2000 个文件）把关，未经官方核实。
// 用法：cd tools && npm run pack:xhs   →  dist/spin-hoops-xhs.zip
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const acorn=require('acorn');

const ROOT=path.resolve(__dirname,'..');
const SRC=path.join(ROOT,'game');
const OUT=path.join(ROOT,'dist');
const ZIP=path.join(OUT,'spin-hoops-xhs.zip');

const errors=[],passed=[];
const err=m=>errors.push(m),ok=m=>passed.push(m);

function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const p=path.join(dir,e.name);return e.isDirectory()?walk(p):[p]})}
const rel=p=>path.relative(SRC,p).split(path.sep).join('/');
const files=walk(SRC).filter(f=>!/(^|[\\/])(\.DS_Store|Thumbs\.db)$/.test(f));

// ---------- 包结构 ----------
const ALLOWED=new Set(['.html','.css','.js','.png','.jpg','.jpeg','.gif','.webp','.svg','.mp3','.m4a','.aac','.wav','.mp4','.woff','.woff2','.json']);
const html=files.filter(f=>f.endsWith('.html'));
if(html.length===1&&rel(html[0])==='index.html')ok('只有一个 HTML 入口，且是根目录的 index.html');
else err('HTML 入口应只有根目录的 index.html，实际：'+html.map(rel).join(', '));
for(const f of files){
  if(!ALLOWED.has(path.extname(f).toLowerCase()))err('不支持的文件类型：'+rel(f));
  if(/\.map$|node_modules|\.git/.test(rel(f)))err('不该打包的文件：'+rel(f));
}

// ---------- index.html ----------
const indexHtml=fs.readFileSync(path.join(SRC,'index.html'),'utf8');
const htmlChecks=[
  [/^<!DOCTYPE html>/i.test(indexHtml.trim()),'<!DOCTYPE html>'],
  [/<html[^>]*\blang="zh-CN"/.test(indexHtml),'lang="zh-CN"'],
  [/<meta\s+charset="UTF-8"/i.test(indexHtml),'charset=UTF-8'],
  [/name="viewport"[^>]*width=device-width/.test(indexHtml)&&/viewport-fit=cover/.test(indexHtml),'viewport 含 width=device-width 和 viewport-fit=cover'],
];
for(const [pass,label] of htmlChecks)pass?ok('index.html：'+label):err('index.html 缺少：'+label);
if([...indexHtml.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>/g)].length)err('index.html 有内联脚本');
else ok('index.html 没有内联脚本');
if(/type="module"/.test(indexHtml))err('index.html 用了 type="module"');
if(/\son[a-z]+\s*=/i.test(indexHtml))err('index.html 有行内事件属性（onclick= 等）');
if(/javascript:/i.test(indexHtml))err('index.html 有 javascript: 链接');
if(/<base\b|<iframe\b|<object\b|<form\b|http-equiv="Content-Security-Policy"/i.test(indexHtml))err('index.html 有 <base>/<iframe>/<object>/<form>/自建 CSP');
for(const m of indexHtml.matchAll(/(?:src|href)="([^"]+)"/g)){
  const ref=m[1];
  if(/^(https?:)?\/\//.test(ref))err('index.html 引用了外部地址：'+ref);
  else if(!fs.existsSync(path.join(SRC,ref.replace(/^\.\//,''))))err('index.html 引用的文件不在包里：'+ref);
}

// ---------- JS ----------
const BANNED=['fetch(','XMLHttpRequest','WebSocket','EventSource','RTCPeerConnection','navigator.geolocation','navigator.clipboard',
  'execCommand(','navigator.bluetooth','navigator.usb','navigator.hid','navigator.serial','getBattery','navigator.connection',
  'navigator.credentials','navigator.locks','enumerateDevices','getUserMedia','getDisplayMedia','serviceWorker','new Worker(',
  'SharedWorker','DeviceMotionEvent','DeviceOrientationEvent','devicemotion','deviceorientation','requestFullscreen','wakeLock',
  'eval(','new Function(','WebAssembly','window.open(','window.prompt(','.download=','_blank','indexedDB','document.cookie','sessionStorage','caches.'];
for(const f of files.filter(f=>f.endsWith('.js'))){
  const code=fs.readFileSync(f,'utf8');
  try{acorn.parse(code,{ecmaVersion:2017,sourceType:'script'});ok(rel(f)+'：按 ES2017 经典脚本解析通过（Chrome 61 基线）')}
  catch(e){err(rel(f)+'：超出 ES2017 语法 '+e.message)}
  const hit=BANNED.filter(p=>code.includes(p));
  hit.length?err(rel(f)+'：用到禁用能力 '+hit.join(', ')):ok(rel(f)+'：没有联网、动态代码、跳转等禁用能力');
  const urls=[...code.matchAll(/https?:\/\/[^\s"'`)\\]+/g)].map(m=>m[0]);
  urls.length?err(rel(f)+'：有外部地址 '+urls.join(', ')):ok(rel(f)+'：没有外部地址');
  if(/localStorage/.test(code)&&!/9460/.test(code))err(rel(f)+'：用了 localStorage，但没有按 9.46 版本切到小工具存储');
}

// ---------- 打包（index.html 在 zip 根目录） ----------
const CRC=new Uint32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc32=b=>{let c=0xffffffff;for(const x of b)c=CRC[(c^x)&0xff]^(c>>>8);return(c^0xffffffff)>>>0};
function writeZip(target,entries){
  const locals=[],centrals=[];let off=0;
  const T=0,D=(2026-1980)<<9|1<<5|1;// 固定时间戳，产物可复现
  for(const {name,data} of entries){
    const nb=Buffer.from(name,'utf8'),z=zlib.deflateRawSync(data,{level:9}),crc=crc32(data);
    const l=Buffer.alloc(30);
    l.writeUInt32LE(0x04034b50,0);l.writeUInt16LE(20,4);l.writeUInt16LE(0x0800,6);l.writeUInt16LE(8,8);
    l.writeUInt16LE(T,10);l.writeUInt16LE(D,12);l.writeUInt32LE(crc,14);l.writeUInt32LE(z.length,18);
    l.writeUInt32LE(data.length,22);l.writeUInt16LE(nb.length,26);
    const c=Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(0x0800,8);c.writeUInt16LE(8,10);
    c.writeUInt16LE(T,12);c.writeUInt16LE(D,14);c.writeUInt32LE(crc,16);c.writeUInt32LE(z.length,20);c.writeUInt32LE(data.length,24);
    c.writeUInt16LE(nb.length,28);c.writeUInt32LE(off,42);
    locals.push(l,nb,z);centrals.push(c,nb);off+=30+nb.length+z.length;
  }
  const cb=Buffer.concat(centrals),e=Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50,0);e.writeUInt16LE(entries.length,8);e.writeUInt16LE(entries.length,10);
  e.writeUInt32LE(cb.length,12);e.writeUInt32LE(off,16);
  fs.writeFileSync(target,Buffer.concat([...locals,cb,e]));
}

const total=files.reduce((s,f)=>s+fs.statSync(f).size,0);
if(files.length>2000)err('文件数 '+files.length+' 超过 2000');
if(total>30*1024*1024)err('解压后 '+(total/1048576).toFixed(1)+' MiB 超过 30 MiB');

console.log('\n=== 小红书小工具包检查 ===');
for(const m of passed)console.log('  ✔ '+m);
for(const m of errors)console.log('  ✘ '+m);
if(errors.length){console.log('\n✘ 有 '+errors.length+' 个问题，没有生成 zip');process.exit(1)}

fs.mkdirSync(OUT,{recursive:true});
const entries=files.map(f=>({name:rel(f),data:fs.readFileSync(f)}))
  .sort((a,b)=>a.name==='index.html'?-1:b.name==='index.html'?1:a.name.localeCompare(b.name));
writeZip(ZIP,entries);
const size=fs.statSync(ZIP).size;
if(size>10*1024*1024){console.log('✘ zip '+(size/1048576).toFixed(1)+' MiB 超过 10 MiB');process.exit(1)}
console.log('\n✔ '+path.relative(process.cwd(),ZIP)+'：'+entries.length+' 个文件（'+entries.map(e=>e.name).join('、')+'），zip '+(size/1024).toFixed(1)+' KiB，解压 '+(total/1024).toFixed(1)+' KiB');
