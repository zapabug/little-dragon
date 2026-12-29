// Inline SVG icon set — keeps the app asset-free and crisp at any size.
const svg = (inner, size) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
    {inner}
  </svg>
)

const ART = {
  sun: (s) =>
    svg(
      <g>
        <circle cx="32" cy="32" r="13" fill="#f5a623" />
        {[...Array(8)].map((_, i) => (
          <line
            key={i}
            x1="32"
            y1="10"
            x2="32"
            y2="16"
            stroke="#f5a623"
            strokeWidth="4"
            strokeLinecap="round"
            transform={`rotate(${i * 45} 32 32)`}
          />
        ))}
      </g>,
      s,
    ),
  moon: (s) =>
    svg(<path d="M42 8 A26 26 0 1 0 42 56 A20 20 0 1 1 42 8 Z" fill="#f0c04a" stroke="#d9a520" strokeWidth="2" />, s),
  star: (s) =>
    svg(
      <polygon
        points="32,5 39.5,23 59,23 43.5,35 49.5,54 32,42.5 14.5,54 20.5,35 5,23 24.5,23"
        fill="#f7c948"
        stroke="#dfa418"
        strokeWidth="2"
        strokeLinejoin="round"
      />,
      s,
    ),
  cloudRain: (s) =>
    svg(
      <g>
        <circle cx="22" cy="24" r="11" fill="#9fb4c7" />
        <circle cx="36" cy="18" r="12" fill="#9fb4c7" />
        <circle cx="46" cy="27" r="10" fill="#9fb4c7" />
        <rect x="14" y="26" width="38" height="10" rx="5" fill="#9fb4c7" />
        {[24, 34, 44].map((x) => (
          <line key={x} x1={x} y1="42" x2={x - 3} y2="54" stroke="#4f9be8" strokeWidth="4" strokeLinecap="round" />
        ))}
      </g>,
      s,
    ),
  snow: (s) =>
    svg(
      <g stroke="#7fb2ef" strokeWidth="4" strokeLinecap="round">
        <line x1="32" y1="8" x2="32" y2="56" />
        <line x1="32" y1="8" x2="32" y2="56" transform="rotate(60 32 32)" />
        <line x1="32" y1="8" x2="32" y2="56" transform="rotate(120 32 32)" />
        <circle cx="32" cy="32" r="4" fill="#b6d4f7" stroke="none" />
      </g>,
      s,
    ),
  ball: (s) =>
    svg(
      <g>
        <circle cx="32" cy="32" r="19" fill="#ef5350" stroke="#c62828" strokeWidth="2" />
        <path d="M15 24 Q32 34 49 24" stroke="#fff" strokeWidth="4" fill="none" />
        <path d="M15 40 Q32 30 49 40" stroke="#fff" strokeWidth="4" fill="none" />
      </g>,
      s,
    ),
  house: (s) =>
    svg(
      <g>
        <rect x="14" y="30" width="36" height="24" rx="2" fill="#ffd97d" stroke="#e0a63a" strokeWidth="2" />
        <polygon points="32,8 10,32 54,32" fill="#ef6b5a" stroke="#c94b3c" strokeWidth="2" />
        <rect x="27" y="40" width="10" height="14" rx="2" fill="#a9683a" />
        <rect x="40" y="36" width="7" height="7" rx="1" fill="#bfe3ff" />
      </g>,
      s,
    ),
  cat: (s) =>
    svg(
      <g>
        <polygon points="18,20 22,6 30,16" fill="#f2a444" stroke="#d98a2b" strokeWidth="2" />
        <polygon points="46,20 42,6 34,16" fill="#f2a444" stroke="#d98a2b" strokeWidth="2" />
        <circle cx="32" cy="34" r="18" fill="#f2a444" stroke="#d98a2b" strokeWidth="2" />
        <circle cx="25" cy="31" r="2.6" fill="#3d2c1e" />
        <circle cx="39" cy="31" r="2.6" fill="#3d2c1e" />
        <polygon points="32,36 29.5,40 34.5,40" fill="#e26d5c" />
        <path d="M32 40 Q32 44 28 45 M32 40 Q32 44 36 45" stroke="#3d2c1e" strokeWidth="1.8" fill="none" />
        <line x1="8" y1="34" x2="19" y2="36" stroke="#d98a2b" strokeWidth="2" />
        <line x1="8" y1="42" x2="19" y2="40" stroke="#d98a2b" strokeWidth="2" />
        <line x1="56" y1="34" x2="45" y2="36" stroke="#d98a2b" strokeWidth="2" />
        <line x1="56" y1="42" x2="45" y2="40" stroke="#d98a2b" strokeWidth="2" />
      </g>,
      s,
    ),
  dog: (s) =>
    svg(
      <g>
        <ellipse cx="15" cy="30" rx="7" ry="12" fill="#8d5a2b" />
        <ellipse cx="49" cy="30" rx="7" ry="12" fill="#8d5a2b" />
        <circle cx="32" cy="34" r="18" fill="#c98d4e" stroke="#a06c33" strokeWidth="2" />
        <ellipse cx="32" cy="41" rx="10" ry="8" fill="#ecc48e" />
        <circle cx="32" cy="38" r="3.4" fill="#3d2c1e" />
        <path d="M32 41 L32 45 M32 45 Q28 48 25 46 M32 45 Q36 48 39 46" stroke="#3d2c1e" strokeWidth="1.8" fill="none" />
        <circle cx="25" cy="30" r="2.6" fill="#3d2c1e" />
        <circle cx="39" cy="30" r="2.6" fill="#3d2c1e" />
      </g>,
      s,
    ),
  pig: (s) =>
    svg(
      <g>
        <polygon points="18,18 20,6 30,14" fill="#f5aec6" stroke="#dd8aa8" strokeWidth="2" />
        <polygon points="46,18 44,6 34,14" fill="#f5aec6" stroke="#dd8aa8" strokeWidth="2" />
        <circle cx="32" cy="34" r="18" fill="#f5aec6" stroke="#dd8aa8" strokeWidth="2" />
        <ellipse cx="32" cy="40" rx="9" ry="7" fill="#e88bab" />
        <circle cx="29" cy="40" r="1.8" fill="#b05a7d" />
        <circle cx="35" cy="40" r="1.8" fill="#b05a7d" />
        <circle cx="24" cy="30" r="2.6" fill="#5a2e44" />
        <circle cx="40" cy="30" r="2.6" fill="#5a2e44" />
      </g>,
      s,
    ),
  frog: (s) =>
    svg(
      <g>
        <circle cx="22" cy="16" r="8" fill="#57c163" />
        <circle cx="42" cy="16" r="8" fill="#57c163" />
        <circle cx="22" cy="15" r="3.4" fill="#22301c" />
        <circle cx="42" cy="15" r="3.4" fill="#22301c" />
        <ellipse cx="32" cy="38" rx="20" ry="17" fill="#57c163" stroke="#3d9a4a" strokeWidth="2" />
        <path d="M22 42 Q32 50 42 42" stroke="#2c6b36" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="18" cy="34" r="2.4" fill="#c7ebcb" opacity="0.9" />
        <circle cx="46" cy="34" r="2.4" fill="#c7ebcb" opacity="0.9" />
      </g>,
      s,
    ),
  fish: (s) =>
    svg(
      <g>
        <ellipse cx="28" cy="32" rx="18" ry="12" fill="#4aa3e0" stroke="#2f7cb4" strokeWidth="2" />
        <polygon points="46,32 60,22 60,42" fill="#4aa3e0" stroke="#2f7cb4" strokeWidth="2" />
        <circle cx="19" cy="29" r="2.8" fill="#123c5c" />
        <path d="M26 24 Q30 32 26 40" stroke="#2f7cb4" strokeWidth="2" fill="none" />
      </g>,
      s,
    ),
  duck: (s) =>
    svg(
      <g>
        <ellipse cx="30" cy="40" rx="17" ry="12" fill="#f6d34a" stroke="#dcb52a" strokeWidth="2" />
        <circle cx="44" cy="22" r="10" fill="#f6d34a" stroke="#dcb52a" strokeWidth="2" />
        <polygon points="52,20 62,23 52,26" fill="#ef8f3c" />
        <circle cx="46" cy="19" r="2.2" fill="#4a3a10" />
        <path d="M18 40 Q26 44 34 40" stroke="#dcb52a" strokeWidth="2.5" fill="none" />
      </g>,
      s,
    ),
  kite: (s) =>
    svg(
      <g>
        <polygon points="32,6 50,26 32,44 14,26" fill="#ef6b8a" stroke="#c94a68" strokeWidth="2" />
        <line x1="32" y1="6" x2="32" y2="44" stroke="#fff" strokeWidth="2" opacity="0.7" />
        <line x1="14" y1="26" x2="50" y2="26" stroke="#fff" strokeWidth="2" opacity="0.7" />
        <path d="M32 44 Q26 52 32 58" stroke="#c94a68" strokeWidth="2" fill="none" />
        <circle cx="27" cy="51" r="2.4" fill="#f0b429" />
        <circle cx="33" cy="57" r="2.4" fill="#4aa3e0" />
      </g>,
      s,
    ),
  barrel: (s) =>
    svg(
      <g>
        <path d="M18 10 Q12 32 18 54 H46 Q52 32 46 10 Z" fill="#b9773a" stroke="#8d5a2b" strokeWidth="2" />
        <path d="M26 10 Q23 32 26 54" stroke="#8d5a2b" strokeWidth="1.5" fill="none" opacity="0.6" />
        <path d="M32 10 V54" stroke="#8d5a2b" strokeWidth="1.5" opacity="0.6" />
        <path d="M38 10 Q41 32 38 54" stroke="#8d5a2b" strokeWidth="1.5" fill="none" opacity="0.6" />
        <path d="M16.2 18 Q32 21.5 47.8 18" stroke="#5a6472" strokeWidth="3" fill="none" />
        <path d="M16.2 46 Q32 49.5 47.8 46" stroke="#5a6472" strokeWidth="3" fill="none" />
        <ellipse cx="32" cy="10" rx="14" ry="4" fill="#d39a5c" stroke="#8d5a2b" strokeWidth="2" />
      </g>,
      s,
    ),
  apple: (s) =>
    svg(
      <g>
        <circle cx="32" cy="38" r="17" fill="#e05252" stroke="#b93a3a" strokeWidth="2" />
        <path d="M32 21 Q33 14 38 12" stroke="#7a4a21" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <ellipse cx="41" cy="16" rx="6" ry="3.4" fill="#57a05c" transform="rotate(-24 41 16)" />
        <ellipse cx="25" cy="32" rx="4.5" ry="6.5" fill="#fff" opacity="0.35" />
      </g>,
      s,
    ),
  banana: (s) =>
    svg(
      <g>
        <path d="M12 38 Q30 54 52 32 Q55 42 42 50 Q20 58 10 42 Z" fill="#f6d34a" stroke="#dcb52a" strokeWidth="2" />
        <rect x="9" y="34" width="6" height="6" rx="2" fill="#8d5a2b" />
        <rect x="49" y="28" width="6" height="6" rx="2" fill="#8d5a2b" />
      </g>,
      s,
    ),
  tomato: (s) =>
    svg(
      <g>
        <circle cx="32" cy="38" r="16" fill="#e05252" stroke="#b93a3a" strokeWidth="2" />
        <polygon points="32,24 26,17 31,22 32,14 34,22 39,17" fill="#57a05c" />
        <line x1="32" y1="16" x2="32" y2="10" stroke="#3d7a44" strokeWidth="3" strokeLinecap="round" />
      </g>,
      s,
    ),
  flower: (s) =>
    svg(
      <g>
        <line x1="32" y1="34" x2="32" y2="58" stroke="#57a05c" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="24" cy="46" rx="6" ry="3" fill="#57a05c" transform="rotate(-30 24 46)" />
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx="32" cy="18" r="8" fill="#ef8fb0" transform={`rotate(${a} 32 32)`} />
        ))}
        <circle cx="32" cy="32" r="7" fill="#f0c04a" stroke="#d9a520" strokeWidth="2" />
      </g>,
      s,
    ),
  car: (s) =>
    svg(
      <g>
        <rect x="8" y="30" width="48" height="16" rx="6" fill="#4a90e2" stroke="#2f6cb4" strokeWidth="2" />
        <path d="M18 30 Q20 20 32 20 Q44 20 46 30 Z" fill="#6aa8ec" stroke="#2f6cb4" strokeWidth="2" />
        <circle cx="20" cy="48" r="6" fill="#3a4150" />
        <circle cx="44" cy="48" r="6" fill="#3a4150" />
        <circle cx="20" cy="48" r="2.4" fill="#9aa4b2" />
        <circle cx="44" cy="48" r="2.4" fill="#9aa4b2" />
      </g>,
      s,
    ),
  bus: (s) =>
    svg(
      <g>
        <rect x="6" y="18" width="52" height="28" rx="6" fill="#f0b429" stroke="#cf9014" strokeWidth="2" />
        <rect x="12" y="24" width="10" height="9" rx="2" fill="#cfe8ff" />
        <rect x="27" y="24" width="10" height="9" rx="2" fill="#cfe8ff" />
        <rect x="42" y="24" width="10" height="9" rx="2" fill="#cfe8ff" />
        <circle cx="18" cy="48" r="6" fill="#3a4150" />
        <circle cx="46" cy="48" r="6" fill="#3a4150" />
      </g>,
      s,
    ),
  cup: (s) =>
    svg(
      <g>
        <path d="M20 18 H46 L42 52 H24 Z" fill="#4aa3e0" stroke="#2f7cb4" strokeWidth="2" />
        <path d="M46 24 Q56 28 46 40" stroke="#2f7cb4" strokeWidth="3.5" fill="none" />
        <rect x="18" y="14" width="30" height="6" rx="3" fill="#6cb8e8" />
      </g>,
      s,
    ),
  book: (s) =>
    svg(
      <g>
        <path d="M32 16 Q22 10 8 12 V48 Q22 46 32 52 Z" fill="#fdf6e8" stroke="#c9a15c" strokeWidth="2" />
        <path d="M32 16 Q42 10 56 12 V48 Q42 46 32 52 Z" fill="#f4e8cf" stroke="#c9a15c" strokeWidth="2" />
        <line x1="32" y1="16" x2="32" y2="52" stroke="#c9a15c" strokeWidth="2" />
        <line x1="14" y1="22" x2="26" y2="21" stroke="#d8b06e" strokeWidth="2.5" />
        <line x1="14" y1="30" x2="26" y2="29" stroke="#d8b06e" strokeWidth="2.5" />
        <line x1="38" y1="21" x2="50" y2="22" stroke="#d8b06e" strokeWidth="2.5" />
        <line x1="38" y1="29" x2="50" y2="30" stroke="#d8b06e" strokeWidth="2.5" />
      </g>,
      s,
    ),
  blocks: (s) =>
    svg(
      <g>
        <rect x="10" y="38" width="20" height="16" rx="3" fill="#e05252" stroke="#b93a3a" strokeWidth="2" />
        <rect x="34" y="38" width="20" height="16" rx="3" fill="#4aa3e0" stroke="#2f7cb4" strokeWidth="2" />
        <rect x="22" y="18" width="20" height="16" rx="3" fill="#f0b429" stroke="#cf9014" strokeWidth="2" />
        <circle cx="32" cy="26" r="2.5" fill="#fff" opacity="0.7" />
        <circle cx="20" cy="46" r="2.5" fill="#fff" opacity="0.7" />
        <circle cx="44" cy="46" r="2.5" fill="#fff" opacity="0.7" />
      </g>,
      s,
    ),
  puzzle: (s) =>
    svg(
      <g>
        <rect x="10" y="10" width="20" height="20" rx="4" fill="#ef6b8a" />
        <rect x="34" y="10" width="20" height="20" rx="4" fill="#4aa3e0" />
        <rect x="10" y="34" width="20" height="20" rx="4" fill="#f0b429" />
        <rect x="36" y="36" width="16" height="16" rx="4" fill="#57c163" transform="rotate(12 44 44)" />
      </g>,
      s,
    ),
  beads: (s) =>
    svg(
      <g>
        <line x1="6" y1="32" x2="58" y2="32" stroke="#b08d57" strokeWidth="3" />
        <circle cx="16" cy="32" r="8" fill="#e05252" />
        <circle cx="32" cy="32" r="8" fill="#4aa3e0" />
        <circle cx="48" cy="32" r="8" fill="#e05252" />
      </g>,
      s,
    ),
  glasses: (s) =>
    svg(
      <g stroke="#3a4150" strokeWidth="3.5" fill="rgba(64,120,192,0.25)">
        <circle cx="20" cy="32" r="10" />
        <circle cx="44" cy="32" r="10" />
        <path d="M30 32 H34" fill="none" />
        <path d="M10 30 L4 26" fill="none" />
        <path d="M54 30 L60 26" fill="none" />
      </g>,
      s,
    ),
  umbrella: (s) =>
    svg(
      <g>
        <path d="M8 32 Q32 6 56 32 Z" fill="#e05252" stroke="#b93a3a" strokeWidth="2" />
        <path d="M20 32 Q32 14 44 32" fill="none" stroke="#b93a3a" strokeWidth="1.5" opacity="0.6" />
        <line x1="32" y1="32" x2="32" y2="52" stroke="#7a4a21" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M32 52 Q32 58 27 57" stroke="#7a4a21" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </g>,
      s,
    ),
  scarf: (s) =>
    svg(
      <g>
        <rect x="8" y="24" width="48" height="12" rx="6" fill="#8b5cf6" stroke="#6d3fd1" strokeWidth="2" />
        <rect x="40" y="30" width="11" height="22" rx="5" fill="#7443e0" stroke="#6d3fd1" strokeWidth="2" />
        <line x1="43" y1="52" x2="43" y2="57" stroke="#cbb2f5" strokeWidth="2" />
        <line x1="48" y1="52" x2="48" y2="57" stroke="#cbb2f5" strokeWidth="2" />
      </g>,
      s,
    ),
  plus: (s) =>
    svg(
      <g>
        <circle cx="32" cy="32" r="26" fill="#7cc26b" />
        <path d="M32 18 V46 M18 32 H46" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
      </g>,
      s,
    ),
  minus: (s) =>
    svg(
      <g>
        <circle cx="32" cy="32" r="26" fill="#ef6b8a" />
        <path d="M18 32 H46" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
      </g>,
      s,
    ),
  speaker: (s) =>
    svg(
      <g>
        <polygon points="10,26 20,26 30,16 30,48 20,38 10,38" fill="#5a6472" />
        <path d="M36 24 Q42 32 36 40" stroke="#5a6472" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M42 18 Q52 32 42 46" stroke="#5a6472" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </g>,
      s,
    ),
  arrowLeft: (s) =>
    svg(
      <path
        d="M40 12 L20 32 L40 52"
        stroke="#5a6472"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />,
      s,
    ),
  gear: (s) =>
    svg(
      <g fill="#5a6472">
        {[...Array(8)].map((_, i) => (
          <rect key={i} x="29" y="4" width="6" height="12" rx="2" transform={`rotate(${i * 45} 32 32)`} />
        ))}
        <circle cx="32" cy="32" r="14" />
        <circle cx="32" cy="32" r="6" fill="#fff8ee" />
      </g>,
      s,
    ),
  fullScreen: (s) =>
    svg(
      <path
        d="M10 24V10h14M40 10h14v14M54 40v14H40M24 54H10V40"
        stroke="#5a6472"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />,
      s,
    ),
  chevronDown: (s) =>
    svg(<path d="M12 22l20 20 20-20" stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />, s),
  golf: (s) =>
    svg(
      <g strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="32" cy="52" rx="26" ry="8" fill="#7cc26b" />
        <ellipse cx="36" cy="51" rx="6" ry="2.5" fill="#3e6b36" />
        <path d="M36 50V9" stroke="#8a5a33" strokeWidth="3" />
        <path d="M36 9l18 7-18 8z" fill="#e05252" />
        <circle cx="19" cy="48" r="5.5" fill="#fff" stroke="#d8cfc0" strokeWidth="1.5" />
      </g>,
      s,
    ),
  play: (s) =>
    svg(
      <g>
        <circle cx="32" cy="32" r="27" fill="#7cc26b" stroke="#5aa64e" strokeWidth="3" />
        <polygon points="26,19 47,32 26,45" fill="#fff" strokeLinejoin="round" />
      </g>,
      s,
    ),
  letterTile: (s) =>
    svg(
      <g>
        <rect x="6" y="14" width="52" height="36" rx="8" fill="#fff" stroke="#c9a15c" strokeWidth="3" />
        <text x="32" y="42" textAnchor="middle" fontSize="26" fontWeight="700" fill="#e05252" fontFamily="sans-serif">
          Aa
        </text>
      </g>,
      s,
    ),
}

// Generated pictures (tools/pics, MIS-02) for words, treats and items, one
// WebP per icon name, bundled with the app. A name with a picture shows it;
// `drawn` keeps the SVG art (a screen that must not mix the two styles).
const PIC_FILES = import.meta.glob('../assets/pics/*.webp', { eager: true, query: '?url', import: 'default' })
const PICS = Object.fromEntries(
  Object.entries(PIC_FILES).map(([path, url]) => [path.split('/').pop().replace('.webp', ''), url]),
)

export const picUrl = (name) => PICS[name]

export function Icon({ name, size = 64, className, drawn = false }) {
  const art = ART[name]
  const pic = drawn ? null : PICS[name]
  return (
    <span className={`icon ${className || ''}`} style={{ display: 'inline-flex', lineHeight: 0 }}>
      {pic ? (
        <img className="pic" src={pic} width={size} height={size} alt="" draggable={false} />
      ) : art ? (
        art(size)
      ) : null}
    </span>
  )
}

// a game's picture: its icon, or the one a game a parent added came with
export function GameIcon({ game, size }) {
  if (game.picture) return <img className="game-pic" src={game.picture} width={size} height={size} alt="" draggable={false} />
  return <Icon name={game.icon || 'blocks'} size={size} />
}
