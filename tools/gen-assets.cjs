// 把 game/art 里的图转存到抖音平台，并把地址写进兴趣卡和落地页的 assets.ts。
// 要在登录了 interest-card-cli 的电脑上、douyin-card/ 已是平台工程之后运行：node tools/gen-assets.cjs
// 传过的图记在 tools/asset-urls.json，再跑只补没传的。换了图就先删掉它在里面的那一行。
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')

const ROOT = path.join(__dirname, '..')
const PROJ = path.join(ROOT, 'douyin-card')
const ART_DIR = path.join(ROOT, 'game', 'art')
const TMP = path.join(PROJ, '.tmp', 'art')
const MAP = path.join(__dirname, 'asset-urls.json')
const CARD = ['bg0', 'ball', 'ball_happy', 'ball_sad', 'ball_dizzy', 'board', 'obs0', 'pal0', 'pal1', 'pal2', 'pal3', 'pal0_cheer', 'pal1_cheer', 'fx_conf0', 'fx_conf1', 'fx_conf2', 'fx_star0', 'fx_heart0', 'fx_dot3']

const urls = fs.existsSync(MAP) ? JSON.parse(fs.readFileSync(MAP, 'utf8')) : {}
const files = fs.readdirSync(ART_DIR).filter((f) => /\.(png|jpg)$/.test(f))
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)

function transfer(file) {
  for (let attempt = 0; ; attempt++) {
    let out
    try {
      out = execFileSync('interest-card-cli', ['transfer-file', `.tmp/art/${file}`, '--json'], { cwd: PROJ, encoding: 'utf8', shell: true, stdio: ['ignore', 'pipe', 'ignore'] })
    } catch (error) {
      out = String(error.stdout || '')
    }
    const res = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1))
    if (res.ok && res.data?.url) return res.data.url
    if (attempt >= 3 || res.error?.code !== 'CARD_RATE_LIMITED') throw new Error(JSON.stringify(res.error || res).slice(0, 200))
    sleep(((res.error.details?.retryAfterSeconds || 3) + 2) * 1000 * (attempt + 1))
  }
}

fs.mkdirSync(TMP, { recursive: true })
const failed = []
for (const file of files) {
  const name = file.replace(/\.\w+$/, '')
  if (urls[name]) continue
  fs.copyFileSync(path.join(ART_DIR, file), path.join(TMP, file))
  try {
    urls[name] = transfer(file)
    fs.writeFileSync(MAP, `${JSON.stringify(urls, null, 1)}\n`)
    sleep(1500)
  } catch (error) {
    failed.push(`${file}: ${error.message}`)
  }
}

function write(file, names, note) {
  const rows = names.filter((n) => urls[n]).map((n) => `  ${n}: '${urls[n]}'`)
  fs.writeFileSync(path.join(PROJ, file), `// 平台图片地址，由 tools/gen-assets.cjs 写入；${note}\nexport const ART: Record<string, string> = {\n${rows.join(',\n')}\n}\n`)
}
write('opencard/src/data/assets.ts', CARD, '键名是 game/art 里的文件名。')
write('src/data/assets.ts', files.map((f) => f.replace(/\.\w+$/, '')).sort(), '键名是 game/art 里的文件名。')
console.log(`已有地址 ${files.length - failed.length}/${files.length}`)
failed.forEach((x) => console.log('失败', x))
process.exitCode = failed.length ? 1 : 0
