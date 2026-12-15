import { useEffect, useState } from 'react'
import { useApp, ensureSession, closeSession, extendSession, sessionMinutes } from './lib/store.js'
import { dict } from './lib/i18n.js'
import { speak, sfx } from './lib/audio.js'
import Onboard from './screens/Onboard.jsx'
import KidHome from './screens/KidHome.jsx'
import ActivityPicker from './screens/ActivityPicker.jsx'
import ActivityShell from './screens/ActivityShell.jsx'
import ParentZone from './screens/ParentZone.jsx'
import Dragon from './components/Dragon.jsx'
import HoldButton from './components/HoldButton.jsx'

const WIND_DOWN_MIN = 15

export default function App() {
  const app = useApp()
  const [screen, setScreen] = useState({ name: 'home' })
  const [, setTick] = useState(0)
  const locale = app.profile ? app.profile.locale : 'pt-PT'
  const t = dict(locale)

  // keep a session open while playing, and re-render on a slow tick so the
  // wind-down overlay appears exactly when the cap is reached
  useEffect(() => {
    if (!app.profile) return
    document.documentElement.lang = locale
    ensureSession()
    const iv = setInterval(() => setTick((x) => x + 1), 15000)
    return () => clearInterval(iv)
  }, [app.profile ? app.profile.createdAt : null])

  if (!app.profile) return <Onboard />

  if (screen.name === 'parent') return <ParentZone onExit={() => setScreen({ name: 'home' })} />

  if (screen.name === 'picker')
    return (
      <ActivityPicker
        pillar={screen.pillar}
        onExit={() => setScreen({ name: 'home' })}
        onOpen={(id) => setScreen({ name: 'activity', id })}
      />
    )

  if (screen.name === 'activity')
    return <ActivityShell id={screen.id} onExit={() => setScreen({ name: 'home' })} />

  const windDown = sessionMinutes() >= WIND_DOWN_MIN

  return (
    <>
      <KidHome
        onParent={() => setScreen({ name: 'parent' })}
        onPillar={(p) => {
          sfx.tap()
          speak(t.pillarAudio[p], locale)
          setScreen({ name: 'picker', pillar: p })
        }}
      />
      {windDown && <NapOverlay t={t} locale={locale} />}
    </>
  )
}

function NapOverlay({ t }) {
  return (
    <div className="nap-overlay">
      <div className="nap-card">
        <Dragon mood="sleepy" size={150} />
        <p className="nap-text">{t.napTime}</p>
        <button
          className="big-btn"
          onClick={() => {
            closeSession()
            location.reload()
          }}
        >
          {t.sleep}
        </button>
        <HoldButton duration={1800} className="gate-hold" onDone={extendSession}>
          {t.more5}
        </HoldButton>
      </div>
    </div>
  )
}
