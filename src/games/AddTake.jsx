import { useEffect, useState } from 'react'
import { speak } from '../lib/audio.js'
import { COUNTABLES, drawFresh, freshLayout, numberChoices, randInt } from '../lib/content.js'
import { useTimeout } from '../lib/useTimeout.js'
import { useHelp } from '../lib/useHelp.js'
import { Icon } from '../components/Icons.jsx'

// the largest number of treats per level; level 4 shows numerals only
const MAX = { 1: 4, 2: 6, 3: 10, 4: 10 }

function makeRound(op, level) {
  const max = MAX[level] || MAX[2]
  const sum = freshLayout(op, () => {
    const whole = randInt(level >= 3 ? 5 : 2, max)
    const b = randInt(1, whole - 1)
    return op === 'add' ? { a: whole - b, b } : { a: whole, b }
  })
  const right = op === 'add' ? sum.a + sum.b : sum.a - sum.b
  return { ...sum, right, choices: numberChoices(right), item: drawFresh(`${op}-item`, COUNTABLES) }
}

// Adding (GAM-08) and taking away (GAM-09): see the treats come together or
// get eaten, then tap how many there are. Tapping treats counts them aloud.
function AddTake({ op, locale, t, level, onDone }) {
  const [round] = useState(() => makeRound(op, level))
  const [counted, setCounted] = useState([])
  const help = useHelp(locale)
  const [done, setDone] = useState(false)
  const [eaten, setEaten] = useState(false)
  const later = useTimeout()
  const { a, b, right, item } = round
  const line = op === 'add' ? t.addAsk(a, b) : t.takeAsk(a, b)
  const words = t.itemWords[item]
  const treats = level < 4 || help.misses > 0 // numerals only, until a wrong tap

  useEffect(() => {
    const ids = [setTimeout(() => speak(line, locale), 350), setTimeout(() => setEaten(true), 1300)]
    return () => ids.forEach(clearTimeout)
  }, [line, locale])

  function count(i) {
    if (done || help.locked) return
    const next = counted.includes(i) ? [i] : [...counted, i] // a second tap starts over
    setCounted(next)
    speak(t.countWord(next.length, words), locale)
  }

  function answer(n) {
    if (done || help.locked) return
    if (n === right) {
      setDone(true)
      speak(t.countWord(n, words), locale)
      later(() => onDone(help.misses === 0, { taps: help.misses + 1 }), 700)
    } else {
      // the hint: the treats counted one by one, then the question again
      setCounted([])
      help.miss(n, [...Array.from({ length: right }, (_, i) => t.countWord(i + 1, words)), line])
    }
  }

  const treat = (i) => {
    const gone = op === 'take' && i >= a - b
    return (
      <button
        key={i}
        className={`sum-treat ${gone && eaten ? 'gone' : ''} ${counted.includes(i) || i <= help.litAt ? 'counted' : ''}`}
        onClick={() => count(i)}
        disabled={done || gone}
        aria-label={words[0]}
      >
        <Icon name={item} size={a + (op === 'add' ? b : 0) > 6 ? 40 : 54} />
      </button>
    )
  }
  const group = (from, n) => <div className="sum-group">{[...Array(n)].map((_, i) => treat(from + i))}</div>

  return (
    <div className="game">
      <div className="prompt-row">
        <button className="round-btn" onClick={() => speak(line, locale)} aria-label={t.a11y.listen}>
          <Icon name="speaker" size={26} />
        </button>
      </div>
      <div className="sum-line">
        <span>{a}</span>
        <span>{op === 'add' ? '+' : '−'}</span>
        <span>{b}</span>
      </div>
      {treats ? (
        <div className={`sum-row ${op}`}>
          {op === 'add' ? (
            <>
              {group(0, a)}
              {group(a, b)}
            </>
          ) : (
            group(0, a)
          )}
        </div>
      ) : null}
      <div className="options-row">
        {round.choices.map((n) => (
          <button
            key={n}
            className={`letter-card ${help.shaking === n ? 'shake' : ''} ${help.show && n === right ? 'show' : ''} ${done && n === right ? 'done' : ''}`}
            onClick={() => answer(n)}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  )
}

export const AddUp = (props) => <AddTake op="add" {...props} />
export const TakeAway = (props) => <AddTake op="take" {...props} />
