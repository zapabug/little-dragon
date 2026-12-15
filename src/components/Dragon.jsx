// The mascot: one SVG dragon with moods and optional dress-up accessories.
export default function Dragon({ mood = 'happy', size = 160, accessory = null }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" className={`dragon dragon-${mood}`} aria-hidden="true">
      {/* tail */}
      <path d="M122 118 Q148 112 140 90" stroke="#5aa64e" strokeWidth="11" fill="none" strokeLinecap="round" />
      <polygon points="146,84 156,86 148,94" fill="#f4d35e" />
      {/* wings */}
      <ellipse cx="36" cy="88" rx="21" ry="12" fill="#8fd07f" transform="rotate(-24 36 88)" />
      <ellipse cx="124" cy="88" rx="21" ry="12" fill="#8fd07f" transform="rotate(24 124 88)" />
      {/* body */}
      <ellipse cx="80" cy="98" rx="46" ry="42" fill="#6fbf5e" />
      {/* belly */}
      <ellipse cx="80" cy="110" rx="27" ry="24" fill="#d9efc2" />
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
      {/* accessories (dress-up game) */}
      {accessory === 'glasses' && (
        <g>
          <circle cx="66" cy="52" r="10.5" fill="rgba(74,144,224,0.3)" stroke="#3a4150" strokeWidth="3" />
          <circle cx="94" cy="52" r="10.5" fill="rgba(74,144,224,0.3)" stroke="#3a4150" strokeWidth="3" />
          <path d="M76.5 52 L83.5 52" stroke="#3a4150" strokeWidth="3" />
        </g>
      )}
      {accessory === 'scarf' && (
        <g>
          <rect x="44" y="84" width="72" height="15" rx="7.5" fill="#8b5cf6" stroke="#6d3fd1" strokeWidth="2" />
          <rect x="94" y="92" width="15" height="28" rx="7" fill="#7443e0" stroke="#6d3fd1" strokeWidth="2" />
        </g>
      )}
      {accessory === 'umbrella' && (
        <g transform="translate(118 34)">
          <path d="M0 20 Q14 -4 28 20 Z" fill="#e05252" stroke="#b93a3a" strokeWidth="2" />
          <line x1="14" y1="20" x2="14" y2="46" stroke="#7a4a21" strokeWidth="3" strokeLinecap="round" />
        </g>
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
