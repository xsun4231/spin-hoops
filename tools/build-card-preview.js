// 生成兴趣卡的网页试玩版 dist/card-preview/：卡面（用真的 card-game.ts）＋点「闯 32 关」进落地页（用真的 spin-hoops.js）。
// 只用来在浏览器里先玩起来，不是上传抖音的包。用法：node tools/build-card-preview.js
const fs=require('fs'),path=require('path'),es=require('esbuild');
const ROOT=path.join(__dirname,'..'),OUT=path.join(ROOT,'dist','card-preview'),DC=path.join(ROOT,'douyin-card');
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(path.join(OUT,'art'),{recursive:true});
for(const f of fs.readdirSync(path.join(ROOT,'game','art')))if(/\.(png|jpg)$/.test(f))fs.copyFileSync(path.join(ROOT,'game','art',f),path.join(OUT,'art',f));
es.buildSync({stdin:{contents:fs.readFileSync(path.join(__dirname,'card-preview','main.js'),'utf8'),resolveDir:path.join(__dirname,'card-preview')},bundle:true,format:'iife',target:'es2017',outfile:path.join(OUT,'main.js')});
const css=fs.readFileSync(path.join(DC,'opencard/src/pages/index/index.css'),'utf8');
fs.writeFileSync(path.join(OUT,'index.html'),fs.readFileSync(path.join(__dirname,'card-preview','index.html'),'utf8').replace('/*CARD_CSS*/',()=>css));
console.log('已生成',path.relative(ROOT,OUT));
