import { useEffect, useRef, useState } from 'react'
import { hush, sfx, speakSequence, useSpokenAt, useSpokenText } from './audio.js'
import { useTimeout } from './useTimeout.js'

const HINT = 'hint'
const MIN_LOCK_MS = 1000 // also with the sound off
const MAX_LOCK_MS = 12000 // if the voice never reports the end

// BEH-21: a wrong tap teaches. The choices wait while the game's hint is said
// (each part can light something up, `litAt`); from the second miss on, `show`
// points at the right answer, so a round is learned and not guessed through.
export function useHelp(locale) {
  const [misses, setMisses] = useState(0)
  const [locked, setLocked] = useState(false)
  const [shaking, setShaking] = useState(null)
  const [last, setLast] = useState(null) // the last wrong choice
  const later = useTimeout()
  const alive = useRef(true)
  const hint = useRef(0) // the number of the hint being given; a stopped one no longer counts
  const text = useSpokenText()
  const at = useSpokenAt()
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  // what: the wrong choice, to shake; parts: the hint, as for speakSequence
  function miss(what, parts) {
    sfx.tryAgain()
    setMisses((m) => m + 1)
    setShaking(what)
    setLast(what)
    later(() => setShaking(null), 400)
    setLocked(true)
    const from = Date.now()
    const mine = ++hint.current
    const unlock = () => {
      if (mine !== hint.current || !alive.current) return
      setLocked(false)
    }
    later(() => {
      if (mine !== hint.current) return
      speakSequence(parts, locale, { id: HINT, onEnd: () => alive.current && later(unlock, Math.max(0, from + MIN_LOCK_MS - Date.now())) })
    }, 450)
    later(unlock, MAX_LOCK_MS)
  }

  // the child is already putting it right: no need to wait for the hint's end
  function stop() {
    if (!locked) return
    hint.current++
    hush()
    setLocked(false)
  }

  return { misses, locked, shaking, last, miss, stop, show: misses >= 2 && !locked, litAt: text === HINT ? at : -1 }
}
