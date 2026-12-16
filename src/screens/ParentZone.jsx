import { useEffect, useState } from 'react'
import { useApp, updateProfile, setPatch, resetAll } from '../lib/store.js'
import { dict, LOCALES } from '../lib/i18n.js'
import { SKILLS, masteryFor, bandOf } from '../lib/skills.js'
import { buildSessionEvent } from '../lib/benchmark.js'
import { detect, enableCompanion, disableCompanion, companionStatus, onCompanionChange } from '../lib/dragonBrain.js'
import HoldButton from '../components/HoldButton.jsx'
import Dragon from '../components/Dragon.jsx'
import { Icon } from '../components/Icons.jsx'

export default function ParentZone({ onExit }) {
  const app = useApp()
  const t = dict(app.profile.locale)
  const [entered, setEntered] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [compStatus, setCompStatus] = useState(null)
  const [compMsg, setCompMsg] = useState('')
  const [compError, setCompError] = useState(false)
  const [, setBrainTick] = useState(0)

  useEffect(() => onCompanionChange(() => setBrainTick((x) => x + 1)), [])

  useEffect(() => {
    let alive = true
    detect().then((d) => {
      if (alive) setCompStatus(d)
    })
    return () => {
      alive = false
    }
  }, [])

  if (!entered) {
    return (
      <div className="parent-gate">
        <button className="round-btn back" onClick={onExit} aria-label={t.back}>
          <Icon name="arrowLeft" size={28} />
        </button>
        <Dragon size={120} />
        <HoldButton duration={1600} className="gate-hold" onDone={() => setEntered(true)}>
          <Icon name="gear" size={26} />
          <span>{t.holdToEnter}</span>
        </HoldButton>
      </div>
    )
  }

  const profile = app.profile
  const skills = Object.keys(SKILLS).map((k) => ({ k, m: masteryFor(app.attempts, k) }))
  const played = skills.filter((s) => s.m != null)
  // one lucky round says nothing — wait for a few before an overall verdict
  const enoughData = app.attempts.length >= 3
  const overall = enoughData && played.length ? played.reduce((sum, s) => sum + s.m, 0) / played.length : null
  const band = bandOf(overall)
  const readiness =
    overall == null
      ? t.readinessNone
      : band === 'secure'
        ? t.readinessSecure
        : band === 'growing'
          ? t.readinessGrowing
          : t.readinessBuilding
  const mood = overall != null && (band === 'secure' || band === 'growing') ? 'happy' : 'happy'

  const sessions = app.openSession
    ? [...app.sessions, { ...app.openSession, end: Date.now() }].slice(-7).reverse()
    : [...app.sessions].slice(-7).reverse()

  // with the companion on, say what the model is really doing (it may still be
  // loading after a reload, or have failed to load)
  const brainState = companionStatus()
  const compStatusText = app.companion.enabled
    ? brainState === 'ready'
      ? t.companionReady
      : brainState === 'error'
        ? t.companionError
        : t.companionLoading
    : compStatus
      ? compStatus.chrome === 'available'
        ? t.companionChrome
        : compStatus.webgpu
          ? t.companionWebGPU
          : t.companionNone
      : t.companionNone

  async function toggleCompanion(v) {
    if (!v) {
      disableCompanion()
      setCompMsg('')
      setCompError(false)
      setPatch({ companion: { ...app.companion, enabled: false, provider: 'auto' } })
      return
    }
    setCompError(false)
    setCompMsg('')
    setPatch({ companion: { ...app.companion, enabled: true } })
    const res = await enableCompanion('auto', (m) => setCompMsg(m))
    if (res.ok) {
      setCompMsg('')
    } else if (res.reason === 'switched off') {
      // the parent switched it off while it was loading: nothing failed
      setCompMsg('')
    } else {
      setPatch({ companion: { ...app.companion, enabled: false } })
      setCompError(true)
      setCompMsg('')
    }
  }

  return (
    <div className="dashboard">
      <div className="dashboard-top">
        <button className="round-btn" onClick={onExit} aria-label={t.back}>
          <Icon name="arrowLeft" size={28} />
        </button>
        <h2>{t.parentZone}</h2>
      </div>

      <section className="panel readiness-panel">
        <Dragon size={110} mood={mood} />
        <div className="readiness-text">
          <strong>{profile.nickname || t.appName}</strong>
          <p>{readiness}</p>
        </div>
      </section>

      <section className="panel">
        <h3>{t.progress}</h3>
        {skills.map(({ k, m }) => {
          const b = bandOf(m)
          return (
            <div key={k} className="skill-row">
              <span className="skill-name">{t.skillNames[k]}</span>
              <span className="bar">
                <span
                  className={`bar-fill band-${b || 'none'}`}
                  style={{ width: m == null ? 0 : `${Math.round(m * 100)}%` }}
                />
              </span>
              <span className={`band-chip band-${b || 'none'}`}>{b ? t.bands[b] : '—'}</span>
            </div>
          )
        })}
        <p className="creative-note">{t.creativeNote}</p>
      </section>

      <section className="panel">
        <h3>{t.sessions}</h3>
        {sessions.length === 0 ? (
          <p className="muted">{t.noSessions}</p>
        ) : (
          <div className="sessions-list">
            {sessions.map((s, i) => {
              const mins = Math.max(1, Math.round((s.end - s.start) / 60000))
              const day = new Date(s.start).toLocaleDateString(profile.locale, { day: 'numeric', month: 'short' })
              return (
                <div key={i} className="sess-row">
                  <span>{day}</span>
                  <span>
                    {mins} {t.minutes}
                  </span>
                  <span>
                    {s.rounds} {t.roundsLabel(s.rounds)}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="panel">
        <h3>{t.companionTitle}</h3>
        <p className="muted small">{compStatusText}</p>
        {compMsg ? <p className="muted small">{compMsg}</p> : null}
        {compError ? <p className="muted small">{t.companionError}</p> : null}
        <div className="field row">
          <Toggle on={app.companion.enabled} onChange={toggleCompanion} labels={[t.off, t.on]} />
        </div>
        <p className="muted small">{t.companionNote}</p>
      </section>

      <section className="panel">
        <h3>{t.settings}</h3>
        <div className="field">
          <span className="field-label">{t.language}</span>
          <div className="seg">
            {LOCALES.map((loc) => (
              <button
                key={loc}
                className={`seg-btn ${profile.locale === loc ? 'active' : ''}`}
                onClick={() => updateProfile({ locale: loc })}
              >
                {loc === 'pt-PT' ? '🇵🇹 Português' : '🇨🇦 English'}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="field-label">{t.ageBand}</span>
          <div className="seg">
            {['3', '4', '5'].map((a) => (
              <button
                key={a}
                className={`seg-btn ${profile.ageBand === a ? 'active' : ''}`}
                onClick={() => updateProfile({ ageBand: a })}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="field-label">{t.nickname}</span>
          <input
            className="text-input"
            value={profile.nickname}
            maxLength={20}
            onChange={(e) => updateProfile({ nickname: e.target.value })}
          />
          <span className="field-hint">{t.nicknameHint}</span>
        </div>
        <div className="field row">
          <span className="field-label">{t.sound}</span>
          <Toggle on={app.soundOn} onChange={(v) => setPatch({ soundOn: v })} labels={[t.off, t.on]} />
        </div>
      </section>

      <section className="panel">
        <h3>{t.benchmark}</h3>
        <div className="field row">
          <Toggle
            on={app.shareAnonymous}
            onChange={(v) => setPatch({ shareAnonymous: v })}
            labels={[t.shareOff, t.shareOn]}
          />
        </div>
        <p className="muted small">{t.benchmarkExplain}</p>
        {app.shareAnonymous && (
          <p className="muted small" style={{ fontFamily: 'monospace' }}>
            {JSON.stringify(buildSessionEvent(app.attempts.slice(-4)).tags)}
          </p>
        )}
      </section>

      <section className="panel">
        <h3>{t.dataTitle}</h3>
        <button
          className={`danger-btn ${confirmReset ? 'confirm' : ''}`}
          onClick={() => {
            if (!confirmReset) {
              setConfirmReset(true)
            } else {
              resetAll()
              onExit() // after onboarding, land on the home screen, not the gate
            }
          }}
        >
          {confirmReset ? t.resetConfirm : t.resetAll}
        </button>
      </section>
    </div>
  )
}

function Toggle({ on, onChange, labels }) {
  return (
    <button className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)} role="switch" aria-checked={on}>
      <span className="toggle-label">{on ? labels[1] : labels[0]}</span>
      <span className="toggle-knob" />
    </button>
  )
}
