import { useEffect, useState } from 'react'
import { speak, sfx } from '../lib/audio.js'
import { WEATHERS, drawFresh, shuffle } from '../lib/content.js'
import { useTimeout } from '../lib/useTimeout.js'
import Dragon from '../components/Dragon.jsx'
import { Icon } from '../components/Icons.jsx'

const GEARS = ['glasses', 'umbrella', 'scarf']

// Creative pillar — never scored, no attempts recorded. The dragon dresses
// for the weather; a wrong pick only plays tryAgain, the right one gets a party.
export default function DressDragon({ locale, t, onDone }) {
  const [round] = useState(() => ({ weather: drawFresh('weather', WEATHERS, (w) => w.k), options: shuffle(GEARS) }))
  const [worn, setWorn] = useState(null)
  const [done, setDone] = useState(false)
  const later = useTimeout()

  useEffect(() => {
    const id = setTimeout(() => speak(t.weatherPhrase[round.weather.k], locale), 350)
    return () => clearTimeout(id)
  }, [round, locale, t])

  function tap(gear) {
    if (done) return
    if (gear === round.weather.gear) {
      setWorn(gear)
      setDone(true)
      speak(t.dressGood, locale)
      later(() => onDone(true, {}), 1000)
    } else {
      sfx.tryAgain()
    }
  }

  return (
    <div className="game">
      <div className="weather-big">
        <Icon name={round.weather.k === 'sun' ? 'sun' : round.weather.k === 'rain' ? 'cloudRain' : 'snow'} size={110} drawn />
      </div>
      <div className="dragon-stage">
        <Dragon size={170} accessory={worn} />
      </div>
      <div className="gear-row">
        {round.options.map((g) => (
          <button key={g} className="gear-btn" onClick={() => tap(g)} disabled={done} aria-label={t.a11y.gear[g]}>
            <Icon name={g} size={70} drawn />
          </button>
        ))}
      </div>
    </div>
  )
}
