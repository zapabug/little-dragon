import { useCallback, useEffect, useState } from 'react'
import { speak, speakSequence, useSpokenAt, useSpokenText } from '../lib/audio.js'
import { PLACES, drawFresh, sample, shuffle } from '../lib/content.js'
import { useTimeout } from '../lib/useTimeout.js'
import { useHelp } from '../lib/useHelp.js'
import { Icon } from '../components/Icons.jsx'

const PICTURES = { 1: 2, 2: 3, 3: 4 }
const LETTERS = 4 // level 4: letters to choose from
const SEQ = 'first-sound'
const GEAR = PLACES.flatMap((p) => p.fits) // two-word names, left to dress the dragon

// letter -> pictures whose name starts with that letter's usual sound (GAM-10)
function byLetter(t) {
  const out = {}
  for (const [pic, name] of Object.entries(t.pictureNames)) {
    if (t.notFirst.includes(pic) || GEAR.includes(pic) || !t.letterWords[name[0]]) continue
    ;(out[name[0]] ||= []).push(pic)
  }
  return out
}

function makeRound(locale, t, level) {
  const pics = byLetter(t)
  const letters = Object.keys(pics)
  const letter = drawFresh(`first:${locale}`, letters)
  const pic = drawFresh(`first:${locale}:${letter}`, pics[letter])
  const others = letters.filter((l) => l !== letter)
  if (level === 4) return { letter, pic, options: shuffle([letter, ...sample(others, LETTERS - 1)]) }
  const wrong = sample(others, (PICTURES[level] || 3) - 1).map((l) => sample(pics[l], 1)[0])
  return { letter, pic, options: shuffle([pic, ...wrong]) }
}

// Which picture starts with this sound? Level 4: which letter does it start with?
export default function FirstSound({ locale, t, level, onDone }) {
  const [round] = useState(() => makeRound(locale, t, level))
  const help = useHelp(locale)
  const [done, setDone] = useState(false)
  const later = useTimeout()
  const spoken = useSpokenText()
  const spokenAt = useSpokenAt()
  const letters = level === 4
  const right = letters ? round.letter : round.pic

  const ask = useCallback(() => {
    const name = t.pictureNames[round.pic]
    const sound = { text: round.letter, clip: `sound:${round.letter}` }
    const parts = letters ? [name, t.firstLetterPrompt] : [t.firstPrompt, sound, ...round.options.map((p) => t.pictureNames[p])]
    speakSequence(parts, locale, { id: SEQ })
  }, [round, letters, locale, t])

  useEffect(() => {
    const id = setTimeout(ask, 350)
    return () => clearTimeout(id)
  }, [ask])

  function tap(x) {
    if (done || help.locked) return
    const sound = (l) => ({ text: l, clip: `sound:${l}` })
    if (x === right) {
      if (letters) speak(x, locale, { clip: `sound:${x}` })
      else speak(t.pictureNames[x], locale)
      setDone(true)
      later(() => onDone(help.misses === 0, { taps: help.misses + 1 }), 800)
    } else {
      // the hint: the letter the tapped one starts with, then the one to find
      const name = t.pictureNames[round.pic]
      help.miss(x, letters ? [sound(x), t.letterWords[x], t.hintListen, name] : [sound(t.pictureNames[x][0]), t.pictureNames[x], t.hintFind, sound(round.letter), t.letterWords[round.letter]])
    }
  }

  const lit = (i) => !letters && spoken === SEQ && spokenAt === i + 2 // after the question and the sound

  return (
    <div className="game">
      <div className="prompt-row">
        {letters ? (
          <span className="word-pic">
            <Icon name={round.pic} size={130} />
          </span>
        ) : (
          <span className="letter-card">{round.letter}</span>
        )}
        <button className="round-btn" onClick={ask} aria-label={t.a11y.listen}>
          <Icon name="speaker" size={26} />
        </button>
      </div>
      <div className={letters ? 'options-row four' : 'odd-grid'}>
        {round.options.map((x, i) => (
          <button
            key={x}
            className={`${letters ? 'letter-card' : 'odd-card'} ${help.shaking === x ? 'shake' : ''} ${help.show && x === right ? 'show' : ''} ${done && x === right ? (letters ? 'done' : 'win') : ''} ${lit(i) ? 'speaking' : ''}`}
            onClick={() => tap(x)}
            aria-label={letters ? undefined : t.pictureNames[x]}
          >
            {letters ? x : <Icon name={x} size={84} />}
          </button>
        ))}
      </div>
    </div>
  )
}
