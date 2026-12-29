import { useEffect, useRef, useState } from 'react'
import { playPlace, speak, sfx } from '../lib/audio.js'
import { PLACES, drawFresh, sample, shuffle } from '../lib/content.js'
import { useTimeout } from '../lib/useTimeout.js'
import Dragon from '../components/Dragon.jsx'
import { Icon } from '../components/Icons.jsx'

// GAM-07: things to find and things offered, by the rounds already played in the set
const STEPS = [[1, 3], [1, 3], [2, 4], [2, 4], [3, 5]]

function makeRound(played) {
  const [find, offer] = STEPS[Math.min(played, STEPS.length - 1)]
  const place = drawFresh('place', PLACES, (p) => p.k)
  const need = sample(place.fits, find)
  const others = PLACES.filter((p) => p !== place)
    .flatMap((p) => p.fits)
    .filter((x) => !place.fits.includes(x) && !place.avoid.includes(x))
  return { place, need, options: shuffle([...need, ...sample(others, offer - find)]) }
}

// Creative area, never scored: the child hears where the dragon is and picks
// what it needs there.
export default function DressDragon({ locale, t, played, onDone }) {
  const [round] = useState(() => makeRound(played))
  const [found, setFound] = useState([])
  const [done, setDone] = useState(false)
  const [shaking, setShaking] = useState(null)
  const later = useTimeout()
  const stopSound = useRef(() => {})

  function listen() {
    stopSound.current()
    stopSound.current = playPlace(round.place.k)
  }

  useEffect(() => {
    stopSound.current = playPlace(round.place.k)
    return () => stopSound.current()
  }, [round])

  function tap(thing) {
    if (done || found.includes(thing)) return
    if (!round.need.includes(thing)) {
      speak(t.pictureNames[thing], locale)
      sfx.tryAgain()
      setShaking(thing)
      later(() => setShaking(null), 400)
      return
    }
    const next = [...found, thing]
    setFound(next)
    const all = next.length === round.need.length
    if (all) setDone(true)
    speak(t.pictureNames[thing], locale, {
      onEnd: () => {
        if (!all) return
        stopSound.current()
        speak(t.dressGood, locale)
      },
    })
    if (all) later(() => onDone(true, {}), 3200)
  }

  return (
    <div className="game">
      <div className="place">
        <Icon name={round.place.k} size={130} />
        <button className="round-btn" onClick={listen} aria-label={t.a11y.listen}>
          <Icon name="speaker" size={26} />
        </button>
      </div>
      <div className="dragon-stage">
        <Dragon size={140} />
        <div className="needs">
          {round.need.map((_, i) => (
            <span key={i} className={`need ${found[i] ? 'filled' : ''}`}>
              {found[i] ? <Icon name={found[i]} size={58} /> : null}
            </span>
          ))}
        </div>
      </div>
      <div className="gear-row">
        {round.options.map((x) => (
          <button
            key={x}
            className={`gear-btn ${shaking === x ? 'shake' : ''} ${found.includes(x) ? 'used' : ''}`}
            onClick={() => tap(x)}
            disabled={done || found.includes(x)}
            aria-label={t.pictureNames[x]}
          >
            <Icon name={x} size={70} />
          </button>
        ))}
      </div>
    </div>
  )
}
