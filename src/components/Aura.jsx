import { useEffect, useRef } from 'react'

/**
 * Taskora's aura — a soft pool of light that follows the pointer.
 *
 * Two layers chase the cursor at different rates, so the wide halo trails the bright
 * core and the light reads as having weight rather than being stuck to the mouse.
 *
 * Deliberately runs outside React: no state, no re-renders. The loop only writes two
 * custom properties that feed a `transform`, so the compositor can move the layers
 * without repainting, and it parks itself once the light has caught up.
 */
export default function Aura() {
  const wrapRef = useRef(null)
  const coreRef = useRef(null)
  const haloRef = useRef(null)

  useEffect(() => {
    // A pointer that can hover is required — on touch the light would stick where
    // the last tap landed. Reduced-motion users get the static canvas instead.
    const fine = window.matchMedia('(pointer: fine)')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!fine.matches || calm.matches) return

    const wrap = wrapRef.current
    const core = coreRef.current
    const halo = haloRef.current
    if (!wrap || !core || !halo) return

    // Start centred so the first move eases outward instead of flying in from 0,0.
    let tx = window.innerWidth / 2
    let ty = window.innerHeight / 2
    let cx = tx
    let cy = ty
    let hx = tx
    let hy = ty
    let raf = 0

    const CORE_EASE = 0.2
    const HALO_EASE = 0.075

    const tick = () => {
      cx += (tx - cx) * CORE_EASE
      cy += (ty - cy) * CORE_EASE
      hx += (tx - hx) * HALO_EASE
      hy += (ty - hy) * HALO_EASE

      core.style.setProperty('--x', `${cx.toFixed(1)}px`)
      core.style.setProperty('--y', `${cy.toFixed(1)}px`)
      halo.style.setProperty('--x', `${hx.toFixed(1)}px`)
      halo.style.setProperty('--y', `${hy.toFixed(1)}px`)

      // Keep going only while a layer is still catching up.
      const drift =
        Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(tx - hx) + Math.abs(ty - hy)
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
      <span className="aura-halo" ref={haloRef} />
      <span className="aura-core" ref={coreRef} />
    </div>
  )
}
