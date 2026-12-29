import { useState } from 'react'
import { sfx, speak } from './audio.js'
import { useTimeout } from './useTimeout.js'

// BEH-18: tapping something gray shakes it and the voice says what to do first
export function useGrayTap(t, locale) {
  const [shaking, setShaking] = useState(null)
  const later = useTimeout()
  const tapGray = (key) => {
    sfx.tryAgain()
    speak(t.learnFirstSay, locale)
    setShaking(key)
    later(() => setShaking(null), 400)
  }
  return { shaking, tapGray }
}
