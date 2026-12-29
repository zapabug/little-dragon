import { useEffect, useRef, useState } from 'react'
import { speak, speakSequence, sfx, useSpokenAt, useSpokenText } from '../lib/audio.js'
import { wordsFor, takeFresh, shuffle } from '../lib/content.js'
import { useTimeout } from '../lib/useTimeout.js'
import { Icon } from '../components/Icons.jsx'

// GAM-02: hovering says the same piece at most once every HOVER_GAP_MS
const HOVER_GAP_MS = 4000
// GAM-02 sound-out: SOUND_GAP_MS between the pieces; the round ends at the
// latest SOUND_PART_MAX_MS per part later if the engine never reports the end
const SOUND_GAP_MS = 250
const SOUND_PART_MAX_MS = 1500

function makeRound(locale, level, override) {
  // the dragon companion (if on) may nudge which word comes next — already
  // validated against this pool by dragonBrain, double-checked here
  const words = wordsFor(locale, level)
  const tweak = words.find((x) => x.w === override?.word)
  const word = takeFresh(`words:${locale}`, words, tweak, (x) => x.w)
  const seq = locale === 'pt-PT' ? word.syl : word.w.split('')
  return { word, seq, chips: shuffle(seq) }
}

// Build the word: picture + spoken word, then tap the syllables (pt-PT) or
// letters (en-CA) in order. Synthetic phonics for en, syllable method for pt.
export default function WordBuilder({ locale, t, level, override, onDone }) {
  const [round] = useState(() => makeRound(locale, level, override))
  const [placed, setPlaced] = useState([])
  const [wrongTaps, setWrongTaps] = useState(0)
  const [done, setDone] = useState(false)
  const [shakeChip, setShakeChip] = useState(null)
  const later = useTimeout()
  const lastHover = useRef({}) // chip index -> when hover last spoke it
  const spoken = useSpokenText() // BEH-15: light up what the voice is reading
  const spokenAt = useSpokenAt()
  const soundId = `sound:${round.word.w}`
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true // StrictMode (dev) runs the cleanup once on mount
    return () => {
      alive.current = false
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => speak(round.word.w, locale), 350)
    return () => clearTimeout(id)
  }, [round, locale])

  // GAM-02: a child who cannot read yet hears every piece, on a tap (right or
  // wrong) and on mouse or pen hover
  function hoverChip(e, chip, idx) {
    if (done || e.pointerType === 'touch') return
    const now = Date.now()
    if (now - (lastHover.current[idx] || 0) < HOVER_GAP_MS) return
    lastHover.current[idx] = now
    speak(chip, locale)
  }

  function tapChip(chip, idx) {
    if (done || placed.includes(idx)) return
    speak(chip, locale)
    if (chip === round.seq[placed.length]) {
      const next = [...placed, idx]
      setPlaced(next)
      if (next.length === round.seq.length) {
        setDone(true)
        // sound it out: each piece with its slot lit, then the whole word
        // with the whole row lit; the round ends after that (GAM-02)
        later(() => {
          let sent = false
          const finish = () => {
            if (sent || !alive.current) return
            sent = true
            onDone(wrongTaps === 0, { taps: wrongTaps + round.seq.length })
          }
          const parts = [...round.seq, round.word.w]
          speakSequence(parts, locale, { id: soundId, gapMs: SOUND_GAP_MS, onEnd: finish })
          later(finish, parts.length * SOUND_PART_MAX_MS)
        }, 650)
      }
    } else {
      sfx.tryAgain()
      setWrongTaps((w) => w + 1)
      setShakeChip(idx)
      setTimeout(() => setShakeChip(null), 400)
    }
  }

  return (
    <div className="game">
      <div className="word-head">
        <span className="word-pic">
          <Icon name={round.word.icon} size={130} />
        </span>
        <button className="round-btn" onClick={() => speak(round.word.w, locale)} aria-label={t.a11y.listen}>
          <Icon name="speaker" size={26} />
        </button>
      </div>
      <div
        className={`slots ${spoken === round.word.w || (spoken === soundId && spokenAt === round.seq.length) ? 'speaking' : ''}`}
      >
        {round.seq.map((piece, i) => (
          <span
            key={i}
            className={`slot ${i < placed.length ? 'filled' : ''} ${i < placed.length && (spoken === piece || (spoken === soundId && spokenAt === i)) ? 'speaking' : ''}`}
          >
            {i < placed.length ? piece : ''}
          </span>
        ))}
      </div>
      <div className="chips-row">
        {round.chips.map((chip, i) => (
          <button
            key={`${chip}-${i}`}
            className={`chip ${placed.includes(i) ? 'used' : ''} ${shakeChip === i ? 'shake' : ''} ${spoken === chip ? 'speaking' : ''}`}
            onClick={() => tapChip(chip, i)}
            onPointerEnter={(e) => hoverChip(e, chip, i)}
            disabled={placed.includes(i) || done}
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  )
}
