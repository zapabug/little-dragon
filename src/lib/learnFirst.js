import { getState, setPatch, dayKey } from './store.js'
import { allGames, gameOf } from './games.js'

// Learn first (BEH-18) and the per-game switches (BEH-19). Everything here
// follows what the parent set in the Parent Zone; `app` is the store's state.

export const isOn = (app, id) => !app.gamesOff.includes(id)

export const visibleGames = (app, pillar) =>
  allGames(app).filter((id) => gameOf(app, id).pillar === pillar && isOn(app, id))

const waits = (app, id) => app.learnFirst.games.includes(id)

// a learning game has a skill, is switched on and is not itself waiting
const isLearning = (app, id) => !!gameOf(app, id).skill && isOn(app, id) && !waits(app, id)

// learn first only works with a game that waits and a game that opens it
export function learnFirstWorks(app) {
  const ids = allGames(app)
  return ids.some((id) => isOn(app, id) && waits(app, id)) && ids.some((id) => isLearning(app, id))
}

// when the open games close again; null while they are closed
export function openUntil(app, now = Date.now()) {
  if (app.earnedAt == null) return null
  const { openFor } = app.learnFirst
  let end
  if (openFor === 'day') {
    if (dayKey(app.earnedAt) !== dayKey(now)) return null
    const midnight = new Date(now)
    midnight.setHours(24, 0, 0, 0)
    end = midnight.getTime()
  } else {
    end = app.earnedAt + openFor * 60 * 1000
  }
  return now < end ? end : null
}

export function isGray(app, id) {
  return app.learnFirst.on && waits(app, id) && learnFirstWorks(app) && openUntil(app) == null
}

// some game is waiting now
export const anyGray = (app) => allGames(app).some((id) => isOn(app, id) && isGray(app, id))

// A round or a set of this game ended: that may open the waiting games.
export function noteLearning(id, what) {
  const app = getState()
  if (app.learnFirst.on && what === app.learnFirst.unlock && isLearning(app, id)) setPatch({ earnedAt: Date.now() })
}

// learning time today, toward the next opening
export const learnedToday = (app) => (app.learned.day === dayKey(Date.now()) ? app.learned.ms : 0)

// `ms` more were played in this game: enough learning time opens the waiting games
export function noteLearningTime(id, ms) {
  const app = getState()
  const { on, unlock, minutes } = app.learnFirst
  if (!on || unlock !== 'time' || !isLearning(app, id)) return
  const total = learnedToday(app) + ms
  const enough = total >= minutes * 60 * 1000
  setPatch({
    learned: { day: dayKey(Date.now()), ms: enough ? 0 : total },
    earnedAt: enough ? Date.now() : app.earnedAt,
  })
}
