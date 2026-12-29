import { picUrl } from './Icons.jsx'

// The mascot: one SVG dragon with moods. `wearing`: things from dress the
// dragon (GAM-07): clothes are drawn to fit its body, the rest is held.
// held things: picture, x, y, size
const HELD = {
  sunscreen: [-10, 84, 50],
  bucket: [118, 86, 50],
  pinwheel: [-16, 62, 60],
  sailboat: [112, 92, 56],
  kite: [112, -14, 58],
  teddy: [-8, 82, 54],
  torch: [120, 78, 46],
}

export default function Dragon({ mood = 'happy', size = 160, wearing = [] }) {
  const on = (x) => wearing.includes(x)
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" className={`dragon dragon-${mood}`} aria-hidden="true">
      {/* tail */}
      <path d="M122 118 Q148 112 140 90" stroke="#5aa64e" strokeWidth="11" fill="none" strokeLinecap="round" />
      <polygon points="146,84 156,86 148,94" fill="#f4d35e" />
      {on('snowboard') && (
        <g transform="translate(0 -10)">
          <path d="M18 146 Q22 156 40 156 H120 Q138 156 142 146 Q134 151 120 150 H40 Q26 151 18 146 Z" fill="#3b82f6" stroke="#2563c4" strokeWidth="2" />
          <path d="M58 153 H102" stroke="#f97316" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {on('raincoat') && <circle cx="80" cy="56" r="40" fill="#f6c945" stroke="#d9a520" strokeWidth="2" />}
      {/* wings */}
      <ellipse cx="36" cy="88" rx="21" ry="12" fill="#8fd07f" transform="rotate(-24 36 88)" />
      <ellipse cx="124" cy="88" rx="21" ry="12" fill="#8fd07f" transform="rotate(24 124 88)" />
      {/* body */}
      <ellipse cx="80" cy="98" rx="46" ry="42" fill="#6fbf5e" />
      {/* belly */}
      <ellipse cx="80" cy="110" rx="27" ry="24" fill="#d9efc2" />
      {/* clothes on the body, under the head */}
      <clipPath id="dragon-body">
        <ellipse cx="80" cy="98" rx="47" ry="43" />
      </clipPath>
      {on('swimsuit') && (
        <g clipPath="url(#dragon-body)">
          <path d="M56 78 L62 104 Q80 114 98 104 L104 78 L112 78 L128 112 L128 150 L32 150 L32 112 L48 78 Z" fill="#e5484d" />
          <path d="M30 116 Q80 128 130 116 M30 128 Q80 140 130 128" stroke="#ffd97d" strokeWidth="5" fill="none" />
        </g>
      )}
      {on('raincoat') && (
        <g clipPath="url(#dragon-body)">
          <rect x="30" y="54" width="100" height="90" fill="#f6c945" />
          <path d="M80 80 V142" stroke="#d9a520" strokeWidth="3" />
          <path d="M44 118 h20 M96 118 h20" stroke="#d9a520" strokeWidth="3" strokeLinecap="round" />
          {[98, 112, 126].map((y) => (
            <circle key={y} cx="87" cy={y} r="3" fill="#8d5a2b" />
          ))}
        </g>
      )}
      {on('pyjamas') && (
        <g clipPath="url(#dragon-body)">
          <rect x="30" y="54" width="100" height="90" fill="#5b8def" />
          <path d="M80 86 V142" stroke="#3f6fd0" strokeWidth="2.5" />
          <path d="M60 84 L80 100 L100 84" stroke="#dbe7ff" strokeWidth="5" fill="none" strokeLinejoin="round" />
          {[[52, 104], [64, 122], [102, 108], [114, 122], [96, 130], [46, 120]].map(([x, y]) => (
            <path key={`${x}-${y}`} d={`M${x} ${y - 5} l1.6 3.4 3.7 .4 -2.8 2.5 .8 3.7 -3.3 -1.9 -3.3 1.9 .8 -3.7 -2.8 -2.5 3.7 -.4 Z`} fill="#ffd97d" />
          ))}
        </g>
      )}
      {/* head */}
      <circle cx="80" cy="58" r="34" fill="#6fbf5e" />
      {/* horns */}
      <polygon points="56,32 63,14 71,31" fill="#f4d35e" stroke="#dfb93e" strokeWidth="2" />
      <polygon points="89,31 97,14 104,32" fill="#f4d35e" stroke="#dfb93e" strokeWidth="2" />
      {/* eyes */}
      {mood === 'sleepy' ? (
        <g>
          <path d="M58 53 Q66 60 74 53" stroke="#33512a" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M86 53 Q94 60 102 53" stroke="#33512a" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <circle cx="66" cy="52" r="7.5" fill="#fff" />
          <circle cx="94" cy="52" r="7.5" fill="#fff" />
          <circle cx="67.5" cy="53" r="3.6" fill="#22301c" />
          <circle cx="95.5" cy="53" r="3.6" fill="#22301c" />
          <circle cx="69" cy="51" r="1.3" fill="#fff" />
          <circle cx="97" cy="51" r="1.3" fill="#fff" />
        </g>
      )}
      {/* cheeks */}
      <circle cx="57" cy="66" r="5" fill="#f2a09a" opacity="0.75" />
      <circle cx="103" cy="66" r="5" fill="#f2a09a" opacity="0.75" />
      {/* nostrils */}
      <circle cx="74" cy="66" r="2" fill="#4c9040" />
      <circle cx="86" cy="66" r="2" fill="#4c9040" />
      {/* smile */}
      <path d="M69 73 Q80 82 91 73" stroke="#4c9040" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      {/* feet */}
      <ellipse cx="60" cy="137" rx="13" ry="7" fill="#5aa64e" />
      <ellipse cx="100" cy="137" rx="13" ry="7" fill="#5aa64e" />
      {/* the rest of what it wears */}
      {on('sunscreen') && (
        <g stroke="#fff" strokeWidth="4" strokeLinecap="round">
          <path d="M50 63 h12 M51 70 h10 M98 63 h12 M99 70 h10" />
        </g>
      )}
      {on('sunglasses') && (
        <g stroke="#1f4fa8" strokeWidth="3">
          <rect x="53" y="43" width="25" height="19" rx="8" fill="#22344f" />
          <rect x="82" y="43" width="25" height="19" rx="8" fill="#22344f" />
          <path d="M78 50 H82 M53 49 L47 46 M107 49 L113 46" />
          <path d="M59 48 l6 0 M88 48 l6 0" stroke="#9cc3ff" strokeLinecap="round" />
        </g>
      )}
      {on('scarf') && (
        <g fill="#8b5cf6" stroke="#6d3fd1" strokeWidth="2">
          <rect x="94" y="92" width="15" height="32" rx="6" fill="#7443e0" />
          <rect x="44" y="82" width="72" height="16" rx="8" />
        </g>
      )}
      {on('beanie') && (
        <g stroke="#b93a3a" strokeWidth="2">
          <circle cx="80" cy="6" r="8" fill="#fff" stroke="#e3d5d5" />
          <path d="M48 36 Q50 10 80 10 Q110 10 112 36 Z" fill="#e05252" />
          <rect x="44" y="31" width="72" height="11" rx="5.5" fill="#f08080" />
        </g>
      )}
      {on('gloves') && (
        <g fill="#8b5cf6" stroke="#6d3fd1" strokeWidth="2">
          <circle cx="29" cy="83" r="5" />
          <circle cx="19" cy="94" r="11" />
          <circle cx="131" cy="83" r="5" />
          <circle cx="141" cy="94" r="11" />
        </g>
      )}
      {on('boots') && (
        <g fill="#57a05c" stroke="#3d7a44" strokeWidth="2">
          <path d="M50 122 h20 v14 q4 8 -3 9 h-20 q-10 -1 -7 -9 q4 -5 10 -5 Z" />
          <path d="M110 122 h-20 v14 q-4 8 3 9 h20 q10 -1 7 -9 q-4 -5 -10 -5 Z" />
        </g>
      )}
      {on('umbrella') && (
        <g>
          <path d="M126 92 V-6" stroke="#7a4a21" strokeWidth="4" strokeLinecap="round" />
          <path d="M78 6 Q84 -36 126 -38 Q168 -36 174 6 Q162 -4 150 6 Q138 -4 126 6 Q114 -4 102 6 Q90 -4 78 6 Z" fill="#e05252" stroke="#b93a3a" strokeWidth="2" />
        </g>
      )}
      {on('kite') && <path d="M126 90 Q150 66 138 40" stroke="#c94a68" strokeWidth="2" fill="none" />}
      {Object.entries(HELD).map(([x, [left, top, wide]]) =>
        on(x) ? <image key={x} href={picUrl(x)} x={left} y={top} width={wide} height={wide} /> : null,
      )}
      {mood === 'sleepy' && (
        <g fill="#8aa0b8" fontFamily="sans-serif">
          <text x="126" y="30" fontSize="16">z</text>
          <text x="136" y="20" fontSize="12">z</text>
        </g>
      )}
    </svg>
  )
}
