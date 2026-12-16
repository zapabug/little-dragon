import { useEffect, useState } from 'react'
import { speak, sfx } from '../lib/audio.js'
import { PATTERN_COLORS, freshLayout, sample, shuffle } from '../lib/content.js'
import { useTimeout } from '../lib/useTimeout.js'
import { Icon } from '../components/Icons.jsx'

function makeUnit(level) {
  const colors = sample(PATTERN_COLORS, level === 1 ? 2 : level === 2 ? 2 : level === 3 ? 3 : 4).map((c) => c.k)
  if (level === 2 && Math.random() < 0.5) {
    // AABB or AAB variants
    const a = colors[0]
    const b = colors[1]
    return Math.random() < 0.5 ? [a, a, b, b] : [a, a, b]
  }
  return colors
}

function makeRound(level) {
  const unit = makeUnit(level)
  const seq = [...unit, ...unit, unit[0]]
  const shown = seq.slice(0, -1)
  const answer = seq[seq.length - 1]
  const answerColor = PATTERN_COLORS.find((c) => c.k === answer)
  const others = PATTERN_COLORS.filter((c) => c.k !== answer)
  return { shown, answer, answerColor, options: shuffle([answerColor, ...sample(others, 2)]) }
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
        <button className="round-btn" onClick={() => speak(t.patternPrompt, locale)} aria-label="audio">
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
            aria-label={c.k}
          />
        ))}
      </div>
    </div>
  )
}
