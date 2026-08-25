import { useEffect, useRef } from 'react'

/**
 * Taskora's aura — a single soft pool of light that follows the pointer.
 *
 * Deliberately minimal: one small, gentle layer. It runs outside React (no state,
 * no re-renders) — a rAF loop eases the light toward the cursor by writing --x/--y,
 * which feed a `transform`, so the compositor moves it with no layout or repaint.
 * The loop parks itself once the light has settled.
 */
export default function Aura() {
  const wrapRef = useRef(null)
  const coreRef = useRef(null)

  useEffect(() => {
    // Hover-capable pointer only — on touch the light would stick where the last
    // tap landed. Reduced-motion users get the static canvas instead.
    const fine = window.matchMedia('(pointer: fine)')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!fine.matches || calm.matches) return

    const wrap = wrapRef.current
    const core = coreRef.current
    if (!wrap || !core) return

    // Start centred so the first move eases outward instead of flying in from 0,0.
    let tx = window.innerWidth / 2
    let ty = window.innerHeight / 2
    let cx = tx
    let cy = ty
    let raf = 0
    const EASE = 0.14

    const tick = () => {
      cx += (tx - cx) * EASE
      cy += (ty - cy) * EASE
      core.style.setProperty('--x', `${cx.toFixed(1)}px`)
      core.style.setProperty('--y', `${cy.toFixed(1)}px`)
      const drift = Math.abs(tx - cx) + Math.abs(ty - cy)
      raf = drift > 0.4 ? requestAnimationFrame(tick) : 0
    }

    const onMove = (e) => {
      tx = e.clientX
      ty = e.clientY
      if (!wrap.classList.contains('is-lit')) wrap.classList.add('is-lit')
      if (!raf) raf = requestAnimationFrame(tick)
    }

    // Fade the light out when the pointer leaves the window entirely.
    const onLeave = (e) => {
      if (!e.relatedTarget && !e.toElement) wrap.classList.remove('is-lit')
    }
    const onEnter = () => wrap.classList.add('is-lit')

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('mouseout', onLeave)
    document.addEventListener('mouseover', onEnter)

    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('mouseout', onLeave)
      document.removeEventListener('mouseover', onEnter)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="aura" ref={wrapRef} aria-hidden="true">
      <span className="aura-core" ref={coreRef} />
    </div>
  )
}
