import { useEffect, useRef } from 'react'
import { gsap, useReducedMotion } from './motion.js'
import { FLAVOURS, img } from './data.js'

// Two crossed ribbons that slide against each other with the scroll.
export default function Ribbon() {
  const root = useRef(null), reduced = useReducedMotion()
  useEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      const st = { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: .5 }
      gsap.fromTo('.r1 div', { xPercent: 0 }, { xPercent: -28, ease: 'none', scrollTrigger: st })
      gsap.fromTo('.r2 div', { xPercent: -30 }, { xPercent: -2, ease: 'none', scrollTrigger: st })
    }, root)
    return () => ctx.revert()
  }, [reduced])
  const row = [...FLAVOURS, ...FLAVOURS, ...FLAVOURS]
  return (
    <div className="ribbon" ref={root} aria-hidden="true">
      {['r2', 'r1'].map(r => <div className={r} key={r}><div>{row.map((f, i) => <span key={i}>{f.name}<img src={img(f.pieces[r === 'r1' ? 1 : 3])} alt="" loading="lazy" /></span>)}</div></div>)}
    </div>
  )
}
