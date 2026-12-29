// Game registry: id -> pillar + the one skill it feeds (creative = unscored;
// `name` is its label's key in t.a11y, since it has no skill name). A napplet
// (docs/08) has a `title` instead, the same in every language, and `d`, its name in the public listings.
export const GAMES = {
  'letter-sounds': { pillar: 'reading', skill: 'read.letter', icon: 'letterTile' },
  'word-builder': { pillar: 'reading', skill: 'read.word', icon: 'house' },
  'first-sound': { pillar: 'reading', skill: 'read.first', icon: 'ball' },
  'count-feed': { pillar: 'math', skill: 'math.count', icon: 'apple' },
  'more-less': { pillar: 'math', skill: 'math.moreless', icon: 'star' },
  'add-up': { pillar: 'math', skill: 'math.add', icon: 'plus' },
  'take-away': { pillar: 'math', skill: 'math.sub', icon: 'minus' },
  'pattern-beads': { pillar: 'thinking', skill: 'think.pattern', icon: 'beads' },
  'odd-one-out': { pillar: 'thinking', skill: 'think.odd', icon: 'puzzle' },
  'number-pods': { pillar: 'thinking', skill: null, title: 'Number Pods', d: 'n-7498adb51d7', icon: 'die' },
  'dress-dragon': { pillar: 'creative', skill: null, name: 'dressDragon', icon: 'swimsuit' },
  'duck-duel': { pillar: 'play', skill: null, title: 'Duck Duck Duel', d: 'n-96e9a84a0f2', icon: 'duck' },
  winniegolf: { pillar: 'play', skill: null, title: 'Winnie Golf', d: 'n-2d501957e21', icon: 'golf' },
}

// a built-in game, or one a parent added (NAP-04); `app` is the store's state
export const gameOf = (app, id) => GAMES[id] || { pillar: 'play', skill: null, ...app.added[id] }

export const allGames = (app) => [...Object.keys(GAMES), ...Object.keys(app.added)]

export const isNapplet = (app, id) => !!gameOf(app, id).title

// the game's name in the parent's language (parent screens, screen readers)
export function gameName(t, app, id) {
  const { title, skill, name } = gameOf(app, id)
  return title || (skill ? t.skillNames[skill] : t.a11y[name])
}
