import { useEffect, useRef, useState } from 'react'
import { setFullScreen, useApp } from '../lib/store.js'
import { dict } from '../lib/i18n.js'
import { sfx } from '../lib/audio.js'
import { gameName } from '../lib/games.js'
import { loadGameFile } from '../lib/gameFiles.js'
import { usePlayClock } from '../lib/usePlayClock.js'
import { Icon } from '../components/Icons.jsx'
import Dragon from '../components/Dragon.jsx'

// A napplet (docs/08) with the app's back button above it. While `paused` (the
// nap, NAP-07) the game is hidden but stays loaded. `trial`: a parent tries it (NAP-19).
export default function NappletShell({ id, paused = false, trial = false, onExit }) {
  const app = useApp()
  const t = dict(app.profile.locale)
  const box = useRef(null)
  const [broken, setBroken] = useState(false)
  const full = app.fullScreen.includes(id) && !broken
  const setFull = (on) => {
    sfx.tap()
    setFullScreen(id, on)
  }
  usePlayClock(id, { touches: false, paused: paused || broken || trial })

  useEffect(() => {
    let end = null
    let left = false
    const fail = (error) => {
      console.warn(error)
      if (!left) setBroken(true)
    }
    Promise.all([loadGameFile(id), import('../lib/nappletHost.js')])
      .then(([html, { runGame }]) => {
        if (left) return
        const onStopped = () => {
          end?.()
          end = null
          setBroken(true)
        }
        end = runGame(box.current, id, html, { sound: app.soundOn, onStopped })
      })
      .catch(fail)
    return () => {
      left = true
      end?.()
    }
    // the sound switch is in the Parent Zone, so it can't change while a game is open
  }, [id])

  return (
    <div className="napplet">
      {paused ? null : (
        // hidden and not gone: Android's back button presses the arrow (MainActivity)
        <div className="activity-top" hidden={full}>
          <button className="round-btn" onClick={() => { sfx.tap(); onExit() }} aria-label={t.back}>
            <Icon name="arrowLeft" size={28} />
          </button>
          <span className="card-name">{gameName(t, app, id)}</span>
          <button className="round-btn full-btn" onClick={() => setFull(true)} aria-label={t.fullScreen}>
            <Icon name="fullScreen" size={26} />
          </button>
        </div>
      )}
      {full && !paused ? (
        <button className="bar-tab" onClick={() => setFull(false)} aria-label={t.showBar}>
          <Icon name="chevronDown" size={18} />
        </button>
      ) : null}
      {broken ? (
        <div className="game">
          <Dragon mood="sleepy" size={150} />
        </div>
      ) : null}
      <div ref={box} className="napplet-frame" hidden={paused || broken} />
    </div>
  )
}
