import { useCallback, useEffect, useRef } from 'react'

// setTimeout for event handlers, cleared when the component unmounts, so a
// round can never finish (and be recorded) after the child has left the game.
export function useTimeout() {
  const ids = useRef(new Set())

  useEffect(() => {
    const live = ids.current
    return () => {
      live.forEach(clearTimeout)
      live.clear()
    }
  }, [])

  return useCallback((fn, ms) => {
    const id = setTimeout(() => {
      ids.current.delete(id)
      fn()
    }, ms)
    ids.current.add(id)
    return id
  }, [])
}
