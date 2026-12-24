import { useCallback, useRef, useState } from 'react'
import { Canvas, Text, View } from '@tarojs/components'
import { useCardTaro, useDidShow, useReady } from '@tarojs/taro'
import { navigateToMiniProgram } from '@open-dy/vibecoding-sdk-opencard/interest-card/runtime/opencard'
import { ART } from '@/data/assets'
import { createCardGame, TOTAL, type CardGame, type CardState, type Pic } from '@/lib/card-game'
import { useOpenCardCanvas } from '@/lib/use-open-card-canvas'
import './index.css'

const FRAME_MS = 16
const TAP_LOG = false // 查「点了没反应」时改成 true：每次点击在控制台记一行，看平台送没送到、游戏怎么处理的
const TITLES = ['手滑了，再来', '热热身', '有点手感', '越投越准', '差一球全中', '五球全中！']
const miniAppPreloadAppList = [APP_ID].filter((id) => id.length > 0)

export default function IndexPage() {
  const taroRef = useRef<openCardTaro>()
  const readyRef = useRef(false)
  const shownRef = useRef(false)
  const preloadedRef = useRef(false)
  const picsRef = useRef<Record<string, Pic | undefined>>({})
  const gameRef = useRef<CardGame>()
  const notifyRef = useRef<(next: CardState) => void>(() => undefined)

  if (!gameRef.current) {
    gameRef.current = createCardGame((name) => picsRef.current[name] ?? null, (next) => notifyRef.current(next))
  }
  const game = gameRef.current
  const [state, setState] = useState<CardState>(game.state)
  notifyRef.current = setState

  const preload = useCallback(() => {
    if (preloadedRef.current || !readyRef.current || !shownRef.current) return
    const taro = taroRef.current
    if (!taro) return
    preloadedRef.current = true
    if (miniAppPreloadAppList.length === 0 || typeof taro.preloadMiniApp !== 'function') return
    try {
      void Promise.resolve(taro.preloadMiniApp({ appList: miniAppPreloadAppList })).catch(() => undefined)
    } catch (error) {
      console.warn('[spin-hoops] preload failed', error)
    }
  }, [])
  useCardTaro((taro) => {
    taroRef.current = taro
    preload()
  })
  useReady(() => {
    readyRef.current = true
    preload()
  })
  useDidShow(() => {
    shownRef.current = true
    preload()
  })

  const { failed, retry } = useOpenCardCanvas('#hoop-canvas', (taro, info) => {
    const ctx = info.node.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D context unavailable')
    let dpr = 2
    try {
      dpr = Math.min(3, Math.max(1, Number(taro.getSystemInfoSync().pixelRatio) || 2))
    } catch {
      dpr = 2
    }
    info.node.width = Math.round(info.width * dpr)
    info.node.height = Math.round(info.height * dpr)
    game.resize(ctx, info.width, info.height, dpr)
    let alive = true
    // 图片跟着这块画布走，换了画布要重新取
    picsRef.current = {}
    Object.keys(ART).forEach((name) => {
      const im = info.node.createImage()
      im.onload = () => {
        if (alive) picsRef.current[name] = im
      }
      im.onerror = () => console.warn('[spin-hoops] image failed', name)
      im.src = ART[name]
    })
    let last = Date.now()
    let timer: ReturnType<typeof setTimeout> | undefined
    const loop = () => {
      if (!alive) return
      const now = Date.now()
      game.step(Math.min(0.05, (now - last) / 1000))
      last = now
      game.draw()
      timer = setTimeout(loop, FRAME_MS)
    }
    game.draw()
    timer = setTimeout(loop, FRAME_MS)
    return () => {
      alive = false
      clearTimeout(timer)
      picsRef.current = {}
    }
  })

  const openFull = () => {
    const taro = taroRef.current
    if (!taro) return
    navigateToMiniProgram(taro, { path: 'pages/index/index' })
      .then((res: unknown) => console.info('[spin-hoops] open landing', res))
      .catch((error: unknown) => console.error('[spin-hoops] open landing failed', error))
  }

  const tap = () => {
    const how = game.tap()
    if (TAP_LOG) console.info('[spin-hoops] tap', Date.now(), how)
  }

  const made = state.shots.filter((s) => s === 'hit').length
  const over = state.phase === 'over'

  return (
    <View className="widget-root sh-root">
      <View className="widget-body sh-stage" onClick={tap} __lynx_timing_flag="__lynx_timing_actual_fmp">
        <Canvas id="hoop-canvas" type="2d" className="sh-canvas" />
      </View>

      <View className="sh-dots">
        {Array.from({ length: TOTAL }, (_, i) => (
          <View key={i} className={`sh-dot ${state.shots[i] ? `is-${state.shots[i]}` : i === state.round && !over ? 'is-now' : ''}`} />
        ))}
      </View>

      {state.tip && !failed ? (
        <View className="sh-tip">
          <Text className="sh-tip-text">{state.tip}</Text>
        </View>
      ) : null}
      {state.cheer ? (
        <View key={state.shots.length} className="sh-cheer">
          <Text className={state.cheer === '差一点' ? 'sh-cheer-text is-miss' : 'sh-cheer-text'}>{state.cheer}</Text>
        </View>
      ) : null}

      {/* 提示和喝彩会随时出现、消失，点击统一由最上面这一层接，不会点到一半目标没了 */}
      <View className="sh-tap" onClick={tap} />

      {over ? (
        <View className="sh-over">
          <View className="sh-panel">
            <Text className="sh-title">{TITLES[made]}</Text>
            <Text className="sh-score">{`${TOTAL} 投 ${made} 中`}</Text>
            <View className="sh-btn sh-btn-again" onClick={() => game.restart()}>
              <Text className="sh-btn-text">再来一轮</Text>
            </View>
          </View>
        </View>
      ) : null}
      {failed ? (
        <View className="sh-over">
          <View className="sh-panel">
            <Text className="sh-score">画面没加载出来</Text>
            <View className="sh-btn sh-btn-again" onClick={retry}>
              <Text className="sh-btn-text">点击重试</Text>
            </View>
          </View>
        </View>
      ) : null}

      <View className="sh-btn sh-btn-full" onClick={openFull}>
        <Text className="sh-btn-text">闯 32 关</Text>
      </View>
    </View>
  )
}
