import { useRef, useState } from 'react'
import { useCardTaro, useDidHide, useDidShow, useReady, useUnload } from '@tarojs/taro'

// 照平台 canvas-3d.md §2.4 的写法：画布尺寸为零时等它进入视口再查，隐藏或卸载时停掉。
export type CanvasInfo = {
  node: { width: number; height: number; getContext(type: '2d'): CanvasRenderingContext2D | null; createImage(): any }
  width: number
  height: number
}

export function useOpenCardCanvas(selector: string, mount: (taro: openCardTaro, info: CanvasInfo) => () => void) {
  const api = useRef<openCardTaro | undefined>(undefined)
  const ready = useRef(false)
  const active = useRef(false)
  const cleanup = useRef<(() => void) | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const mountRef = useRef(mount)
  mountRef.current = mount

  function release() {
    const stop = cleanup.current
    cleanup.current = undefined
    stop?.()
  }

  function start() {
    const taro = api.current
    if (!taro || !ready.current || !active.current || cleanup.current) return
    setFailed(false)
    let timer: ReturnType<typeof setTimeout> | undefined
    let observer: ReturnType<openCardTaro['createIntersectionObserver']> | undefined
    let waiting = false
    let observerAttempted = false

    function cancel() {
      clearTimeout(timer)
      observer?.disconnect?.()
    }
    cleanup.current = cancel

    const query = (misses = 0) => {
      if (cleanup.current !== cancel) return
      waiting = false
      clearTimeout(timer)
      const id = setTimeout(() => {
        if (cleanup.current !== cancel || timer !== id) return
        if (misses < 5) {
          query(misses + 1)
          return
        }
        release()
        setFailed(true)
      }, 200)
      timer = id
      const q = taro.createSelectorQuery()
      q.select(selector).fields({ node: true, rect: true, size: true })
      q.exec((results: any[]) => {
        if (cleanup.current !== cancel || timer !== id) return
        const info = results?.[0] as CanvasInfo | undefined
        if (!info?.node) return
        if (info.width === 0 || info.height === 0) {
          clearTimeout(id)
          waiting = true
          const next = setTimeout(() => {
            if (timer === next) query()
          }, 1000)
          timer = next
          if (observerAttempted) return
          observerAttempted = true
          try {
            observer = taro.createIntersectionObserver?.({ thresholds: [0, 0.01] })
            observer?.relativeToViewport()
            observer?.observe(selector, ({ intersectionRatio = 0 }) => {
              if (waiting && intersectionRatio > 0) query()
            })
          } catch {
            // 旧宿主没有这个接口，继续靠定时复查
          }
          return
        }
        if (!(info.width > 0 && info.height > 0)) return
        release()
        try {
          cleanup.current = mountRef.current(taro, info)
        } catch (error) {
          console.warn('[spin-hoops] canvas init failed', error)
          setFailed(true)
        }
      })
    }
    query()
  }

  const hide = () => {
    active.current = false
    release()
  }
  useCardTaro((taro) => {
    api.current = taro
    start()
    return () => {
      api.current = undefined
      release()
    }
  })
  useReady(() => {
    ready.current = true
    start()
  })
  useDidShow(() => {
    active.current = true
    start()
  })
  useDidHide(hide)
  useUnload(hide)
  return { failed, retry: start }
}
