// Game registry: id -> pillar + the one skill it feeds (creative = unscored;
// `name` is its label's key in t.a11y, since it has no skill name).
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
  'dress-dragon': { pillar: 'creative', skill: null, name: 'dressDragon', icon: 'swimsuit' },
}

// the game's name in the parent's language (parent screens, screen readers)
export function gameName(t, id) {
  return GAMES[id].skill ? t.skillNames[GAMES[id].skill] : t.a11y[GAMES[id].name]
}

export function gamesForPillar(pillar) {
  return Object.keys(GAMES).filter((id) => GAMES[id].pillar === pillar)
}
