import { useEffect, useState } from 'react'
import { speak, sfx } from '../lib/audio.js'
import { COUNTABLES, pick, randInt } from '../lib/content.js'
import { useTimeout } from '../lib/useTimeout.js'
import Dragon from '../components/Dragon.jsx'
import { Icon } from '../components/Icons.jsx'

const LEVEL_RANGE = { 1: [1, 3], 2: [1, 5], 3: [2, 7], 4: [4, 10] }

function makeRound(level, override) {
  const [lo, hi] = LEVEL_RANGE[level] || LEVEL_RANGE[2]
  let n = randInt(lo, hi)
  // the dragon companion (if on) may pick N — validated against this range
  if (override && Number.isInteger(override.n) && override.n >= lo && override.n <= hi) {
    n = override.n
  }
  // higher levels put extra treats in the tray — the child must stop at N
  const extra = level >= 3 ? randInt(0, 1) : 0
  return { n, tray: n + extra, item: pick(COUNTABLES) }
}

// Cardinality game: the dragon asks for N treats; each tap feeds one and
// speaks the next number word. Stopping exactly at N is the skill.
export default function CountFeed({ locale, t, level, override, onDone }) {
  const [round] = useState(() => makeRound(level, override))
  const [fed, setFed] = useState(0)
  const [over, setOver] = useState(0)
  const [done, setDone] = useState(false)
  const [shake, setShake] = useState(false)
  const later = useTimeout()

  useEffect(() => {
    const id = setTimeout(() => speak(t.countSentence(round.n, t.itemWords[round.item]), locale), 400)
    return () => clearTimeout(id)
  }, [round, locale, t])

  function feed() {
    if (done) return
    if (fed < round.n) {
      const next = fed + 1
      setFed(next)
      speak(t.countWord(next, t.itemWords[round.item]), locale)
      if (next === round.n) {
        setDone(true)
        later(() => onDone(over === 0, { taps: next + over }), 1000)
      }
    } else {
      sfx.tryAgain()
      setOver((o) => o + 1)
      setShake(true)
      setTimeout(() => setShake(false), 400)
    }
  }

  return (
    <div className="game">
      <div className="count-head">
        <span className={shake ? 'shake' : ''}>
          <Dragon size={130} mood={done ? 'happy' : 'happy'} />
        </span>
        <span className="fed-dots">
          {[...Array(round.n)].map((_, i) => (
            <i key={i} className={i < fed ? 'on' : ''} />
          ))}
        </span>
      </div>
      <div className="tray-grid">
        {[...Array(round.tray)].map((_, i) => (
          <button
            key={i}
            className={`tray-item ${i < fed ? 'fed' : ''}`}
            onClick={feed}
            disabled={i < fed || done}
            aria-label={`treat ${i + 1}`}
          >
            <Icon name={round.item} size={64} />
          </button>
        ))}
      </div>
    </div>
  )
}
