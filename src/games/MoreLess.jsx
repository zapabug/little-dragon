import { useEffect, useState } from 'react'
import { speak, sfx } from '../lib/audio.js'
import { COUNTABLES, drawFresh, freshLayout, pick, range, sample } from '../lib/content.js'
import { useTimeout } from '../lib/useTimeout.js'
import { Icon } from '../components/Icons.jsx'

// GAM-04: what is asked, how many groups, their sizes and the smallest
// difference; `mixed` gives each group its own treat size
const LEVELS = {
  1: { ask: ['more'], groups: 2, sizes: [1, 5], apart: 2 },
  2: { ask: ['less'], groups: 2, sizes: [1, 5], apart: 2 },
  3: { ask: ['more', 'less'], groups: 2, sizes: [3, 7], apart: 1, mixed: true },
  4: { ask: ['more', 'less'], groups: 3, sizes: [2, 8], apart: 1, mixed: true },
}

function makeRound(level) {
  const L = LEVELS[level] || LEVELS[2]
  const layout = freshLayout('more-less', () => {
    let counts
    do counts = sample(range(...L.sizes), L.groups)
    while (L.groups === 2 && Math.abs(counts[0] - counts[1]) < L.apart)
    return { counts, ask: pick(L.ask) }
  })
  const big = L.groups === 3 ? 32 : 46
  const px = layout.counts.map(() => (L.mixed ? pick([big - 8, big, big + 8]) : big))
  const target = layout.ask === 'more' ? Math.max(...layout.counts) : Math.min(...layout.counts)
  return { ...layout, px, right: layout.counts.indexOf(target), item: drawFresh('more-item', COUNTABLES) }
}

// Groups of treats: tap the one with more, or with fewer.
export default function MoreLess({ locale, t, level, onDone }) {
  const [round] = useState(() => makeRound(level))
  const [wrong, setWrong] = useState(0)
  const [done, setDone] = useState(false)
  const [shaking, setShaking] = useState(null)
  const later = useTimeout()
  const line = round.ask === 'more' ? t.morePrompt : t.lessPrompt

  useEffect(() => {
    const id = setTimeout(() => speak(line, locale), 350)
    return () => clearTimeout(id)
  }, [line, locale])

  function tap(i) {
    if (done) return
    if (i === round.right) {
      setDone(true)
      onDone(wrong === 0, { taps: wrong + 1 })
    } else {
      sfx.tryAgain()
      setWrong((w) => w + 1)
      setShaking(i)
      later(() => setShaking(null), 400)
    }
  }

  return (
    <div className="game">
      <div className="prompt-row">
        <button className="round-btn" onClick={() => speak(line, locale)} aria-label={t.a11y.listen}>
          <Icon name="speaker" size={26} />
        </button>
      </div>
      <div className={`panels ${round.counts.length === 3 ? 'three' : ''}`}>
        {round.counts.map((count, i) => (
          <button
            key={i}
            className={`side-panel ${shaking === i ? 'shake' : ''} ${done && i === round.right ? 'win' : ''}`}
            onClick={() => tap(i)}
            aria-label={t.a11y.group(t.itemWords[round.item])}
          >
            {[...Array(count)].map((_, k) => (
              <Icon key={k} name={round.item} size={round.px[i]} />
            ))}
          </button>
        ))}
      </div>
    </div>
  )
}
