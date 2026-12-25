// 把 game/game.js 包成抖音落地页能用的模块：douyin-card/src/lib/spin-hoops.js。
// 小程序里没有 window / document / localStorage，这里给游戏一层很薄的替身，游戏代码本身不改。
// 用法：node tools/build-douyin.js（改过 game/game.js 之后要重跑）
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(ROOT,'game','game.js'),'utf8').trim().replace(/^\(\(\)=>\{\s*'use strict';/,'').replace(/\}\)\(\);$/,'').replace(/ctx\.drawImage\(sp\.c,/g,'blit(ctx,sp.c,');
if(src.split('blit(ctx,sp.c,').length!==3)throw new Error('game.js 里贴图的写法变了，检查 put()');
const out=`/* eslint-disable */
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
${src}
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
`;
const file=path.join(ROOT,'douyin-card','src','lib','spin-hoops.js');
fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,out);
console.log('已生成',path.relative(ROOT,file),(out.length/1024).toFixed(1)+' KiB');
