export type SpinHoopsOptions = {
  canvas: any
  width: number
  height: number
  dpr: number
  top: number
  createCanvas: () => any
  createImage: () => any
  art: (file: string) => string
  raf: (cb: () => void) => () => void
  storage: { getItem: (k: string) => string | null; setItem: (k: string, v: string) => void }
}
export type SpinHoops = {
  down: (x: number, y: number, time?: number) => void
  move: (x: number, y: number, time?: number) => void
  up: (x: number, y: number, time?: number) => void
  cancel: () => void
  pause: () => void
  resume: () => void
  destroy: () => void
}
export function createSpinHoops(o: SpinHoopsOptions): SpinHoops
