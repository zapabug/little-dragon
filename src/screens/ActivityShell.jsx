import { useCallback, useEffect, useRef, useState } from 'react'
import { recordRound, adaptLevel, levelFor, addStarOnly, bumpSessionRound, useApp } from '../lib/store.js'
import { dict } from '../lib/i18n.js'
import { sfx, speak, useSpokenText } from '../lib/audio.js'
import { GAMES } from '../lib/games.js'
import { quickPlan, enrich, companionWanted } from '../lib/dragonBrain.js'
import { useTimeout } from '../lib/useTimeout.js'
import { Icon } from '../components/Icons.jsx'
import Dragon from '../components/Dragon.jsx'
import Confetti from '../components/Confetti.jsx'

import LetterSounds from '../games/LetterSounds.jsx'
import WordBuilder from '../games/WordBuilder.jsx'
import CountFeed from '../games/CountFeed.jsx'
import MoreLess from '../games/MoreLess.jsx'
import PatternBeads from '../games/PatternBeads.jsx'
import OddOneOut from '../games/OddOneOut.jsx'
import DressDragon from '../games/DressDragon.jsx'

// BEH-14: the game starts GREET_PAUSE_MS after the greet was spoken, or after
// GREET_MAX_MS if the speech engine never reports the end
const GREET_PAUSE_MS = 800
const GREET_MAX_MS = 4000

const GAME_COMPONENTS = {
  'letter-sounds': LetterSounds,
  'word-builder': WordBuilder,
  'count-feed': CountFeed,
  'more-less': MoreLess,
  'pattern-beads': PatternBeads,
  'odd-one-out': OddOneOut,
  'dress-dragon': DressDragon,
}

// Wraps every mini-game with the shared round loop: record the attempt
// (scored games only), adapt difficulty invisibly, give a star, celebrate,
// then hand over to a freshly generated round. The dragon companion adds a
// spoken greet/cheer bubble and (when the local LLM is on) a validated
// parameter tweak for the next round.
export default function ActivityShell({ id, onExit }) {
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
  const startedAt = useRef(Date.now())
  const planRef = useRef(null)
  const later = useTimeout()
  // read the level through a ref: a level change after onDone must not re-run
  // the round setup below (repeat greet, lost tweak, second LLM request)
  const levelRef = useRef(level)
  levelRef.current = level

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
      const start = () => {
        if (!alive) return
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
      enrich({ game: id, locale, level: levelRef.current }).then((en) => {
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
          level: levelFor(skill),
          taps: meta.taps ?? null,
        })
        adaptLevel(skill)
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
      later(() => {
        setRound((r) => r + 1)
      }, en && en.cheer ? 2000 : 1100)
    },
    [skill, locale, later],
  )

  const override = planRef.current ? planRef.current.tweak : null
  const spoken = useSpokenText()

  return (
    <div className="activity">
      <div className="activity-top">
        <button className="round-btn" onClick={() => { sfx.tap(); onExit() }} aria-label={t.back}>
          <Icon name="arrowLeft" size={28} />
        </button>
      </div>
      <div className="companion">
        <Dragon size={54} />
        {bubble ? <span className={`bubble ${spoken === bubble ? 'speaking' : ''}`}>{bubble}</span> : null}
      </div>
      {ready ? (
        <Game key={round} locale={locale} t={t} level={level} override={override} onDone={handleDone} />
      ) : (
        <div className="game" />
      )}
      <Confetti burstKey={celebrate ? `c${celebrate}` : ''} />
    </div>
  )
}
