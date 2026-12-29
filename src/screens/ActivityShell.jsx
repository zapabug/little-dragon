import { useCallback, useEffect, useRef, useState } from 'react'
import { recordRound, levelFor, addStarOnly, bumpSessionRound, useApp, finishSet, roundLevel, windDownDue, SET_ROUNDS, getState } from '../lib/store.js'
import { dict } from '../lib/i18n.js'
import { hush, sfx, speak } from '../lib/audio.js'
import { GAMES } from '../lib/games.js'
import { quickPlan, enrich, companionWanted } from '../lib/dragonBrain.js'
import { useTimeout } from '../lib/useTimeout.js'
import { usePlayClock } from '../lib/usePlayClock.js'
import { anyGray, isGray, noteLearning } from '../lib/learnFirst.js'
import { useGrayTap } from '../lib/useGrayTap.js'
import { Icon } from '../components/Icons.jsx'
import Dragon from '../components/Dragon.jsx'
import Confetti from '../components/Confetti.jsx'
import LevelPath, { SetDots } from '../components/LevelPath.jsx'
import SpokenLine from '../components/SpokenLine.jsx'

import LetterSounds from '../games/LetterSounds.jsx'
import WordBuilder from '../games/WordBuilder.jsx'
import CountFeed from '../games/CountFeed.jsx'
import MoreLess from '../games/MoreLess.jsx'
import PatternBeads from '../games/PatternBeads.jsx'
import OddOneOut from '../games/OddOneOut.jsx'
import DressDragon from '../games/DressDragon.jsx'
import FirstSound from '../games/FirstSound.jsx'
import { AddUp, TakeAway } from '../games/AddTake.jsx'

// BEH-14: the game starts GREET_PAUSE_MS after the greet was spoken, or after
// GREET_MAX_MS if the speech engine never reports the end
const GREET_PAUSE_MS = 800
const GREET_MAX_MS = 4000

// BEH-16: a set cut short (← or the wind-down) is kept per game for the rest
// of the session, so coming back carries on where it stopped
const openSets = new Map()

function sessionStart() {
  const s = getState().openSession
  return s ? s.start : null
}

const GAME_COMPONENTS = {
  'letter-sounds': LetterSounds,
  'word-builder': WordBuilder,
  'first-sound': FirstSound,
  'count-feed': CountFeed,
  'more-less': MoreLess,
  'add-up': AddUp,
  'take-away': TakeAway,
  'pattern-beads': PatternBeads,
  'odd-one-out': OddOneOut,
  'dress-dragon': DressDragon,
}

// Wraps every mini-game with the shared round loop: record the attempt
// (scored games only), give a star, celebrate, then hand over to a freshly
// generated round; rounds come in sets of 5 that set the level (BEH-16).
// The level is shown as stones, never as a number. The dragon companion adds a
// spoken greet/cheer bubble and (when the local LLM is on) a validated
// parameter tweak for the next round.
const NAP_WAIT_MS = 6000 // BEH-10: the end of the set is celebrated before the nap

export default function ActivityShell({ id, onExit, onMidSet }) {
  const app = useApp()
  const t = dict(app.profile.locale)
  const skill = GAMES[id].skill
  const Game = GAME_COMPONENTS[id]
  const locale = app.profile.locale
  const level = skill ? levelFor(skill) : 1

  const [round, setRound] = useState(0)
  const [celebrate, setCelebrate] = useState(0)
  const [bubble, setBubble] = useState('')
  const [ready, setReady] = useState(false) // false while the first-round greet is spoken
  // BEH-16: rounds are played in sets; `finished` holds the level change once a set ends
  const setRef = useRef(null)
  if (!setRef.current) {
    const kept = openSets.get(id)
    setRef.current = kept && kept.session === sessionStart() ? { played: kept.played, clean: kept.clean } : { played: 0, clean: 0 }
  }
  const [setPlayed, setSetPlayed] = useState(setRef.current.played)
  const [finished, setFinished] = useState(null)
  // BEH-20: this round's own level, fixed when the round starts
  const thisRound = useRef(null)
  if (!thisRound.current || thisRound.current.round !== round) {
    thisRound.current = { round, level: roundLevel(level, setRef.current.played) }
  }
  const startedAt = useRef(Date.now())
  const planRef = useRef(null)
  const wereGray = useRef(null) // BEH-18: were games waiting when this set began?
  if (wereGray.current === null) wereGray.current = anyGray(app)
  const later = useTimeout()
  const { shaking, tapGray } = useGrayTap(t, locale)
  usePlayClock(id)
  useEffect(() => {
    onMidSet(true)
    return () => onMidSet(false)
  }, [onMidSet])
  useEffect(() => hush, []) // leaving a game stops what it was saying
  // read the level through a ref: a level change after onDone must not re-run
  // the round setup below (repeat greet, lost tweak, second LLM request)
  const levelRef = useRef(level)
  levelRef.current = level

  // keep an unfinished set when the game closes; a finished one is gone
  useEffect(
    () => () => {
      const set = setRef.current
      if (set.played > 0 && set.played < SET_ROUNDS) openSets.set(id, { ...set, session: sessionStart() })
      else openSets.delete(id)
    },
    [id],
  )

  useEffect(() => {
    startedAt.current = Date.now()
    planRef.current = null
    // scripted greet on the first round; the game waits until it has been
    // spoken (BEH-14), and the round's time counts from when the game appears
    let alive = true
    const sync = quickPlan({ locale, roundNo: round })
    if (sync.greet) {
      setBubble(sync.greet)
      setReady(false)
      // runs once: whichever comes first, the pause after the greet or the
      // GREET_MAX_MS fallback (a second run would restart the round's clock)
      let started = false
      const start = () => {
        if (!alive || started) return
        started = true
        startedAt.current = Date.now()
        setReady(true)
      }
      speak(sync.greet, locale, { onEnd: () => alive && later(start, GREET_PAUSE_MS) })
      later(start, GREET_MAX_MS)
    } else {
      setBubble('')
      setReady(true)
    }
    if (companionWanted()) {
      enrich({ game: id, locale, level: roundLevel(levelRef.current, setRef.current.played + 1) }).then((en) => {
        if (alive) planRef.current = en
      })
    }
    return () => {
      alive = false
    }
  }, [round, id, locale])

  const handleDone = useCallback(
    (ok, meta = {}) => {
      if (skill) {
        recordRound({
          skill,
          ok,
          ms: Date.now() - startedAt.current,
          level: thisRound.current.level,
          taps: meta.taps ?? null,
        })
      } else {
        addStarOnly()
      }
      bumpSessionRound()
      sfx.good()
      // LLM cheer resolves during play (prefetch) — speak it if it arrived
      const en = planRef.current
      if (en && en.cheer) {
        setBubble(en.cheer)
        speak(en.cheer, locale)
      }
      setCelebrate((c) => c + 1)
      const pause = en && en.cheer ? 2000 : 1100
      const set = setRef.current
      set.played += 1
      if (ok) set.clean += 1
      setSetPlayed(set.played)
      noteLearning(id, 'round')
      if (set.played >= SET_ROUNDS) {
        noteLearning(id, 'set')
        const news = wereGray.current && !anyGray(getState()) ? ` ${t.gamesOpen}` : ''
        const change = skill ? finishSet(skill, set.clean) : 0
        later(() => {
          const line = `${t.setDone}${change > 0 ? ` ${t.levelUp}` : ''}${news}`
          setFinished({ change })
          setBubble(line)
          speak(line, locale)
          later(() => {
            if (windDownDue()) onMidSet(false)
          }, NAP_WAIT_MS)
        }, pause)
        return
      }
      later(() => {
        setRound((r) => r + 1)
      }, pause)
    },
    [id, skill, locale, later, t, onMidSet],
  )

  function nextSet() {
    sfx.tap()
    if (windDownDue()) {
      onMidSet(false)
      return
    }
    setRef.current = { played: 0, clean: 0 }
    wereGray.current = anyGray(getState())
    setSetPlayed(0)
    setFinished(null)
    setBubble('')
    setRound((r) => r + 1)
  }

  const gray = isGray(app, id) // the open time ran out during the set (BEH-18)
  // CMP-07: a tweak is for the next round, so never for the first one, even
  // when it arrives during the greet
  const override = round > 0 && planRef.current ? planRef.current.tweak : null

  return (
    <div className="activity">
      <div className="activity-top">
        <button className="round-btn" onClick={() => { sfx.tap(); onExit() }} aria-label={t.back}>
          <Icon name="arrowLeft" size={28} />
        </button>
        <span className="set-progress">
          {skill ? <LevelPath level={level} /> : null}
          <SetDots played={setPlayed} total={SET_ROUNDS} />
        </span>
      </div>
      <div className="companion">
        <Dragon size={54} />
        {bubble ? (
          <span className="bubble">
            <SpokenLine text={bubble} locale={locale} />
          </span>
        ) : null}
      </div>
      {finished ? (
        <div className="game set-done">
          <Dragon size={150} />
          {skill ? <LevelPath level={level} big up={finished.change > 0} /> : null}
          <div className="set-done-actions">
            <button className="round-btn big" onClick={() => { sfx.tap(); onExit() }} aria-label={t.back}>
              <Icon name="arrowLeft" size={40} />
            </button>
            <button
              className={`play-btn ${gray ? 'gray' : ''} ${shaking === id ? 'shake' : ''}`}
              onClick={() => (gray ? tapGray(id) : nextSet())}
              aria-disabled={gray}
              aria-label={t.playAgain}
            >
              <Icon name="play" size={96} />
            </button>
          </div>
        </div>
      ) : ready ? (
        <Game key={round} locale={locale} t={t} level={thisRound.current.level} override={override} played={setPlayed} onDone={handleDone} />
      ) : (
        <div className="game" />
      )}
      <Confetti burstKey={celebrate ? `c${celebrate}` : ''} />
    </div>
  )
}
