// 兴趣卡上的小玩法：箭头来回摆，点一下按当时的方向投出去，一轮五球。
// 透视、抛物线和弧线球的算法与 game/game.js 相同，只留下卡面要用的部分。
// 只用 drawImage 和基本路径，不用离屏画布和阴影，兴趣卡的 Canvas 都支持。

export type Shot = 'hit' | 'miss'
export type Phase = 'aim' | 'fly' | 'over'
export type CardState = { phase: Phase; round: number; shots: Shot[]; tip: string; cheer: string }
// 一次点击被怎么处理：投出、先记下马上投、跳到下一球、球还在飞、连点忽略、一轮已结束
export type Tap = 'throw' | 'queued' | 'skip' | 'flying' | 'double' | 'over'
export type Pic = { width: number; height: number }
export type CardGame = {
  tap: () => Tap
  restart: () => void
  step: (dt: number) => void
  draw: () => void
  resize: (ctx: CanvasRenderingContext2D, w: number, h: number, dpr: number) => void
  readonly state: CardState
  readonly view: { angle: number; best: number }
}

type Vec = [number, number, number]
// big：篮筐放大几倍，第一球放宽，让第一次玩的人先进一个
type Round = { x: number; big: number; move: number; speed: number; spin: number; block: boolean; swing: number; tip: string }
type Bit = { x: number; y: number; vx: number; vy: number; t: number; life: number; pic: string; size: number; rot: number; vr: number }

export const TOTAL = 5
const TAU = Math.PI * 2
const INK = '#4A3470'
const CAMY = 1.6
const CAMZ = -3.2
const G = 14
const BR = 0.25
const RR = 0.68
const CURVE = 5.5
const ELEV = (60 * Math.PI) / 180
const START: Vec = [0, 0.35, 0]
const HZ = 5.4 // 篮筐离人多远
const HY = 2.7
const READY = 0.25 // 新球出来多久后才能投
const SPAN = 0.55 // 箭头摆到多斜
const TD = (HZ * G) / (2 * Math.cos(ELEV) ** 2 * (HZ * Math.tan(ELEV) - (HY - START[1])))
const V0 = Math.sqrt(TD * HZ)
const BLOCK_Z = HZ * 0.5
const BLOCK_Y = START[1] + Math.tan(ELEV) * BLOCK_Z - (G * BLOCK_Z * BLOCK_Z) / (2 * V0 * V0 * Math.cos(ELEV) ** 2)
const BLOCK_R = 0.3

const pickSign = () => (Math.random() < 0.5 ? -1 : 1)
const range = (a: number, b: number) => a + Math.random() * (b - a)

function makeRounds(): Round[] {
  const s = pickSign()
  return [
    { x: range(-0.4, 0.4), big: 1.25, move: 0, speed: 0, spin: 0, block: false, swing: 1.6, tip: '箭头对准篮筐，点一下投球' },
    { x: s * range(0.9, 1.3), big: 1, move: 0, speed: 0, spin: 0, block: false, swing: 2.1, tip: '篮筐挪到边上了' },
    { x: 0, big: 1, move: 1, speed: 1.1, spin: 0, block: false, swing: 2, tip: '篮筐会动，要提前一点' },
    { x: 0, big: 1, move: 0, speed: 0, spin: s, block: true, swing: 1.9, tip: '有东西挡路，投弧线球绕过去' },
    { x: 0, big: 1, move: 0.35, speed: 0.9, spin: -s, block: true, swing: 1.9, tip: '最后一球：绕过去，还要追上篮筐' },
  ]
}

export function createCardGame(pic: (name: string) => Pic | null, onChange: (s: CardState) => void): CardGame {
  let ctx: CanvasRenderingContext2D | null = null
  let W = 343
  let H = 300
  let DPR = 1
  let F = 260
  let CY = 150
  let rounds = makeRounds()
  let phase: Phase = 'aim'
  let round = 0
  let shots: Shot[] = []
  let cheer = ''
  let T = 0
  let aimT = 0
  let wait = 0
  let queued = false // 新球刚出来就点了：记下来，能投时立刻投
  let skipped = false // 这一球是点掉等待换来的，紧跟着的第二下不当成投球
  let poke = 0 // 点到了但不投球时，球或提示动一下
  let early = false
  let hopT = 0
  let hoopX = rounds[0].x
  let hoopR = RR * rounds[0].big
  let hitT = 0
  let ball: { p: Vec; v: Vec; rot: number; scored: boolean; touched: boolean; done: boolean; t: number; trail: Array<[number, number, number]> } | null = null
  let bits: Bit[] = []

  const cur = () => rounds[Math.min(round, TOTAL - 1)]
  const state = (): CardState => ({ phase, round, shots: shots.slice(), tip: phase === 'aim' ? cur().tip : early ? '等这球落下来再投' : '', cheer })
  const emit = () => onChange(state())
  const P = (x: number, y: number, z: number) => {
    const k = F / (z - CAMZ)
    return { x: W / 2 + x * k, y: CY - (y - CAMY) * k, k }
  }
  const angle = () => {
    const r = cur()
    // 弧线球要往反方向甩，箭头的摆动中心跟着偏过去
    return -r.spin * 0.42 + (r.spin ? 0.42 : SPAN) * Math.sin(aimT * r.swing - Math.PI / 2)
  }

  function advance(p: Vec, v: Vec, spin: number, dt: number) {
    v[1] -= G * dt
    v[0] += CURVE * spin * dt // 只往侧面拐，不改前进速度，这样弧线球也总能飞到篮筐那么远
    p[0] += v[0] * dt
    p[1] += v[1] * dt
    p[2] += v[2] * dt
  }
  const launch = (phi: number): Vec => {
    const vh = V0 * Math.cos(ELEV)
    return [vh * Math.tan(phi), V0 * Math.sin(ELEV), vh]
  }

  function burst(x: number, y: number, n: number) {
    const names = ['fx_conf0', 'fx_conf1', 'fx_conf2', 'fx_star0', 'fx_heart0', 'fx_dot3']
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU
      const s = range(40, 190)
      bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, t: 0, life: range(0.7, 1.3), pic: names[i % names.length], size: range(7, 13), rot: Math.random() * TAU, vr: range(-6, 6) })
    }
  }

  function settle(res: Shot) {
    if (!ball || ball.done) return
    ball.done = true
    early = false
    shots = shots.concat(res)
    cheer = res === 'hit' ? (cur().spin ? '弧线球！' : ball.touched ? '好球！' : '空心！') : '差一点'
    wait = res === 'hit' ? 0.95 : 0.65
    if (res === 'hit') {
      hopT = 1.3
      hitT = 1
      const q = P(hoopX, HY, HZ)
      burst(q.x, q.y, 26)
    }
    emit()
  }

  function stepBall(dt: number) {
    const b = ball
    if (!b) return
    const p = b.p
    const v = b.v
    const h0 = p[1] - HY
    b.t += dt
    if (b.scored) {
      v[1] -= G * dt
      p[0] += (hoopX - p[0]) * Math.min(1, dt * 9)
      p[1] += v[1] * dt
      p[2] += (HZ - p[2]) * Math.min(1, dt * 9)
    } else {
      advance(p, v, b.touched ? 0 : cur().spin, dt)
      const h = p[1] - HY
      let dx = p[0] - hoopX
      let dz = p[2] - HZ
      const rad = Math.hypot(dx, dz)
      if (!b.touched && v[1] < 0 && h > 0 && h < 1.8 && rad < (cur().spin ? 1.5 : 1.15)) {
        const pull = cur().spin ? 26 : 9 // 弧线球侧着飞进来，多拉一把
        v[0] -= (dx * pull + (cur().spin ? v[0] * 7 : 0)) * dt
        v[2] -= dz * 9 * dt
      }
      if (h0 > 0 && h <= 0 && v[1] < 0) {
        if (rad < hoopR - 0.08) {
          b.scored = true
          v[0] = 0
          v[2] = 0
          v[1] = Math.max(v[1], -3)
          settle('hit')
        } else if (rad < hoopR + BR) {
          b.touched = true
          dx /= rad || 1
          dz /= rad || 1
          v[1] = 2.6
          v[0] = dx * 2.2
          v[2] = dz * 1.2
          p[1] = HY + 0.02
        }
      }
      // 篮板：一块竖着的薄板，只处理从前面撞上的球
      if (v[2] > 0 && p[2] > HZ + RR - 0.05 && p[2] < HZ + RR + 0.35 && Math.abs(p[0] - hoopX) < 1 && h > -0.1 && h < 1.4) {
        v[2] = -v[2] * 0.4
        b.touched = true
      }
      if (cur().block) {
        const bx = p[0] - blockX()
        const by = p[1] - BLOCK_Y
        const bz = p[2] - BLOCK_Z
        const d = Math.hypot(bx, by, bz)
        if (d < BLOCK_R + BR * 0.8 && d > 0.001) {
          const vn = (v[0] * bx + v[1] * by + v[2] * bz) / d
          if (vn < 0) {
            v[0] -= (1.6 * vn * bx) / d
            v[1] -= (1.6 * vn * by) / d
            v[2] -= (1.6 * vn * bz) / d
          }
          b.touched = true
        }
      }
    }
    // 已经掉到篮筐下面，不可能再进，不用等它落地
    if (!b.scored && v[1] < 0 && p[1] < HY - 0.6) settle('miss')
    if (p[1] < BR && v[1] < 0) {
      p[1] = BR
      v[1] = -v[1] * 0.5
      v[0] *= 0.7
      v[2] *= 0.6
    }
    if (b.t > 4 && !b.scored) settle('miss')
  }
  const blockX = () => 0

  function shoot() {
    queued = skipped = false
    ball = { p: [START[0], START[1], START[2]], v: launch(angle()), rot: 0, scored: false, touched: false, done: false, t: 0, trail: [] }
    phase = 'fly'
    emit()
  }

  function step(dt: number) {
    T += dt
    if (hopT > 0) hopT -= dt
    hitT *= Math.pow(0.03, dt)
    if (poke > 0) poke -= dt
    if (phase === 'aim') {
      aimT += dt
      if (queued && aimT >= READY) shoot()
    }
    const r = cur()
    if (phase !== 'over') {
      const goal = r.x + r.move * Math.sin(T * r.speed * 1.6)
      hoopR += (RR * r.big - hoopR) * Math.min(1, dt * 7)
      hoopX = ball ? (ball.scored ? hoopX : goal) : hoopX + (goal - hoopX) * Math.min(1, dt * 7)
    }
    if (ball) {
      const n = Math.max(1, Math.ceil(dt * 120))
      for (let i = 0; i < n; i++) stepBall(dt / n)
      ball.rot += dt * (r.spin ? r.spin * 16 : 6)
      const q = P(ball.p[0], ball.p[1], ball.p[2])
      ball.trail.push([q.x, q.y, BR * q.k])
      if (ball.trail.length > 9) ball.trail.shift()
      if (ball.done) {
        wait -= dt
        if (wait <= 0) {
          ball = null
          cheer = ''
          round++
          aimT = 0
          queued = false
          phase = round >= TOTAL ? 'over' : 'aim'
          if (phase === 'over' && shots.filter((s) => s === 'hit').length >= 3) burst(W / 2, H * 0.3, 40)
          emit()
        }
      }
    }
    bits = bits.filter((b) => {
      b.t += dt
      b.vy += 260 * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.rot += b.vr * dt
      return b.t < b.life
    })
  }

  function put(name: string, x: number, y: number, w: number, rot = 0, h = 0) {
    const im = pic(name)
    if (!ctx || !im) return false
    const hh = h || (w * im.height) / im.width
    ctx.save()
    ctx.translate(x, y)
    if (rot) ctx.rotate(rot)
    ctx.drawImage(im as unknown as CanvasImageSource, -w / 2, -hh / 2, w, hh)
    ctx.restore()
    return true
  }
  function oval(x: number, y: number, rx: number, ry: number, a0 = 0, a1 = TAU) {
    if (!ctx) return
    ctx.beginPath()
    for (let i = 0; i <= 28; i++) {
      const a = a0 + ((a1 - a0) * i) / 28
      const px = x + Math.cos(a) * rx
      const py = y + Math.sin(a) * ry
      if (i) ctx.lineTo(px, py)
      else ctx.moveTo(px, py)
    }
  }
  function drawCourt() {
    if (!ctx) return
    const im = pic('bg0')
    ctx.fillStyle = '#A5DEF8'
    ctx.fillRect(0, 0, W, H)
    if (im) {
      // 图里地平线在 66% 高度，对齐到球场远端
      const gy = CY + 10
      const k = Math.max(W / im.width, gy / (0.66 * im.height), (H - gy) / (0.34 * im.height))
      ctx.drawImage(im as unknown as CanvasImageSource, W / 2 - (im.width * k) / 2, gy - 0.66 * im.height * k, im.width * k, im.height * k)
    }
    const a = P(-2.6, 0, HZ + 1.3)
    const b = P(2.6, 0, HZ + 1.3)
    const c = P(2.6, 0, -1.9)
    const d = P(-2.6, 0, -1.9)
    ctx.beginPath()
    ctx.moveTo(d.x, d.y)
    ctx.lineTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.lineTo(c.x, c.y)
    ctx.closePath()
    ctx.fillStyle = '#FFDB8A'
    ctx.fill()
    ctx.lineWidth = 2.6
    ctx.strokeStyle = INK
    ctx.lineJoin = 'round'
    ctx.stroke()
    ctx.strokeStyle = 'rgba(255,255,255,.85)'
    ctx.lineWidth = 3.4
    const r1 = P(0, 0, HZ - 1.2)
    oval(r1.x, r1.y, 1.2 * r1.k, 0.26 * r1.k)
    ctx.stroke()
  }
  function drawPals() {
    if (!ctx) return
    const z = HZ + 1
    const spots = [-0.86, -0.66, 0.66, 0.86]
    const k = P(0, 0, z).k
    for (let i = 0; i < 4; i++) {
      const g = P(0, 0, z)
      const x = W / 2 + spots[i] * Math.min(W / 2, 4.2 * k)
      const h = Math.max(34, k * 1.35)
      const up = hopT > 0
      const hop = up ? Math.abs(Math.sin(T * 11 + i)) * 10 : Math.sin(T * 2 + i) * 1
      const im = (up && pic(`pal${i}_cheer`)) || pic(`pal${i}`)
      if (im) ctx.drawImage(im as unknown as CanvasImageSource, x - (h * im.width) / im.height / 2, g.y - h - hop, (h * im.width) / im.height, h)
    }
  }
  function drawHoop(front: boolean) {
    if (!ctx) return
    const q = P(hoopX, HY, HZ)
    const k = q.k
    const rx = hoopR * k
    const ry = rx * 0.3
    if (!front) {
      const g = P(hoopX, 0, HZ + RR)
      const pw = Math.max(6, k * 0.2)
      ctx.fillStyle = 'rgba(59,42,106,.2)'
      oval(g.x, g.y, pw * 1.8, pw * 0.5)
      ctx.fill()
      ctx.fillStyle = '#fff'
      ctx.strokeStyle = INK
      ctx.lineWidth = 2.4
      ctx.beginPath()
      ctx.rect(q.x - pw / 2, q.y - k * 0.4, pw, g.y - q.y + k * 0.4)
      ctx.fill()
      ctx.stroke()
      const bw = 1.95 * k * (1 + hitT * 0.05)
      if (!put('board', q.x, q.y - 0.72 * k, bw)) {
        ctx.fillRect(q.x - bw / 2, q.y - 1.3 * k, bw, 1.2 * k)
        ctx.strokeRect(q.x - bw / 2, q.y - 1.3 * k, bw, 1.2 * k)
      }
    }
    const from = front ? 0 : Math.PI
    // 篮网：几根交叉线，进球时往下抖一下
    const drop = k * (0.72 + hitT * 0.25 * Math.abs(Math.sin(T * 14)))
    for (const pass of [0, 1]) {
      ctx.beginPath()
      for (let i = 0; i <= 5; i++) {
        const a = from + (Math.PI * i) / 5
        for (const d of [-0.5, 0.5]) {
          const e = a + d
          ctx.moveTo(q.x + Math.cos(a) * rx, q.y + Math.sin(a) * ry)
          ctx.lineTo(q.x + Math.cos(e) * rx * 0.58, q.y + drop + Math.sin(e) * ry * 0.5)
        }
      }
      ctx.lineWidth = pass ? Math.max(1.4, k * 0.04) : Math.max(2.8, k * 0.08)
      ctx.strokeStyle = pass ? '#fff' : 'rgba(74,52,112,.3)'
      ctx.stroke()
    }
    oval(q.x, q.y, rx, ry, from, from + Math.PI)
    ctx.lineCap = 'round'
    ctx.lineWidth = Math.max(5, k * 0.16)
    ctx.strokeStyle = INK
    ctx.stroke()
    ctx.lineWidth = Math.max(2.6, k * 0.09)
    ctx.strokeStyle = front ? '#FF5A6E' : '#E84A5F'
    ctx.stroke()
  }
  function disc(x: number, y: number, r: number, fill: string) {
    if (!ctx) return
    ctx.beginPath()
    ctx.arc(x, y, r, 0, TAU)
    ctx.fillStyle = fill
    ctx.fill()
    ctx.lineWidth = 2.4
    ctx.strokeStyle = INK
    ctx.stroke()
  }
  function drawBlock() {
    const q = P(blockX(), BLOCK_Y + Math.sin(T * 2.4) * 0.02, BLOCK_Z)
    const drawn = put('obs0', q.x, q.y, BLOCK_R * 2.05 * q.k, Math.sin(T * 1.6) * 0.07)
    if (!drawn) disc(q.x, q.y, BLOCK_R * q.k, '#B79AE8')
  }
  function drawAim() {
    if (!ctx) return
    const p: Vec = [START[0], START[1], START[2]]
    const v = launch(angle())
    const pts: Array<{ x: number; y: number }> = []
    // 只画出手后的前半段，后半段留给玩家估
    for (let t = 0; t < 0.62; t += 1 / 60) {
      advance(p, v, cur().spin, 1 / 60)
      if (t > 0.1) pts.push(P(p[0], p[1], p[2]))
    }
    for (const pass of [0, 1]) {
      ctx.fillStyle = pass ? '#FFD45C' : INK
      for (let i = 0; i < pts.length - 3; i += 4) {
        ctx.beginPath()
        ctx.arc(pts[i].x, pts[i].y, (pass ? 3.2 : 5) * (1 - (i / pts.length) * 0.35), 0, TAU)
        ctx.fill()
      }
      const e = pts[pts.length - 1]
      const s = pts[pts.length - 4]
      const a = Math.atan2(e.y - s.y, e.x - s.x)
      const r = pass ? 8 : 11.5
      ctx.beginPath()
      ctx.moveTo(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r)
      ctx.lineTo(e.x + Math.cos(a + 2.35) * r, e.y + Math.sin(a + 2.35) * r)
      ctx.lineTo(e.x + Math.cos(a - 2.35) * r, e.y + Math.sin(a - 2.35) * r)
      ctx.closePath()
      ctx.fill()
    }
  }
  function drawHeld() {
    if (!ctx) return
    const q = P(START[0], START[1], START[2])
    const r = BR * q.k * (1 + 0.18 * Math.sin(Math.max(0, poke) * 5 * Math.PI))
    ctx.fillStyle = 'rgba(59,42,106,.2)'
    oval(q.x, q.y + r + 3, r * 0.8, r * 0.2)
    ctx.fill()
    const spin = cur().spin
    const y = q.y + Math.sin(T * 3) * 1.5
    const drawn = put(spin ? 'ball_dizzy' : 'ball', q.x, y, r * 2.04, spin ? T * 9 * spin : Math.sin(T * 1.4) * 0.15)
    if (!drawn) disc(q.x, y, r, '#FF9838')
  }
  function drawBall() {
    const b = ball
    if (!ctx || !b) return
    b.trail.forEach(([x, y, r], i) => {
      if (!ctx) return
      ctx.globalAlpha = (i / b.trail.length) * 0.45
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.arc(x, y, r * (0.3 + (0.5 * i) / b.trail.length), 0, TAU)
      ctx.fill()
    })
    ctx.globalAlpha = 1
    const q = P(b.p[0], b.p[1], b.p[2])
    const drawn = put(b.scored ? 'ball_happy' : b.done ? 'ball_sad' : 'ball', q.x, q.y, BR * 2.04 * q.k, b.rot)
    if (!drawn) disc(q.x, q.y, BR * q.k, '#FF9838')
  }
  function draw() {
    const c = ctx
    if (!c) return
    c.setTransform(DPR, 0, 0, DPR, 0, 0)
    c.clearRect(0, 0, W, H)
    drawCourt()
    drawPals()
    const bz = ball ? ball.p[2] : 99
    const block = phase !== 'over' && cur().block
    if (ball && bz > HZ + RR) drawBall()
    drawHoop(false)
    if (ball && bz <= HZ + RR && bz > HZ - RR) drawBall()
    drawHoop(true)
    if (ball && bz <= HZ - RR && bz > BLOCK_Z) drawBall()
    if (block) drawBlock()
    if (ball && bz <= BLOCK_Z) drawBall()
    if (phase === 'aim') {
      drawAim()
      drawHeld()
    }
    for (const b of bits) {
      c.globalAlpha = Math.max(0, Math.min(1, (b.life - b.t) * 2.5))
      put(b.pic, b.x, b.y, b.size, b.rot)
    }
    c.globalAlpha = 1
  }

  return {
    tap() {
      if (phase === 'over') return 'over'
      if (phase === 'fly') {
        if (ball?.done) {
          // 结果已经出来了，点一下直接换下一球
          wait = 0
          skipped = true
          return 'skip'
        }
        if (!early) {
          early = true
          emit()
        }
        return 'flying'
      }
      if (aimT < READY) {
        poke = 0.2
        if (skipped) return 'double'
        queued = true
        return 'queued'
      }
      shoot()
      return 'throw'
    },
    restart() {
      if (phase !== 'over') return
      rounds = makeRounds()
      round = 0
      shots = []
      cheer = ''
      aimT = 0
      skipped = true // 点「再来一轮」手快多点一下，不当成投球
      queued = false
      bits = []
      phase = 'aim'
      emit()
    },
    step,
    draw,
    resize(c, w, h, dpr) {
      ctx = c
      W = w
      H = h
      DPR = dpr
      // 上沿放得下最高点，下沿放得下手里的球
      const top = Math.max((HY + 1.3 - CAMY) / (HZ - CAMZ), (START[1] + (V0 * Math.sin(ELEV)) ** 2 / (2 * G) + BR - CAMY) / (HZ * 0.5 - CAMZ))
      F = Math.min((h - 52) / (top + 0.47), w * 1.15)
      CY = 34 + top * F + Math.max(0, h - 52 - (top + 0.47) * F) * 0.45
    },
    get state() {
      return state()
    },
    get view() {
      // best：现在这一刻最合适的角度，给自动试玩用
      const at = (phi: number) => {
        const p: Vec = [START[0], START[1], START[2]]
        const v = launch(phi)
        let t = 0
        while (!(v[1] < 0 && p[1] < HY) && t < 3) {
          advance(p, v, cur().spin, 1 / 120)
          t += 1 / 120
        }
        const r = cur()
        return p[0] - (r.x + r.move * Math.sin((T + t) * r.speed * 1.6))
      }
      let a = -1
      let b = 1
      for (let i = 0; i < 24; i++) {
        const m = (a + b) / 2
        if (at(m) < 0) a = m
        else b = m
      }
      return { angle: angle(), best: (a + b) / 2 }
    },
  }
}
