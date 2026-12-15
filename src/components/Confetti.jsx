import { useMemo } from 'react'

const COLORS = ['#e5484d', '#3b82f6', '#f0b429', '#22c55e', '#8b5cf6', '#ec4899']

export default function Confetti({ burstKey }) {
  const bits = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.25,
        color: COLORS[i % COLORS.length],
        rot: Math.random() * 360 - 180,
      })),
    // regenerate on every burst
    [burstKey],
  )
  if (!burstKey) return null
  return (
    <div className="confetti" key={burstKey} aria-hidden="true">
      {bits.map((b, i) => (
        <i
          key={i}
          style={{
            left: `${b.left}%`,
            background: b.color,
            animationDelay: `${b.delay}s`,
            transform: `rotate(${b.rot}deg)`,
          }}
        />
      ))}
    </div>
  )
}
