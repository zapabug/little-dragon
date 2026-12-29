import { useEffect, useState } from 'react'
import { speak } from '../lib/audio.js'
import { BEAD_SHAPES, PATTERN_COLORS, freshLayout, pick, randInt, sample, shuffle } from '../lib/content.js'
import { useTimeout } from '../lib/useTimeout.js'
import { useHelp } from '../lib/useHelp.js'
import { Icon } from '../components/Icons.jsx'

// A bead is [colour, shape]. Every row is one part that repeats, so the rule
// can be seen (GAM-05); the levels change what the part is made of.
const MAX_BEADS = 9
const same = (a, b) => a[0] === b[0] && a[1] === b[1]
const colours = (n) => sample(PATTERN_COLORS, n).map((c) => c.k)
// give each letter of a shape such as AAB its own value
const fill = (shape, values) => [...shape].map((ch) => values['ABC'.indexOf(ch)])

const PARTS = {
  1: () => fill('AB', colours(2)).map((c) => [c, 'circle']),
  2: () => fill(pick(['AAB', 'ABB', 'AABB']), colours(2)).map((c) => [c, 'circle']),
  3: () => {
    if (Math.random() < 0.5) return fill('ABC', colours(3)).map((c) => [c, 'circle'])
    const [colour] = colours(1)
    return fill(pick(['AAB', 'ABB', 'ABC']), shuffle(BEAD_SHAPES)).map((s) => [colour, s])
  },
  // colour and shape both change
  4: () => {
    const [c, s] = pick([['ABC', 'AAB'], ['AAB', 'ABC'], ['ABC', 'ABC'], ['AAB', 'ABB']])
    const shapes = fill(s, shuffle(BEAD_SHAPES))
    return fill(c, colours(3)).map((colour, i) => [colour, shapes[i]])
  },
}

function makeRound(level) {
  const part = PARTS[level]()
  const size = part.length
  const from = randInt(0, size - 1)
  const inside = level >= 3 && Math.random() < 0.5 // the gap inside the row
  const length = inside ? size * 3 : Math.min(MAX_BEADS, size * 2 + randInt(1, 2) + (size === 2 ? 1 : 0))
  const row = Array.from({ length }, (_, i) => part[(from + i) % size])
  const gap = inside ? randInt(size, length - 2) : length - 1
  const answer = row[gap]
  // wrong choices: the row's other beads, its colours in its other shapes,
  // then other colours
  const uses = (i) => [...new Set(row.map((b) => b[i]))]
  const inRow = row.filter((b, i) => row.findIndex((x) => same(x, b)) === i)
  const crossed = uses(0).flatMap((c) => uses(1).map((s) => [c, s]))
  const newShapes = uses(1).length > 1 ? BEAD_SHAPES.map((s) => [answer[0], s]) : []
  const newColours = shuffle(PATTERN_COLORS).map((c) => [c.k, answer[1]])
  const wrong = []
  for (const b of [...shuffle(inRow), ...shuffle(crossed), ...newShapes, ...newColours]) {
    if (wrong.length < (level === 4 ? 3 : 2) && !same(b, answer) && !wrong.some((x) => same(x, b))) wrong.push(b)
  }
  return { row, gap, size, answer, options: shuffle([answer, ...wrong]) }
}

const colourOf = (k) => PATTERN_COLORS.find((c) => c.k === k).c

// Which bead is missing?
export default function PatternBeads({ locale, t, level, onDone }) {
  const [round] = useState(() => freshLayout('pattern', () => makeRound(level), (r) => r.row.join() + r.gap))
  const help = useHelp(locale)
  const [placed, setPlaced] = useState(false)
  const later = useTimeout()
  const line = round.gap === round.row.length - 1 ? t.patternPrompt : t.patternGapPrompt

  useEffect(() => {
    const id = setTimeout(() => speak(line, locale), 350)
    return () => clearTimeout(id)
  }, [line, locale])

  // shapes when the shape is what changes, colours otherwise
  const oneColour = round.row.every((b) => b[0] === round.row[0][0])
  const beadWord = (b) => (oneColour ? t.a11y.shapes[b[1]] : t.a11y.colors[b[0]].toLowerCase())

  function tap(bead, idx) {
    if (placed || help.locked) return
    if (same(bead, round.answer)) {
      setPlaced(true)
      later(() => onDone(help.misses === 0, { taps: help.misses + 1 }), 550)
    } else {
      // the hint: the row's colours read out, one repeat after the other
      help.miss(idx, round.row.map((b, i) => (i === round.gap ? t.hintGap : beadWord(b))))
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
        {round.row.map(([c, s], i) => (
          // after a wrong tap each repeat of the part gets its own band
          <span key={i} className={`bead-spot ${help.misses ? (Math.floor(i / round.size) % 2 ? 'band-b' : 'band-a') : ''} ${help.litAt === i ? 'lit' : ''}`}>
            {i === round.gap && !placed ? (
              <span className="bead bead-q">?</span>
            ) : (
              <span className={`bead ${s}`} style={{ background: colourOf(c) }} />
            )}
          </span>
        ))}
      </div>
      <div className="bead-options">
        {round.options.map((b, i) => (
          <button
            key={b.join()}
            className={`bead-btn ${help.shaking === i ? 'shake' : ''} ${help.show && same(b, round.answer) ? 'show' : ''}`}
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
