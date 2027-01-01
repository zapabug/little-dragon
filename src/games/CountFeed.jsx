import { useCallback, useEffect, useState } from 'react'
import { speak, speakSequence } from '../lib/audio.js'
import { COUNTABLES, drawFresh, randInt, range, takeFresh } from '../lib/content.js'
import { useTimeout } from '../lib/useTimeout.js'
import { useHelp } from '../lib/useHelp.js'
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
  const help = useHelp(locale)
  const [taps, setTaps] = useState(0)
  const [done, setDone] = useState(false)
  const later = useTimeout()
  const words = t.itemWords[round.item]
  const ask = useCallback(() => speakSequence([`${t.countSentence(round.n, words)}.`, t.countDone], locale), [round, locale, t, words])

  useEffect(() => {
    const id = setTimeout(ask, 400)
    return () => clearTimeout(id)
  }, [ask])

  function feed(i) {
    if (done || plate.includes(i)) return
    help.stop() // moving treats is putting it right, not guessing (BEH-21)
    const next = [...plate, i]
    setPlate(next)
    setTaps((x) => x + 1)
    speak(t.countWord(next.length, words), locale)
  }

  function takeBack(i) {
    if (done) return
    help.stop()
    const next = plate.filter((x) => x !== i)
    setPlate(next)
    setTaps((x) => x + 1)
    if (next.length) speak(t.countWord(next.length, words), locale)
  }

  // tapping the dragon says "I'm done"
  function serve() {
    if (done || help.locked) return
    if (plate.length === 0) {
      ask()
      return
    }
    if (plate.length === round.n) {
      setDone(true)
      later(() => onDone(help.misses === 0, { taps: taps + 1 }), 600)
      return
    }
    setTaps((x) => x + 1)
    // the hint: count what is on the plate, then the request again
    help.miss('dragon', [t.countAgain, ...plate.map((_, i) => t.countWord(i + 1, words)), `${t.countSentence(round.n, words)}.`])
  }

  return (
    <div className="game">
      <div className="count-head">
        <button
          className={`dragon-btn ${help.shaking ? 'shake' : ''} ${plate.length && !done ? 'ready' : ''}`}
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
        {plate.map((i, k) => (
          <button key={i} className={`plate-item ${help.show && k >= round.n ? 'over' : ''} ${help.litAt >= 1 && k < help.litAt && help.litAt <= plate.length ? 'counted' : ''}`} onClick={() => takeBack(i)} disabled={done} aria-label={t.a11y.takeBack}>
            <Icon name={round.item} size={44} />
          </button>
        ))}
        {/* second miss: empty places show how many are still to come */}
        {help.show && plate.length < round.n
          ? [...Array(round.n - plate.length)].map((_, i) => <span key={`gap-${i}`} className="plate-gap" />)
          : null}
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
