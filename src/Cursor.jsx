import { useEffect, useRef } from 'react'
import { gsap, useReducedMotion } from './motion.js'

// With a mouse, a small chocolate drop says what the thing under it does.
export default function Cursor() {
  const ref = useRef(null), reduced = useReducedMotion()
  useEffect(() => {
    if (reduced || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const el = ref.current, x = gsap.quickTo(el, 'x', { duration: .35, ease: 'power3' }), y = gsap.quickTo(el, 'y', { duration: .35, ease: 'power3' })
    let label = null
    const move = e => {
      if (e.pointerType !== 'mouse') return
      x(e.clientX); y(e.clientY)
      const hit = e.target.closest?.('a,label,.btn,.count button,.rail button') ? null : e.target.closest?.('[data-cursor]')?.dataset.cursor ?? null
      if (hit !== label) { label = hit; if (hit) el.firstChild.textContent = hit; gsap.to(el.firstChild, { scale: hit ? 1 : 0, rotation: hit ? 0 : -90, duration: .35, ease: hit ? 'back.out(2)' : 'power2.in', overwrite: true }) }
    }
    gsap.set(el.firstChild, { scale: 0 })
    addEventListener('pointermove', move)
    return () => removeEventListener('pointermove', move)
  }, [reduced])
  return <div className="cursor" ref={ref} aria-hidden="true"><span>Drag</span></div>
}
