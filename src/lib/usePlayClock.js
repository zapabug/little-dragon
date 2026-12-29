import { useEffect } from 'react'
import { addPlayTime } from './store.js'
import { noteLearningTime } from './learnFirst.js'

// BEH-17: time counts while the page is visible and the child touched the
// screen in the last IDLE_MS; saved every SAVE_MS and when the game closes.
// `touches: false` (a napplet, NAP-06): its touches can't be seen, so all the visible time counts.
const IDLE_MS = 60 * 1000
const SAVE_MS = 10 * 1000

export function usePlayClock(id, { touches = true, paused = false } = {}) {
  useEffect(() => {
    if (paused) return
    let counted = Date.now() // time up to here is already saved
    let touched = counted // opening the game was a touch
    let hidden = document.hidden

    const count = () => {
      const now = Date.now()
      const until = touches ? Math.min(now, touched + IDLE_MS) : now
      const ms = until - counted
      counted = now
      if (hidden || ms <= 0) return
      addPlayTime(id, ms, until)
      noteLearningTime(id, ms)
    }
    const onTouch = () => {
      if (Date.now() - touched > IDLE_MS) count() // leave the idle stretch out
      touched = Date.now()
    }
    const onVisibility = () => {
      count()
      hidden = document.hidden
    }

    const timer = setInterval(count, SAVE_MS)
    window.addEventListener('pointerdown', onTouch, true)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      clearInterval(timer)
      window.removeEventListener('pointerdown', onTouch, true)
      document.removeEventListener('visibilitychange', onVisibility)
      count()
    }
  }, [id, touches, paused])
}
