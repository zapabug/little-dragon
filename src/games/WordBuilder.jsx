import { useEffect, useRef, useState } from 'react'
import { speak, speakSequence, useSpokenAt, useSpokenText } from '../lib/audio.js'
import { pieceClip, piecesFor, takeFresh, wordsFor } from '../lib/content.js'
import { useTimeout } from '../lib/useTimeout.js'
import { useHelp } from '../lib/useHelp.js'
import { Icon } from '../components/Icons.jsx'

// GAM-02: hovering says the same piece at most once every HOVER_GAP_MS
const HOVER_GAP_MS = 4000
// GAM-02: after listening for this long, the voice says how to put a piece in
const HOW_AFTER_MS = 2500
let knowsHow = false // the child has put a piece in since the app opened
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
  return { word, seq: word.seq, chips: piecesFor(locale, level, word) }
}

// Build the word: picture + spoken word, then tap the syllables (pt-PT) or
// sounds (en-CA) in order; at level 4 some pieces don't belong. Synthetic phonics for en, syllable method for pt.
export default function WordBuilder({ locale, t, level, override, onDone }) {
  const [round] = useState(() => makeRound(locale, level, override))
  const [placed, setPlaced] = useState([])
  const help = useHelp(locale)
  const [stuck, setStuck] = useState(0) // misses at the piece being looked for
  const [done, setDone] = useState(false)
  const [picked, setPicked] = useState(null) // the chip being listened to; the next tap on it puts it in
  const [spokenChip, setSpokenChip] = useState(null) // which chip is being said (banana has two "na")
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

  function sayChip(idx) {
    const { s, clip } = round.chips[idx]
    setSpokenChip(idx)
    speak(s, locale, { clip })
  }

  const byTap = useRef(false) // a mouse that only moves over a piece needs no telling
  useEffect(() => {
    if (picked === null || knowsHow || !byTap.current) return
    const id = setTimeout(() => speak(t.tapAgain, locale), HOW_AFTER_MS)
    return () => clearTimeout(id)
  }, [picked, t, locale])

  // GAM-02: a child who cannot read yet can hear every piece without answering:
  // with a first tap, or on mouse or pen hover
  function hoverChip(e, idx) {
    if (done || help.locked || placed.includes(idx) || e.pointerType === 'touch') return
    byTap.current = false
    setPicked(idx)
    const now = Date.now()
    if (now - (lastHover.current[idx] || 0) < HOVER_GAP_MS) return
    lastHover.current[idx] = now
    sayChip(idx)
  }

  function tapChip(idx) {
    if (done || help.locked || placed.includes(idx)) return
    if (picked === idx) return putIn(idx)
    byTap.current = true
    setPicked(idx)
    sayChip(idx)
  }

  function putIn(idx) {
    const chip = round.chips[idx].s
    knowsHow = true
    setPicked(null)
    if (chip === round.seq[placed.length]) {
      sayChip(idx)
      setStuck(0)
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
            onDone(help.misses === 0, { taps: help.misses + round.seq.length })
          }
          const parts = [...round.seq.map((s, i) => ({ text: s, clip: pieceClip(locale, round.word, i) })), round.word.w]
          speakSequence(parts, locale, { id: soundId, gapMs: SOUND_GAP_MS, onEnd: finish })
          later(finish, parts.length * SOUND_PART_MAX_MS)
        }, 650)
      }
    } else {
      // the hint: the piece that was tapped, the word, and the piece to find
      const at = placed.length
      setStuck((n) => n + 1)
      help.miss(idx, [{ text: chip, clip: round.chips[idx].clip }, round.word.w, t.hintFind, { text: round.seq[at], clip: pieceClip(locale, round.word, at) }])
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
            className={`slot ${help.litAt === 3 && i === placed.length ? 'speaking' : ''} ${i < placed.length ? 'filled' : ''} ${i < placed.length && ((spoken === piece && placed[i] === spokenChip) || (spoken === soundId && spokenAt === i)) ? 'speaking' : ''}`}
          >
            {i < placed.length ? piece : i === placed.length && picked !== null ? (
              <button className="ghost" onClick={() => putIn(picked)} tabIndex={-1} aria-hidden="true">
                {round.chips[picked].s}
              </button>
            ) : null}
          </span>
        ))}
      </div>
      <div className="chips-row">
        {round.chips.map(({ s: chip }, i) => (
          <button
            key={i}
            className={`chip ${placed.includes(i) ? 'used' : ''} ${help.shaking === i ? 'shake' : ''} ${picked === i ? 'picked' : ''} ${stuck >= 2 && !help.locked && !placed.includes(i) && chip === round.seq[placed.length] ? 'show' : ''} ${help.litAt === 0 && help.last === i ? 'speaking' : ''} ${spoken === chip && spokenChip === i ? 'speaking' : ''}`}
            onClick={() => tapChip(i)}
            onPointerEnter={(e) => hoverChip(e, i)}
            disabled={placed.includes(i) || done}
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  )
}
