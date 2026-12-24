import { Canvas, Text, View } from '@tarojs/components'
import Taro, { useDidHide, useDidShow, useReady, useUnload } from '@tarojs/taro'
import { useRef, useState } from 'react'
import { ART } from '@/data/assets'
import { measureCustomNavLayout } from '@/lib/custom-nav-layout'
import { createSpinHoops, type SpinHoops } from '@/lib/spin-hoops'
import './index.css'

// 落地页：完整的 32 关。游戏本体是 lib/spin-hoops.js（由仓库里的 game/game.js 生成），这里只接画布、触摸、图片和存档。
const CANVAS_ID = 'spin-hoops'
const RETRY = 10

const storage = {
  getItem(key: string): string | null {
    try {
      const v = Taro.getStorageSync(key)
      return typeof v === 'string' && v ? v : null
    } catch (error) {
      console.warn('[spin-hoops] read storage failed', error)
      return null
    }
  },
  setItem(key: string, value: string) {
    try {
      Taro.setStorageSync(key, value)
    } catch (error) {
      console.warn('[spin-hoops] save storage failed', error)
    }
  }
}

// 画布上的触摸事件给的是 x/y（相对画布），画布又铺满整页，两种坐标在这里是一回事。
function readPoint(e: any): { x: number; y: number } | null {
  const t = e?.touches?.[0] ?? e?.changedTouches?.[0]
  const x = t?.x ?? t?.clientX ?? t?.pageX
  const y = t?.y ?? t?.clientY ?? t?.pageY
  return typeof x === 'number' && typeof y === 'number' ? { x, y } : null
}

export default function Index() {
  const gameRef = useRef<SpinHoops | null>(null)
  const nodeRef = useRef<any>(null)
  const readyRef = useRef(false)
  const visibleRef = useRef(true)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const epochRef = useRef(0)
  const lastRef = useRef({ x: 0, y: 0 })
  const [status, setStatus] = useState<'loading' | 'ok' | 'failed'>('loading')

  const stopRetry = () => {
    if (timerRef.current !== null) clearTimeout(timerRef.current)
    timerRef.current = null
  }

  const boot = (canvas: any, width: number, height: number) => {
    gameRef.current?.destroy()
    let dpr = 2
    try {
      dpr = Taro.getSystemInfoSync().pixelRatio || 2
    } catch {
      dpr = 2
    }
    const native = typeof canvas.requestAnimationFrame === 'function' && typeof canvas.cancelAnimationFrame === 'function'
    nodeRef.current = canvas
    gameRef.current = createSpinHoops({
      canvas,
      width,
      height,
      dpr,
      top: measureCustomNavLayout().paddingTop,
      createCanvas: () => (Taro as any).createOffscreenCanvas({ type: '2d', width: 2, height: 2 }),
      createImage: () => canvas.createImage(),
      art: (file) => ART[file.replace(/\.\w+$/, '')] ?? '',
      raf: (cb) => {
        if (native) {
          const id = canvas.requestAnimationFrame(cb)
          return () => canvas.cancelAnimationFrame(id)
        }
        const id = setTimeout(cb, 16)
        return () => clearTimeout(id)
      },
      storage
    })
    if (!visibleRef.current) gameRef.current.pause()
    setStatus('ok')
  }

  const init = (attempt = 0) => {
    stopRetry()
    const epoch = ++epochRef.current
    const again = () => {
      if (epoch !== epochRef.current) return
      if (attempt >= RETRY) {
        setStatus('failed')
        return
      }
      timerRef.current = setTimeout(() => init(attempt + 1), 150)
    }
    const query = Taro.createSelectorQuery()
    query.select(`#${CANVAS_ID}`).fields({ node: true, size: true })
    query.exec((res: any[]) => {
      if (epoch !== epochRef.current || !visibleRef.current) return
      const info = res?.[0]
      if (!info?.node || !info.width || !info.height) {
        again()
        return
      }
      // 回到页面时画布还是原来那块，就接着玩；换了新的才重开（进度在存档里）
      if (gameRef.current && nodeRef.current === info.node) {
        gameRef.current.resume()
        return
      }
      try {
        boot(info.node, info.width, info.height)
      } catch (error) {
        console.error('[spin-hoops] init failed', error)
        setStatus('failed')
      }
    })
  }

  useReady(() => {
    readyRef.current = true
    init()
  })
  useDidShow(() => {
    visibleRef.current = true
    if (readyRef.current) init()
  })
  useDidHide(() => {
    visibleRef.current = false
    epochRef.current++
    stopRetry()
    gameRef.current?.pause()
  })
  useUnload(() => {
    epochRef.current++
    stopRetry()
    gameRef.current?.destroy()
    gameRef.current = null
  })

  const touch = (kind: 'down' | 'move' | 'up') => (e: any) => {
    const p = readPoint(e) ?? lastRef.current
    lastRef.current = p
    gameRef.current?.[kind](p.x, p.y)
  }

  return (
    <View className="shl-root">
      <Canvas
        id={CANVAS_ID}
        type="2d"
        className="shl-canvas"
        disableScroll
        onTouchStart={touch('down')}
        onTouchMove={touch('move')}
        onTouchEnd={touch('up')}
        onTouchCancel={() => gameRef.current?.cancel()}
      />
      {status === 'ok' ? null : (
        <View className="shl-mask">
          <Text className="shl-text">{status === 'loading' ? '球场准备中' : '画面没加载出来'}</Text>
          {status === 'failed' ? (
            <View
              className="shl-btn"
              onClick={() => {
                setStatus('loading')
                init()
              }}
            >
              <Text className="shl-btn-text">点击重试</Text>
            </View>
          ) : null}
        </View>
      )}
    </View>
  )
}
