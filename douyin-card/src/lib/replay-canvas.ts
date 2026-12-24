type Paint = { kind: 'linear'; args: number[]; stops: Array<[number, string]> }
type Op = { name: string; args?: any[]; value?: any }

const CALLS = [
  'save',
  'restore',
  'scale',
  'translate',
  'rotate',
  'beginPath',
  'closePath',
  'moveTo',
  'lineTo',
  'quadraticCurveTo',
  'bezierCurveTo',
  'arc',
  'arcTo',
  'ellipse',
  'rect',
  'clip',
  'fill',
  'stroke',
  'fillRect',
  'fillText',
  'strokeText',
  'drawImage'
]
const PROPS = [
  'globalAlpha',
  'fillStyle',
  'strokeStyle',
  'lineWidth',
  'lineCap',
  'lineJoin',
  'shadowColor',
  'shadowBlur',
  'shadowOffsetX',
  'shadowOffsetY',
  'font',
  'textAlign',
  'textBaseline'
]

const toPaint = (target: any, value: any) => {
  if (value?.kind !== 'linear') return value
  const paint = value as Paint
  const gradient = target.createLinearGradient(...paint.args)
  paint.stops.forEach(([at, color]) => gradient.addColorStop(at, color))
  return gradient
}

export function createReplayCanvas() {
  const ops: Op[] = []
  const recorder: any = {
    createLinearGradient: (...args: number[]) => {
      const paint: Paint = { kind: 'linear', args, stops: [] }
      return Object.assign(paint, { addColorStop: (at: number, color: string) => paint.stops.push([at, color]) })
    }
  }
  CALLS.forEach((name) => {
    recorder[name] = (...args: any[]) => ops.push({ name, args })
  })
  PROPS.forEach((name) => {
    Object.defineProperty(recorder, name, { set: (value) => ops.push({ name, value }) })
  })
  const canvas = {
    width: 2,
    height: 2,
    getContext: () => recorder,
    replay(target: any, x: number, y: number, w: number, h: number) {
      target.save()
      target.translate(x, y)
      target.scale(w / canvas.width, h / canvas.height)
      target.lineCap = 'butt'
      target.lineJoin = 'miter'
      target.shadowColor = 'rgba(0,0,0,0)'
      target.shadowBlur = 0
      ops.forEach((op) => {
        if (op.args) target[op.name](...op.args)
        else target[op.name] = toPaint(target, op.value)
      })
      target.restore()
    }
  }
  return canvas
}
