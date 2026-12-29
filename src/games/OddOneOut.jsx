import { useEffect, useState } from 'react'
import { speak } from '../lib/audio.js'
import { ODD_CATS, ODD_CLOSE, drawFresh, freshLayout, lastDrawn, sample, shuffle } from '../lib/content.js'
import { useHelp } from '../lib/useHelp.js'
import { Icon } from '../components/Icons.jsx'

// GAM-06: which categories can be the main one, and how many of it are shown
const LEVELS = {
  2: { mains: ['animals', 'sky', 'plants', 'ride'], same: 3 },
  3: { mains: ['animals', 'plants', 'ride'], same: 4 },
}

const ITEMS = Object.values(ODD_CATS).flat()

// GAM-00: one bag of intruders for all categories and levels, so none comes
// back soon; the main picture or category comes from a bag too
const drawOdd = (allowed) => drawFresh('odd-intruder', ITEMS, (x) => x, (x) => allowed.includes(x))

function buildRound(level) {
  if (level === 4) {
    const fresh = (g) => g.odd.some((x) => x !== lastDrawn('odd-intruder'))
    const { group, odd: outsiders } = drawFresh('odd-close', ODD_CLOSE, (x) => x.k, fresh)
    return { items: sample(group, 3), odd: drawOdd(outsiders) }
  }
  const outside = (cat) => ITEMS.filter((x) => !ODD_CATS[cat].includes(x))
  if (level === 1) {
    const cat = drawFresh('odd-main', Object.keys(ODD_CATS))
    const same = drawFresh(`odd-same:${cat}`, ODD_CATS[cat])
    return { items: [same, same, same], odd: drawOdd(outside(cat)) }
  }
  const { mains, same } = LEVELS[level] || LEVELS[2]
  const main = drawFresh('odd-main', mains)
  return { items: sample(ODD_CATS[main], same), odd: drawOdd(outside(main)) }
}

function makeRound(level) {
  const { items, odd } = freshLayout('odd', () => buildRound(level))
  return { odd, options: shuffle([...items, odd]) }
}

// Odd one out: friends that belong together and one visitor that doesn't.
export default function OddOneOut({ locale, t, level, onDone }) {
  const [round] = useState(() => makeRound(level))
  const help = useHelp(locale)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => speak(t.oddPrompt, locale), 350)
    return () => clearTimeout(id)
  }, [round, locale, t])

  function tap(name, idx) {
    if (done || help.locked) return
    if (name === round.odd) {
      speak(t.pictureNames[name], locale)
      setDone(true)
      onDone(help.misses === 0, { taps: help.misses + 1 })
    } else {
      // the hint: hear what each one is
      help.miss(idx, [...round.options.map((o) => t.pictureNames[o]), t.oddPrompt])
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
            className={`odd-card ${help.shaking === i ? 'shake' : ''} ${help.litAt === i ? 'speaking' : ''} ${help.show && name === round.odd ? 'show' : ''} ${done && name === round.odd ? 'win' : ''}`}
            onClick={() => tap(name, i)}
            disabled={done}
            aria-label={t.pictureNames[name]}
          >
            <Icon name={name} size={64} />
          </button>
        ))}
      </div>
    </div>
  )
}
