import { useEffect, useState } from 'react'
import { speak, sfx } from '../lib/audio.js'
import { ODD_CATS, drawFresh, freshLayout, sample, shuffle } from '../lib/content.js'
import { Icon } from '../components/Icons.jsx'

// a category with at least 3 items can be the main one (GAM-06)
const MAIN_CATS = ['animals', 'sky', 'plants', 'ride']

function makeRound() {
  return freshLayout('odd', buildRound, (r) => r.main + ':' + r.odd)
}

function buildRound() {
  const main = drawFresh('odd-main', MAIN_CATS)
  const items = sample(ODD_CATS[main], 3)
  // GAM-00: the intruder comes from a bag too, never the one from the round before
  const outsiders = Object.keys(ODD_CATS)
    .filter((c) => c !== main)
    .flatMap((c) => ODD_CATS[c])
  const odd = drawFresh('odd-intruder', outsiders)
  return { main, odd, options: shuffle([...items, odd]) }
}

// Odd one out: three friends and one visitor that doesn't belong.
export default function OddOneOut({ locale, t, onDone }) {
  const [round] = useState(() => makeRound())
  const [wrong, setWrong] = useState(0)
  const [done, setDone] = useState(false)
  const [shakeIdx, setShakeIdx] = useState(null)

  useEffect(() => {
    const id = setTimeout(() => speak(t.oddPrompt, locale), 350)
    return () => clearTimeout(id)
  }, [round, locale, t])

  function tap(name, idx) {
    if (done) return
    if (name === round.odd) {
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
        <button className="round-btn" onClick={() => speak(t.oddPrompt, locale)} aria-label={t.a11y.listen}>
          <Icon name="speaker" size={26} />
        </button>
      </div>
      <div className="odd-grid">
        {round.options.map((name, i) => (
          <button
            key={`${name}-${i}`}
            className={`odd-card ${shakeIdx === i ? 'shake' : ''} ${done && name === round.odd ? 'win' : ''}`}
            onClick={() => tap(name, i)}
            disabled={done}
          >
            <Icon name={name} size={64} />
          </button>
        ))}
      </div>
    </div>
  )
}
