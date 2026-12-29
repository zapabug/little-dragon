import { useEffect, useState } from 'react'
import { useApp, updateProfile, setPatch, resetAll, levelFor, sessionSpan, weekPlayTime, toggleGame, setLearnFirst, setWindDown, worthKeeping, removeGame } from '../lib/store.js'
import { dict, LOCALES } from '../lib/i18n.js'
import { allGames, gameName, gameOf } from '../lib/games.js'
import { findUpdates } from '../lib/catalog.js'
import { isOn, learnedToday, learnFirstWorks } from '../lib/learnFirst.js'
import { buildSessionEvent } from '../lib/benchmark.js'
import { detect, enableCompanion, disableCompanion, companionStatus, onCompanionChange } from '../lib/dragonBrain.js'
import HoldButton from '../components/HoldButton.jsx'
import Dragon from '../components/Dragon.jsx'
import { GameIcon, Icon } from '../components/Icons.jsx'
import LevelPath from '../components/LevelPath.jsx'
import FindGames, { InstallButton } from './FindGames.jsx'

export default function ParentZone({ onExit }) {
  const app = useApp()
  const t = dict(app.profile.locale)
  const [entered, setEntered] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [period, setPeriod] = useState('week')
  const [compStatus, setCompStatus] = useState(null)
  const [compMsg, setCompMsg] = useState('')
  const [compError, setCompError] = useState(false)
  const [, setBrainTick] = useState(0)
  const [finding, setFinding] = useState(false)
  const [updates, setUpdates] = useState({}) // NAP-14: game id -> its newer version
  const [removing, setRemoving] = useState(null)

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

  // only for a parent who got past the gate (NAP-16)
  useEffect(() => {
    let alive = true
    if (entered) findUpdates().then((found) => alive && setUpdates(found))
    return () => {
      alive = false
    }
  }, [entered])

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

  if (finding) return <FindGames onExit={() => setFinding(false)} />

  const profile = app.profile
  // PAR-04: time per game, most played first
  const times = period === 'week' ? weekPlayTime(app.playTime) : app.playTime.total
  const played = allGames(app)
    .map((id) => ({ id, ms: times[id] || 0 }))
    .sort((a, b) => b.ms - a.ms)
  const longest = played[0].ms
  const learn = app.learnFirst

  const open = app.openSession && worthKeeping(app.openSession) ? [sessionSpan(app.openSession)] : []
  const sessions = [...app.sessions, ...open].slice(-7).reverse()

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
        <h2>
          {t.parentZone}
          {profile.nickname ? ` · ${profile.nickname}` : ''}
        </h2>
      </div>

      <section className="panel">
        <h3>{t.progress}</h3>
        <Choice
          value={period}
          onChange={setPeriod}
          options={[
            ['week', t.periodWeek],
            ['all', t.periodAll],
          ]}
        />
        {played.map(({ id, ms }) => {
          const { skill } = gameOf(app, id)
          return (
            <div key={id} className="time-row">
              <span className="time-name">
                {gameName(t, app, id)}
                {skill ? (
                  <span className="time-level">
                    <LevelPath level={levelFor(skill)} />
                    {t.levelLabel(levelFor(skill))}
                  </span>
                ) : null}
              </span>
              <span className="time-value">{ms ? t.playedFor(ms) : t.notPlayed}</span>
              <span className="bar">
                <span className="bar-fill" style={{ width: longest ? `${(ms / longest) * 100}%` : 0 }} />
              </span>
            </div>
          )
        })}
        <p className="muted small">{t.levelNote}</p>
      </section>

      <section className="panel">
        <h3>{t.gamesTitle}</h3>
        {allGames(app).map((id) => (
          <div key={id} className="field row">
            <span className="field-label">{gameName(t, app, id)}</span>
            <Toggle on={isOn(app, id)} onChange={() => toggleGame(id)} labels={[t.off, t.on]} name={gameName(t, app, id)} />
          </div>
        ))}
        <p className="muted small">{t.gamesNote}</p>
      </section>

      <section className="panel">
        <h3>{t.moreGames}</h3>
        {Object.entries(app.added).map(([id, game]) => (
          <article key={id} className="entry">
            <GameIcon game={game} size={48} />
            <strong className="entry-text">{game.title}</strong>
            {updates[id] ? (
              <InstallButton
                entry={updates[id]}
                label={t.updateGame}
                t={t}
                onDone={() => setUpdates(({ [id]: done, ...rest }) => rest)}
              />
            ) : null}
            <button
              className={`wait-btn ${removing === id ? 'active' : ''}`}
              onClick={() => (removing === id ? removeGame(id).catch(console.warn) : setRemoving(id))}
            >
              {removing === id ? t.resetConfirm : t.removeGame}
            </button>
          </article>
        ))}
        <button className="wait-btn active" onClick={() => setFinding(true)}>
          {t.findGames}
        </button>
        <p className="muted small">{t.moreGamesNote}</p>
      </section>

      <section className="panel">
        <h3>{t.learnFirst}</h3>
        <div className="field row">
          <p className="muted small">{t.learnFirstNote}</p>
          <Toggle on={learn.on} onChange={(on) => setLearnFirst({ on })} labels={[t.off, t.on]} name={t.learnFirst} />
        </div>
        {learn.on ? (
          <>
            {learnFirstWorks(app) ? null : <p className="small warn">{t.learnFirstIdle}</p>}
            <div className="field">
              <span className="field-label">{t.waitingGames}</span>
              <div className="wait-list">
                {allGames(app)
                  .filter((id) => isOn(app, id))
                  .map((id) => {
                    const waiting = learn.games.includes(id)
                    return (
                      <button
                        key={id}
                        className={`wait-btn ${waiting ? 'active' : ''}`}
                        aria-pressed={waiting}
                        onClick={() =>
                          setLearnFirst({ games: waiting ? learn.games.filter((g) => g !== id) : [...learn.games, id] })
                        }
                      >
                        {gameName(t, app, id)}
                      </button>
                    )
                  })}
              </div>
            </div>
            <div className="field">
              <span className="field-label">{t.openedBy}</span>
              <Choice
                value={learn.unlock}
                onChange={(unlock) => setLearnFirst({ unlock })}
                options={[
                  ['round', t.openedByRound],
                  ['set', t.openedBySet],
                  ['time', t.openedByTime],
                ]}
              />
            </div>
            {learn.unlock === 'time' ? (
              <div className="field">
                <span className="field-label">{t.learnMinutes}</span>
                <Choice
                  value={learn.minutes}
                  onChange={(minutes) => setLearnFirst({ minutes })}
                  options={[5, 10, 15, 20].map((m) => [m, `${m} ${t.minutes}`])}
                />
                <span className="field-hint">{t.learnedSoFar(Math.floor(learnedToday(app) / 60000), learn.minutes)}</span>
              </div>
            ) : null}
            <div className="field">
              <span className="field-label">{t.openFor}</span>
              <Choice
                value={learn.openFor}
                onChange={(openFor) => setLearnFirst({ openFor })}
                options={[['day', t.openForDay], ...[15, 30, 60].map((m) => [m, `${m} ${t.minutes}`])]}
              />
            </div>
          </>
        ) : null}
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
                    {s.rounds ? `${s.rounds} ${t.roundsLabel(s.rounds)}` : null}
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
          <Toggle on={app.soundOn} onChange={(v) => setPatch({ soundOn: v })} labels={[t.off, t.on]} name={t.sound} />
        </div>
        <div className="field row">
          <span className="field-label">{t.sleepyDragon}</span>
          <Toggle on={app.windDownOn} onChange={setWindDown} labels={[t.off, t.on]} name={t.sleepyDragon} />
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

// one of a few options: options is [value, label][]
function Choice({ value, onChange, options }) {
  return (
    <div className="seg">
      {options.map(([v, label]) => (
        <button key={v} className={`seg-btn ${v === value ? 'active' : ''}`} aria-pressed={v === value} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  )
}

function Toggle({ on, onChange, labels, name }) {
  return (
    <button className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)} role="switch" aria-checked={on} aria-label={name}>
      <span className="toggle-label">{on ? labels[1] : labels[0]}</span>
      <span className="toggle-knob" />
    </button>
  )
}
