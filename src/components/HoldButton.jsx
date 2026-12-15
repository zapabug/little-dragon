import { useEffect, useRef, useState } from 'react'

// Press-and-hold button: the kid-proof parent gate. Shows a fill bar while
// held; fires onDone only when the full duration elapses. The frame id lives
// in a ref, not in state, so a release always cancels the frame that is
// really pending, even when it lands before React re-renders.
export default function HoldButton({ onDone, duration = 1600, className = '', children, title }) {
  const [progress, setProgress] = useState(0)
  const rafRef = useRef(null)

  function stop() {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
  }

  function cancel() {
    stop()
    setProgress(0)
  }

  function tick(from) {
    const p = Math.min(1, (performance.now() - from) / duration)
    setProgress(p)
    if (p >= 1) {
      rafRef.current = null
      onDone()
    } else {
      rafRef.current = requestAnimationFrame(() => tick(from))
    }
  }

  function begin() {
    if (rafRef.current != null) return
    rafRef.current = requestAnimationFrame(() => tick(performance.now()))
  }

  useEffect(() => stop, []) // stop the animation on unmount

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
