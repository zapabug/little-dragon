import { useCallback, useEffect, useRef, useState } from 'react'
import { speakSequence } from '../lib/audio.js'
import { dict } from '../lib/i18n.js'
import { drawFresh, sample, shuffle } from '../lib/content.js'
import { useHelp } from '../lib/useHelp.js'
import { Icon } from '../components/Icons.jsx'

// GAM-01: the letter is said again once, REPEAT_MS after it ended, if nothing was tapped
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
  const help = useHelp(locale)
  const [done, setDone] = useState(false)
  const tapped = useRef(false)

  // the sound, then a word that starts with it
  const say = useCallback(
    (onEnd) => speakSequence([{ text: round.target, clip: `sound:${round.target}` }, t.letterWords[round.target]], locale, { onEnd }),
    [round, locale, t],
  )

  useEffect(() => {
    let id
    let alive = true
    say(() => {
      if (!alive) return
      id = setTimeout(() => {
        if (!tapped.current) say()
      }, REPEAT_MS)
    })
    return () => {
      alive = false
      clearTimeout(id)
    }
  }, [say])

  function tap(letter) {
    if (done || help.locked) return
    tapped.current = true
    if (letter === round.target) {
      setDone(true)
      onDone(help.misses === 0, { taps: help.misses + 1 })
    } else {
      // the hint: what the tapped letter is, then the one to find
      const name = (l) => ({ text: l, clip: `sound:${l}` })
      help.miss(letter, [name(letter), t.letterWords[letter], t.hintFind, name(round.target), t.letterWords[round.target]])
    }
  }

  return (
    <div className="game">
      <div className="prompt-row">
        <button className="round-btn" onClick={() => say()} aria-label={t.a11y.listen}>
          <Icon name="speaker" size={26} />
        </button>
      </div>
      <div className="options-row">
        {round.options.map((letter) => (
          <button
            key={letter}
            className={`letter-card ${help.shaking === letter ? 'shake' : ''} ${done && letter === round.target ? 'done' : ''} ${help.show && letter === round.target ? 'show' : ''} ${help.litAt >= 0 && letter === (help.litAt < 2 ? help.last : round.target) ? 'speaking' : ''}`}
            onClick={() => tap(letter)}
          >
            {letter}
          </button>
        ))}
      </div>
    </div>
  )
}
