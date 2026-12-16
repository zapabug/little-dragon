import { useEffect, useState } from 'react'
import { speak, sfx } from '../lib/audio.js'
import { PATTERN_COLORS, freshLayout, pick, randInt, sample, shuffle } from '../lib/content.js'
import { useTimeout } from '../lib/useTimeout.js'
import { Icon } from '../components/Icons.jsx'

// GAM-05: per level, the unit shapes, how many choices, and whether the row
// may stop anywhere inside the unit (else right after two full units)
const LEVELS = {
  1: { shapes: ['AB'], choices: 3, anywhere: false },
  2: { shapes: ['AB', 'AAB', 'ABB', 'AABB'], choices: 3, anywhere: false },
  3: { shapes: ['ABC', 'AABC', 'ABCC'], choices: 4, anywhere: true },
  4: { shapes: ['ABCD', 'AABCD', 'ABCDE'], choices: 5, anywhere: true },
}

function makeRound(level) {
  const L = LEVELS[level] || LEVELS[2]
  const shape = pick(L.shapes)
  const letters = [...new Set(shape)]
  const colors = sample(PATTERN_COLORS, letters.length).map((c) => c.k)
  const unit = [...shape].map((ch) => colors[letters.indexOf(ch)])
  const k = L.anywhere ? randInt(0, unit.length - 1) : 0
  const shown = [...unit, ...unit, ...unit.slice(0, k)]
  const answer = unit[k]
  const answerColor = PATTERN_COLORS.find((c) => c.k === answer)
  // wrong choices: the unit's other colours first (the order matters), then others
  const others = PATTERN_COLORS.filter((c) => c.k !== answer)
  const inUnit = shuffle(others.filter((c) => colors.includes(c.k)))
  const outside = shuffle(others.filter((c) => !colors.includes(c.k)))
  const wrong = [...inUnit, ...outside].slice(0, L.choices - 1)
  return { shown, answer, answerColor, options: shuffle([answerColor, ...wrong]) }
}

// Stealth-assessment classic: "what comes next?" as a bead necklace.
export default function PatternBeads({ locale, t, level, onDone }) {
  const [round] = useState(() => freshLayout('pattern', () => makeRound(level), (r) => r.shown.join() + r.answer))
  const [wrong, setWrong] = useState(0)
  const [placed, setPlaced] = useState(false)
  const [shakeOpt, setShakeOpt] = useState(null)
  const later = useTimeout()

  useEffect(() => {
    const id = setTimeout(() => speak(t.patternPrompt, locale), 350)
    return () => clearTimeout(id)
  }, [round, locale, t])

  function tap(colorKey, idx) {
    if (placed) return
    if (colorKey === round.answer) {
      setPlaced(true)
      later(() => onDone(wrong === 0, { taps: wrong + 1 }), 550)
    } else {
      sfx.tryAgain()
      setWrong((w) => w + 1)
      setShakeOpt(idx)
      setTimeout(() => setShakeOpt(null), 400)
    }
  }

  const colorOf = (k) => PATTERN_COLORS.find((c) => c.k === k).c

  return (
    <div className="game">
      <div className="prompt-row">
        <button className="round-btn" onClick={() => speak(t.patternPrompt, locale)} aria-label={t.a11y.listen}>
          <Icon name="speaker" size={26} />
        </button>
      </div>
      <div className="beads-row">
        {round.shown.map((k, i) => (
          <span key={i} className="bead" style={{ background: colorOf(k) }} />
        ))}
        <span className={`bead bead-q ${placed ? 'filled' : ''}`} style={placed ? { background: colorOf(round.answer) } : null}>
          {placed ? '' : '?'}
        </span>
      </div>
      <div className="bead-options">
        {round.options.map((c, i) => (
          <button
            key={c.k}
            className={`bead-btn ${shakeOpt === i ? 'shake' : ''}`}
            style={{ background: c.c }}
            onClick={() => tap(c.k, i)}
            disabled={placed}
            aria-label={t.a11y.colors[c.k]}
          />
        ))}
      </div>
    </div>
  )
}
