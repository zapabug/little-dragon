import { useMemo } from 'react'
import { useSpokenAt, useSpokenText } from '../lib/audio.js'
import { splitSpoken } from '../lib/syllables.js'

// BEH-15: a line the voice reads, split the same way speak() splits it, so the
// piece being said (a syllable in pt-PT, a word in en-CA) lights up as it
// sounds. Only that piece lights, never the whole line.
export default function SpokenLine({ text, locale }) {
  const spoken = useSpokenText()
  const at = useSpokenAt()
  const { segs } = useMemo(() => splitSpoken(text, locale), [text, locale])
  const live = spoken === text
  return segs.map((seg, i) =>
    seg.piece === null ? (
      seg.s
    ) : (
      <span key={i} className={`syl ${live && seg.piece === at ? 'lit' : ''}`}>
        {seg.s}
      </span>
    ),
  )
}
