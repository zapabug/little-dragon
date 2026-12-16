import { useEffect, useRef, useState } from 'react'
import { speak, sfx } from '../lib/audio.js'
import { dict } from '../lib/i18n.js'
import { drawFresh, sample, shuffle } from '../lib/content.js'
import { Icon } from '../components/Icons.jsx'

// GAM-01: the letter is said again once, REPEAT_MS later, if nothing was tapped
const REPEAT_MS = 4000

function levelPool(locale, level) {
  const letters = dict(locale).letters
  const size = level === 1 ? 6 : level === 2 ? 10 : level === 3 ? 15 : letters.length
  return letters.slice(0, size)
}

function makeRound(locale, level) {
  const pool = levelPool(locale, level)
  const target = drawFresh(`letters:${locale}`, pool)
  const others = sample(pool.filter((l) => l !== target), 2)
  return { target, options: shuffle([target, ...others]) }
}

// Audio prompt, tap the letter. The wordless UI: the voice asks, the child taps.
export default function LetterSounds({ locale, t, level, onDone }) {
  const [round] = useState(() => makeRound(locale, level))
  const [wrong, setWrong] = useState(0)
  const [done, setDone] = useState(false)
  const [shakeIdx, setShakeIdx] = useState(null)
  const tapped = useRef(false)

  useEffect(() => {
    const say = () => speak(round.target, locale)
    say()
    const id = setTimeout(() => {
      if (!tapped.current) say()
    }, REPEAT_MS)
    return () => clearTimeout(id)
  }, [round, locale])

  function tap(letter, idx) {
    if (done) return
    tapped.current = true
    if (letter === round.target) {
      setDone(true)
      onDone(wrong === 0, { taps: wrong + 1 })
    } else {
      sfx.tryAgain()
      setWrong((w) => w + 1)
      setShakeIdx(idx)
      setTimeout(() => setShakeIdx(null), 400)
    }
  }

  return (
    <div className="game">
      <div className="prompt-row">
        <button className="round-btn" onClick={() => speak(round.target, locale)} aria-label={t.a11y.listen}>
          <Icon name="speaker" size={26} />
        </button>
      </div>
      <div className="options-row">
        {round.options.map((letter, i) => (
          <button
            key={letter}
            className={`letter-card ${shakeIdx === i ? 'shake' : ''} ${done ? 'done' : ''}`}
            onClick={() => tap(letter, i)}
          >
            {letter}
          </button>
        ))}
      </div>
    </div>
  )
}
