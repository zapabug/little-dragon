import { useEffect, useState } from 'react'
import { speak, sfx } from '../lib/audio.js'
import { COUNTABLES, drawFresh, freshLayout, randInt } from '../lib/content.js'
import { Icon } from '../components/Icons.jsx'

const LEVEL_RANGE = { 1: [1, 3], 2: [2, 5], 3: [3, 7], 4: [4, 9] }

function makeRound(level) {
  const [lo, hi] = LEVEL_RANGE[level] || LEVEL_RANGE[2]
  const sizes = freshLayout('more-less', () => {
    const a = randInt(lo, hi)
    let b = randInt(lo, hi)
    while (b === a) b = randInt(lo, hi)
    return { a, b }
  })
  return { ...sizes, item: drawFresh('more-item', COUNTABLES) }
}

// Two groups, tap the one with more. Comparison before symbols.
export default function MoreLess({ locale, t, level, onDone }) {
  const [round] = useState(() => makeRound(level))
  const [wrong, setWrong] = useState(0)
  const [done, setDone] = useState(false)
  const [shakeSide, setShakeSide] = useState(null)

  useEffect(() => {
    const id = setTimeout(() => speak(t.morePrompt, locale), 350)
    return () => clearTimeout(id)
  }, [round, locale, t])

  const moreSide = round.a > round.b ? 'left' : 'right'

  function tap(side) {
    if (done) return
    if (side === moreSide) {
      setDone(true)
      onDone(wrong === 0, { taps: wrong + 1 })
    } else {
      sfx.tryAgain()
      setWrong((w) => w + 1)
      setShakeSide(side)
      setTimeout(() => setShakeSide(null), 400)
    }
  }

  const panel = (side, count) => (
    <button
      className={`side-panel ${shakeSide === side ? 'shake' : ''} ${done && side === moreSide ? 'win' : ''}`}
      onClick={() => tap(side)}
      aria-label={t.a11y.group(t.itemWords[round.item])}
    >
      {[...Array(count)].map((_, i) => (
        <Icon key={i} name={round.item} size={52} />
      ))}
    </button>
  )

  return (
    <div className="game">
      <div className="prompt-row">
        <button className="round-btn" onClick={() => speak(t.morePrompt, locale)} aria-label={t.a11y.listen}>
          <Icon name="speaker" size={26} />
        </button>
      </div>
      <div className="panels">
        {panel('left', round.a)}
        {panel('right', round.b)}
      </div>
    </div>
  )
}
