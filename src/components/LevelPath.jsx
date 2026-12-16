// BEH-16: a skill's level as a path of four stones, lit up to the current
// one (the child never sees a number), and the rounds played in the set.
// Both are decoration for screen readers: the level is never read out as a number.
export default function LevelPath({ level, big = false, up = false }) {
  return (
    <span className={`level-path ${big ? 'big' : ''} ${up ? 'up' : ''}`} aria-hidden="true">
      {[1, 2, 3, 4].map((n) => (
        <i key={n} className={`stone ${n <= level ? 'lit' : ''} ${n === level ? 'here' : ''}`} />
      ))}
    </span>
  )
}

export function SetDots({ played, total }) {
  return (
    <span className="set-dots" aria-hidden="true">
      {[...Array(total)].map((_, i) => (
        <i key={i} className={i < played ? 'on' : ''} />
      ))}
    </span>
  )
}
