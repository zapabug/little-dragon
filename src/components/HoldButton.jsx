import { useEffect, useState } from 'react'

// Press-and-hold button: the kid-proof parent gate. Shows a fill bar while
// held; fires onDone only when the full duration elapses.
export default function HoldButton({ onDone, duration = 1600, className = '', children, title }) {
  const [progress, setProgress] = useState(0)
  const [rafId, setRafId] = useState(null)

  function cancel() {
    if (rafId != null) cancelAnimationFrame(rafId)
    setRafId(null)
    setProgress(0)
  }

  function tick(from) {
    const p = Math.min(1, (performance.now() - from) / duration)
    setProgress(p)
    if (p >= 1) {
      setRafId(null)
      onDone()
    } else {
      setRafId(requestAnimationFrame(() => tick(from)))
    }
  }

  function begin() {
    if (rafId != null) return
    setRafId(requestAnimationFrame(() => tick(performance.now())))
  }

  useEffect(() => cancel, []) // stop the animation on unmount

  return (
    <button
      className={`hold-btn ${className}`}
      title={title}
      onPointerDown={begin}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="hold-fill" style={{ width: `${progress * 100}%` }} />
      <span className="hold-label">{children}</span>
    </button>
  )
}
