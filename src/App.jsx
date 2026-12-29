import { useEffect, useState } from 'react'
import { useApp, ensureSession, closeSession, extendSession, sessionCapAt, windDownDue } from './lib/store.js'
import { dict } from './lib/i18n.js'
import { speak, sfx } from './lib/audio.js'
import SpokenLine from './components/SpokenLine.jsx'
import { openUntil } from './lib/learnFirst.js'
import { isNapplet } from './lib/games.js'
import { restoreCompanion } from './lib/dragonBrain.js'
import Onboard from './screens/Onboard.jsx'
import KidHome from './screens/KidHome.jsx'
import ActivityPicker from './screens/ActivityPicker.jsx'
import ActivityShell from './screens/ActivityShell.jsx'
import NappletShell from './screens/NappletShell.jsx'
import ParentZone from './screens/ParentZone.jsx'
import Dragon from './components/Dragon.jsx'
import HoldButton from './components/HoldButton.jsx'

export default function App() {
  const app = useApp()
  const [screen, setScreen] = useState({ name: 'home' })
  const [, setTick] = useState(0)
  const [midSet, setMidSet] = useState(false) // a set is being played: the nap waits for its end
  const locale = app.profile ? app.profile.locale : 'pt-PT'
  const t = dict(locale)

  // keep a session open while playing
  useEffect(() => {
    if (!app.profile) return
    ensureSession()
    restoreCompanion()
  }, [app.profile ? app.profile.createdAt : null])

  // the page language follows the app's, also after a switch in the Parent Zone
  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  // re-render when the session reaches its cap, so the wind-down overlay shows
  // on time, and when open games turn gray again (BEH-18); timers can stall while the page is hidden, so check on return too.
  // On return, a session left open for over 3 h is dropped as well (BEH-09).
  const capAt = app.openSession ? sessionCapAt() : null
  const grayAt = app.learnFirst.on ? openUntil(app) : null
  useEffect(() => {
    if (capAt == null && grayAt == null) return
    const rerender = () => setTick((x) => x + 1)
    const onVisible = () => {
      if (document.visibilityState === 'visible') ensureSession()
      rerender()
    }
    const ids = [capAt, grayAt].filter((at) => at != null).map((at) => setTimeout(rerender, Math.max(0, at - Date.now())))
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      ids.forEach(clearTimeout)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [capAt, grayAt])

  if (!app.profile) return <Onboard />

  if (screen.name === 'parent') return <ParentZone onExit={() => setScreen({ name: 'home' })} />

  // NAP-07: a napplet stays loaded under the nap, so play goes on where it was
  if (screen.name === 'activity' && isNapplet(app, screen.id)) {
    const nap = windDownDue()
    return (
      <>
        <NappletShell id={screen.id} paused={nap} onExit={() => setScreen({ name: 'home' })} />
        {nap ? <NapOverlay t={t} locale={locale} /> : null}
      </>
    )
  }

  // BEH-10: at the cap play pauses on every kid screen, but never inside a set.
  // After a parent's extension the same screen opens again, the same game too.
  if (windDownDue() && !midSet) return <WindDown t={t} locale={locale} onParent={() => setScreen({ name: 'parent' })} />

  if (screen.name === 'picker')
    return (
      <ActivityPicker
        pillar={screen.pillar}
        onExit={() => setScreen({ name: 'home' })}
        onOpen={(id) => setScreen({ name: 'activity', id })}
      />
    )

  if (screen.name === 'activity')
    return <ActivityShell id={screen.id} onExit={() => setScreen({ name: 'home' })} onMidSet={setMidSet} />

  return (
    <KidHome
      onParent={() => setScreen({ name: 'parent' })}
      onPillar={(p) => {
        sfx.tap()
        speak(t.pillarAudio[p], locale)
        setScreen({ name: 'picker', pillar: p })
      }}
    />
  )
}

function WindDown({ t, locale, onParent }) {
  return (
    <>
      <KidHome onParent={onParent} onPillar={() => {}} />
      <NapOverlay t={t} locale={locale} />
    </>
  )
}

function NapOverlay({ t, locale }) {
  // MIS-02: kid-facing text is also spoken
  useEffect(() => {
    speak(t.napTime, locale)
  }, [t, locale])

  return (
    <div className="nap-overlay">
      <div className="nap-card">
        <Dragon mood="sleepy" size={150} />
        <p className="nap-text">
          <SpokenLine text={t.napTime} locale={locale} />
        </p>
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
          {t.moreTime}
        </HoldButton>
      </div>
    </div>
  )
}
