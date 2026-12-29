import { useEffect, useState } from 'react'
import { speak, sfx } from '../lib/audio.js'
import { COUNTABLES, drawFresh, randInt, range, takeFresh } from '../lib/content.js'
import { useTimeout } from '../lib/useTimeout.js'
import Dragon from '../components/Dragon.jsx'
import { Icon } from '../components/Icons.jsx'

// mirror: COUNT_RANGE in dragonBrain.js — keep in sync (docs/01)
const LEVEL_RANGE = { 1: [1, 3], 2: [1, 5], 3: [2, 7], 4: [4, 10] }
// extra treats in the tray, so the child has to stop at N (GAM-03)
const EXTRA = { 1: [1, 2], 2: [1, 2], 3: [2, 3], 4: [2, 3] }

function makeRound(level, override) {
  const [lo, hi] = LEVEL_RANGE[level] || LEVEL_RANGE[2]
  // the dragon companion (if on) may pick N — validated against this range,
  // and like any draw it never repeats the N before (GAM-00)
  const tweak = override && Number.isInteger(override.n) && override.n >= lo && override.n <= hi ? override.n : undefined
  const n = takeFresh('count-n', range(lo, hi), tweak)
  const [elo, ehi] = EXTRA[level] || EXTRA[2]
  return { n, tray: n + randInt(elo, ehi), item: drawFresh('count-item', COUNTABLES) }
}

// Cardinality game (GAM-03): the dragon asks for N treats (numeral + picture,
// spoken). The child moves treats onto its plate, can take one back, and taps
// the dragon when done. Stopping exactly at N is the skill.
export default function CountFeed({ locale, t, level, override, onDone }) {
  const [round] = useState(() => makeRound(level, override))
  const [plate, setPlate] = useState([]) // tray positions now on the plate
  const [missed, setMissed] = useState(false)
  const [taps, setTaps] = useState(0)
  const [done, setDone] = useState(false)
  const [shake, setShake] = useState(false)
  const later = useTimeout()
  const words = t.itemWords[round.item]
  const ask = () => speak(`${t.countSentence(round.n, words)}. ${t.countDone}`, locale)

  useEffect(() => {
    const id = setTimeout(() => speak(`${t.countSentence(round.n, words)}. ${t.countDone}`, locale), 400)
    return () => clearTimeout(id)
  }, [round, locale, t, words])

  function feed(i) {
    if (done || plate.includes(i)) return
    const next = [...plate, i]
    setPlate(next)
    setTaps((x) => x + 1)
    speak(t.countWord(next.length, words), locale)
  }

  function takeBack(i) {
    if (done) return
    const next = plate.filter((x) => x !== i)
    setPlate(next)
    setTaps((x) => x + 1)
    if (next.length) speak(t.countWord(next.length, words), locale)
  }

  // tapping the dragon says "I'm done"
  function serve() {
    if (done) return
    if (plate.length === 0) {
      ask()
      return
    }
    if (plate.length === round.n) {
      setDone(true)
      later(() => onDone(!missed, { taps: taps + 1 }), 600)
      return
    }
    setMissed(true)
    setTaps((x) => x + 1)
    sfx.tryAgain()
    setShake(true)
    later(() => setShake(false), 400)
    later(() => speak(`${t.countAgain} ${t.countSentence(round.n, words)}.`, locale), 350)
  }

  return (
    <div className="game">
      <div className="count-head">
        <button
          className={`dragon-btn ${shake ? 'shake' : ''} ${plate.length && !done ? 'ready' : ''}`}
          onClick={serve}
          aria-label={t.a11y.dragon}
        >
          <Dragon size={130} />
        </button>
        <div className="count-ask">
          <span className="count-num">{round.n}</span>
          <Icon name={round.item} size={56} />
        </div>
      </div>
      <div className={`plate ${round.tray > 8 ? 'many' : ''}`}>
        {plate.map((i) => (
          <button key={i} className="plate-item" onClick={() => takeBack(i)} disabled={done} aria-label={t.a11y.takeBack}>
            <Icon name={round.item} size={44} />
          </button>
        ))}
      </div>
      <div className={`tray-grid ${round.tray > 8 ? 'many' : ''}`}>
        {[...Array(round.tray)].map((_, i) => (
          <button
            key={i}
            className={`tray-item ${plate.includes(i) ? 'fed' : ''}`}
            onClick={() => feed(i)}
            disabled={plate.includes(i) || done}
            aria-label={words[0]}
          >
            <Icon name={round.item} size={64} />
          </button>
        ))}
      </div>
    </div>
  )
}
