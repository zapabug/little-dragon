import { useEffect, useState } from 'react'
import { speak, sfx } from '../lib/audio.js'
import { ODD_CATS, ODD_CLOSE, drawFresh, freshLayout, sample, shuffle } from '../lib/content.js'
import { Icon } from '../components/Icons.jsx'

// GAM-06: which categories can be the main one, and how many of it are shown
const LEVELS = {
  2: { mains: ['animals', 'sky', 'plants', 'ride'], same: 3 },
  3: { mains: ['animals', 'plants', 'ride'], same: 4 },
}

// GAM-00: the main picture or category and the intruder come from bags, never
// the ones from the round before
function buildRound(level) {
  if (level === 4) {
    const { k, group, odd: outsiders } = drawFresh('odd-close', ODD_CLOSE, (x) => x.k)
    return { items: sample(group, 3), odd: drawFresh(`odd-close:${k}`, outsiders) }
  }
  const outside = (cat) => Object.keys(ODD_CATS).filter((c) => c !== cat).flatMap((c) => ODD_CATS[c])
  if (level === 1) {
    const cat = drawFresh('odd-main', Object.keys(ODD_CATS))
    const same = drawFresh(`odd-same:${cat}`, ODD_CATS[cat])
    return { items: [same, same, same], odd: drawFresh('odd-intruder', outside(cat)) }
  }
  const { mains, same } = LEVELS[level] || LEVELS[2]
  const main = drawFresh('odd-main', mains)
  return { items: sample(ODD_CATS[main], same), odd: drawFresh('odd-intruder', outside(main)) }
}

function makeRound(level) {
  const { items, odd } = freshLayout('odd', () => buildRound(level))
  return { odd, options: shuffle([...items, odd]) }
}

// Odd one out: friends that belong together and one visitor that doesn't.
export default function OddOneOut({ locale, t, level, onDone }) {
  const [round] = useState(() => makeRound(level))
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
      <div className={`odd-grid ${round.options.length > 4 ? 'five' : ''}`}>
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
