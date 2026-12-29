import { useEffect, useState } from 'react'
import { speak, sfx } from '../lib/audio.js'
import { BEAD_SHAPES, PATTERN_COLORS, freshLayout, pick, randInt, sample, shuffle } from '../lib/content.js'
import { useTimeout } from '../lib/useTimeout.js'
import { Icon } from '../components/Icons.jsx'

// A bead is [colour, shape]; a rule builds a whole row and says where the gap
// may be. Levels change the rule, not the length (GAM-05): 9 beads at most.
const same = (a, b) => a[0] === b[0] && a[1] === b[1]
const colours = (n) => sample(PATTERN_COLORS, n).map((c) => c.k)
const round1 = (k) => [k, 'circle']

// repeat a unit such as AAB from a random start; the gap is the last bead, or
// inside the row once every kind of bead has been seen around it
function repeat(shape, { middle = false, make = null } = {}) {
  const letters = [...new Set(shape)]
  const values = make ? make(letters.length) : colours(letters.length).map(round1)
  const from = randInt(0, shape.length - 1)
  const length = Math.min(9, shape.length * 2 + (middle ? shape.length : randInt(1, 2)))
  const row = Array.from({ length }, (_, i) => values[letters.indexOf(shape[(from + i) % shape.length])])
  return { row, gap: middle ? randInt(shape.length, length - 2) : length - 1 }
}

const RULES = {
  ab: () => repeat('AB'),
  groups: () => repeat(pick(['AAB', 'ABB', 'AABB'])),
  middle: () => repeat(pick(['ABC', 'AAB', 'ABB']), { middle: true }),
  shapes: () => {
    const [colour] = colours(1)
    return repeat(pick(['ABC', 'AAB', 'ABB']), { make: (n) => sample(BEAD_SHAPES, n).map((s) => [colour, s]) })
  },
  // colour goes AB while shape goes AAB
  both: () => {
    const [c1, c2] = colours(2)
    const [s1, s2] = sample(BEAD_SHAPES, 2)
    const from = randInt(0, 5)
    const row = Array.from({ length: 9 }, (_, i) => [(from + i) % 2 ? c2 : c1, (from + i) % 3 === 2 ? s2 : s1])
    return { row, gap: 8 }
  },
  // A B, A BB, A BBB
  growing: () => {
    const [a, b] = colours(2).map(round1)
    return { row: [a, b, a, b, b, a, b, b, b], gap: randInt(5, 8) }
  },
  // A B C D C B A
  mirror: () => {
    const [a, b, c, d] = colours(4).map(round1)
    return { row: [a, b, c, d, c, b, a], gap: randInt(4, 6) }
  },
}

const LEVELS = {
  1: { rules: ['ab'], choices: 3 },
  2: { rules: ['groups'], choices: 3 },
  3: { rules: ['middle', 'shapes'], choices: 3 },
  4: { rules: ['both', 'growing', 'mirror'], choices: 4 },
}

function makeRound(level) {
  const L = LEVELS[level] || LEVELS[2]
  const { row, gap } = RULES[pick(L.rules)]()
  const answer = row[gap]
  // wrong choices: the row's other beads first, then its colours in its other
  // shapes, then other colours
  const uses = (i) => [...new Set(row.map((b) => b[i]))]
  const inRow = row.filter((b, i) => row.findIndex((x) => same(x, b)) === i)
  const crossed = uses(0).flatMap((c) => uses(1).map((s) => [c, s]))
  const newShapes = uses(1).length > 1 ? BEAD_SHAPES.map((s) => [answer[0], s]) : []
  const newColours = shuffle(PATTERN_COLORS).map((c) => [c.k, answer[1]])
  const wrong = []
  for (const b of [...shuffle(inRow), ...shuffle(crossed), ...newShapes, ...newColours]) {
    if (wrong.length < L.choices - 1 && !same(b, answer) && !wrong.some((x) => same(x, b))) wrong.push(b)
  }
  return { row, gap, answer, options: shuffle([answer, ...wrong]) }
}

const colourOf = (k) => PATTERN_COLORS.find((c) => c.k === k).c

// Which bead is missing?
export default function PatternBeads({ locale, t, level, onDone }) {
  const [round] = useState(() => freshLayout('pattern', () => makeRound(level), (r) => r.row.join() + r.gap))
  const [wrong, setWrong] = useState(0)
  const [placed, setPlaced] = useState(false)
  const [shakeOpt, setShakeOpt] = useState(null)
  const later = useTimeout()
  const line = round.gap === round.row.length - 1 ? t.patternPrompt : t.patternGapPrompt

  useEffect(() => {
    const id = setTimeout(() => speak(line, locale), 350)
    return () => clearTimeout(id)
  }, [line, locale])

  function tap(bead, idx) {
    if (placed) return
    if (same(bead, round.answer)) {
      setPlaced(true)
      later(() => onDone(wrong === 0, { taps: wrong + 1 }), 550)
    } else {
      sfx.tryAgain()
      setWrong((w) => w + 1)
      setShakeOpt(idx)
      later(() => setShakeOpt(null), 400)
    }
  }

  return (
    <div className="game">
      <div className="prompt-row">
        <button className="round-btn" onClick={() => speak(line, locale)} aria-label={t.a11y.listen}>
          <Icon name="speaker" size={26} />
        </button>
      </div>
      <div className="beads-row">
        {round.row.map(([c, s], i) =>
          i === round.gap && !placed ? (
            <span key={i} className="bead bead-q">
              ?
            </span>
          ) : (
            <span key={i} className={`bead ${s}`} style={{ background: colourOf(c) }} />
          ),
        )}
      </div>
      <div className="bead-options">
        {round.options.map((b, i) => (
          <button
            key={b.join()}
            className={`bead-btn ${shakeOpt === i ? 'shake' : ''}`}
            onClick={() => tap(b, i)}
            disabled={placed}
            aria-label={`${t.a11y.colors[b[0]]}, ${t.a11y.shapes[b[1]]}`}
          >
            <span className={`bead big ${b[1]}`} style={{ background: colourOf(b[0]) }} />
          </button>
        ))}
      </div>
    </div>
  )
}
