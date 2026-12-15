// Skill map: every scored game feeds exactly one skill. Mastery is computed
// locally from play performance — no quizzes, no test pages anywhere.

export const PILLARS = ['reading', 'math', 'thinking', 'creative']

export const SKILLS = {
  'read.letter': { pillar: 'reading', game: 'letter-sounds' },
  'read.word': { pillar: 'reading', game: 'word-builder' },
  'math.count': { pillar: 'math', game: 'count-feed' },
  'math.moreless': { pillar: 'math', game: 'more-less' },
  'think.pattern': { pillar: 'thinking', game: 'pattern-beads' },
  'think.odd': { pillar: 'thinking', game: 'odd-one-out' },
}

// success rate over the last attempts of a skill; null when never played
export function masteryFor(attempts, skill) {
  const last = attempts.filter((a) => a.skill === skill).slice(-8)
  if (!last.length) return null
  return last.reduce((s, a) => s + (a.ok ? 1 : 0), 0) / last.length
}

export function bandOf(m) {
  if (m == null) return null
  if (m >= 0.8) return 'secure'
  if (m >= 0.5) return 'growing'
  return 'building'
}
