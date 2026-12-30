import { useEffect, useRef } from 'react'
import { gsap, useReducedMotion } from './motion.js'

// A dripping edge drawn to the width it is given. `t` from 0 to 1 lets the
// drips run as the section scrolls in.
const PATTERN = [[34, .42], [22, .9], [44, .55], [26, .28], [38, 1], [24, .5], [30, .75], [46, .35], [22, .62], [36, .85], [28, .4]]
function path(w, h, t) {
  const top = h * .16, k = Math.max(.72, Math.min(1.25, w / 1100))
  let x = -14 * k, i = 0, d = `M${x} -2V${top}`, shine = ''
  while (x < w + 20) {
    const [dw, len] = PATTERN[i % PATTERN.length], W = dw * k * 1.25, g = (18 + (i * 7) % 26) * k, r = W / 2, a = g / 2
    const y = Math.max(top + r * .4, top + (h - top - r - 4) * len * (.25 + .75 * t))
    d += `V${y}a${r} ${r} 0 0 0 ${W} 0V${top + a}a${a} ${a} 0 0 1 ${g} 0`
    if (y - top > 40) shine += `M${x + W * .28} ${y - Math.min(46, (y - top) * .45)}V${y - 1}`
    x += W + g; i++
  }
  return [d + `V-2Z`, shine]
}
export default function Drip({ color, height = 170, shine = 'rgba(255,255,255,.35)' }) {
  const svg = useRef(null), a = useRef(null), b = useRef(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const s = { t: reduced ? 1 : 0 }
    const draw = () => {
      const [d, l] = path(svg.current.clientWidth, svg.current.clientHeight, s.t)
      a.current.setAttribute('d', d); b.current.setAttribute('d', l)
    }
    const ro = new ResizeObserver(draw)
    ro.observe(svg.current); draw()
    const tw = reduced ? null : gsap.to(s, { t: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: svg.current, start: 'top bottom', end: 'top 15%', scrub: .6 } })
    return () => { ro.disconnect(); tw?.scrollTrigger.kill(); tw?.kill() }
  }, [reduced])
  return (
    <svg ref={svg} className="drip" style={{ height }} aria-hidden="true">
      <path ref={a} style={{ fill: color }} /><path ref={b} fill="none" stroke={shine} strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}
