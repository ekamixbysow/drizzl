import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, useReducedMotion } from './motion.js'
import Heading from './Heading.jsx'
import { FLAVOURS, img } from './data.js'

const N = FLAVOURS.length, SLICE = 360 / N
const wrap = i => (i % N + N) % N

export default function Wheel({ onPour }) {
  const zone = useRef(null), disc = useRef(null), items = useRef([]), panel = useRef(null)
  const rot = useRef({ a: 0, target: 0 }), dragged = useRef(false)
  const [front, setFront] = useState(0), [open, setOpen] = useState(false)
  const reduced = useReducedMotion()

  const draw = useCallback(() => {
    const W = zone.current.clientWidth
    const R = gsap.utils.clamp(235, 500, W * .4), S = gsap.utils.clamp(225, 400, Math.min(W * .62, R * .86))
    zone.current.style.setProperty('--R', R + 'px'); zone.current.style.setProperty('--S', S + 'px')
    disc.current.style.transform = `translate(-50%,-50%) rotate(${rot.current.a}deg)`
    items.current.forEach((el, i) => {
      const t = (i * SLICE + rot.current.a) * Math.PI / 180, c = Math.cos(t), k = ((c + 1) / 2) ** 1.6
      el.style.transform = `translate(-50%,-50%) translate(${R * Math.sin(t)}px,${-R * c}px) scale(${.48 + .52 * k}) rotate(${Math.sin(t) * 14}deg)`
      el.style.zIndex = Math.round(k * 100)
    })
  }, [])

  const spinTo = useCallback((slot, ease = 'back.out(1.3)') => {
    // `slot` counts slices without wrapping, so the wheel never takes the long way.
    rot.current.target = slot
    setFront(wrap(-slot))
    gsap.to(rot.current, { a: slot * SLICE, duration: reduced ? 0 : .75, ease, overwrite: true, onUpdate: draw, onComplete: draw })
  }, [draw, reduced])

  const bring = i => {
    let d = wrap(-rot.current.target - i)
    if (d > N / 2) d -= N
    spinTo(rot.current.target + d)
  }

  useLayoutEffect(() => {
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(zone.current)
    return () => ro.disconnect()
  }, [draw])

  useEffect(() => {
    const el = zone.current
    let id = null, x0, y0, a0, vx, lx, lt, on
    const down = e => { if (e.pointerType === 'mouse' && e.button) return; id = e.pointerId; x0 = lx = e.clientX; y0 = e.clientY; a0 = rot.current.a; lt = e.timeStamp; vx = 0; on = false; dragged.current = false }
    const move = e => {
      if (e.pointerId !== id) return
      const dx = e.clientX - x0
      if (!on && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(e.clientY - y0)) { on = true; dragged.current = true; el.setPointerCapture(id); el.classList.add('drag'); gsap.killTweensOf(rot.current); a0 = rot.current.a - dx * .16 }
      if (!on) return
      const R = parseFloat(el.style.getPropertyValue('--R'))
      rot.current.a = a0 + dx / R * 57.3
      vx = vx * .6 + .4 * (e.clientX - lx) / Math.max(1, e.timeStamp - lt); lx = e.clientX; lt = e.timeStamp
      draw()
    }
    const up = e => {
      if (e.pointerId !== id) return
      id = null; el.classList.remove('drag')
      if (!on) return
      const R = parseFloat(el.style.getPropertyValue('--R'))
      if (e.timeStamp - lt > 90) vx = 0
      spinTo(Math.round((rot.current.a + gsap.utils.clamp(-150, 150, vx * 190 / R * 57.3)) / SLICE), 'power3.out')
    }
    const evs = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]]
    evs.forEach(([n, f]) => el.addEventListener(n, f))
    return () => evs.forEach(([n, f]) => el.removeEventListener(n, f))
  }, [draw, spinTo])

  // On a phone the list opens below the fold, so bring it up.
  useEffect(() => {
    if (open) panel.current.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
  }, [open, reduced])

  // Ingredients pop in each time the list changes.
  useLayoutEffect(() => {
    if (!open || reduced) return
    const tw = gsap.from(panel.current.querySelectorAll('li'), { rotationY: -120, y: 24, autoAlpha: 0, transformPerspective: 700, duration: .55, stagger: .05, ease: 'back.out(1.8)' })
    return () => tw.revert()
  }, [open, front, reduced])

  // The new flavour's colour opens out from behind the front dessert.
  const wash = useRef(null), sec = useRef(null)
  useLayoutEffect(() => {
    const c = FLAVOURS[front].bg
    if (reduced) { sec.current.style.backgroundColor = c; return }
    wash.current.style.background = c
    const tw = gsap.fromTo(wash.current, { clipPath: 'circle(0% at 50% 42%)' }, { clipPath: 'circle(120% at 50% 42%)', duration: .8, ease: 'power2.inOut', onComplete: () => { sec.current.style.backgroundColor = c } })
    return () => { tw.kill(); sec.current && (sec.current.style.backgroundColor = c) }
  }, [front, reduced])

  // The name and notes turn over with it.
  useLayoutEffect(() => {
    if (reduced) return
    const tw = gsap.from(panel.current.querySelectorAll('.who h3, .who p'), { rotationX: -95, autoAlpha: 0, transformPerspective: 600, transformOrigin: '50% 0', duration: .5, stagger: .07, ease: 'back.out(1.6)' })
    return () => tw.revert()
  }, [front, reduced])

  const f = FLAVOURS[front]
  const keys = e => {
    const d = { ArrowRight: -1, ArrowLeft: 1 }[e.key]
    if (d) { e.preventDefault(); spinTo(rot.current.target + d) }
  }
  return (
    <section className="menu" id="menu" ref={sec}>
      <div className="wash" ref={wash} aria-hidden="true" />
      <Heading>Spin the menu</Heading>
      <p className="hint">Drag the waffle, then tap a dessert to see its ingredients.</p>
      <div className="wheel" data-cursor="Spin" ref={zone} onKeyDown={keys} role="group" aria-label="Dessert menu wheel. Use the left and right arrow keys to spin.">
        <img ref={disc} className="disc" src={img('wheel')} alt="" draggable="false" />
        {FLAVOURS.map((d, i) => (
          <button key={d.id} type="button" className="item" ref={el => { items.current[i] = el }} aria-expanded={open && front === i} aria-controls="ingredients"
            aria-label={`${d.name}, show ingredients`}
            onClick={e => { if (dragged.current && e.detail) { dragged.current = false; return } if (i === front) setOpen(o => !o); else { bring(i); setOpen(true) } }}>
            <img src={img(d.id)} width={d.w} height={d.h} alt="" draggable="false" />
          </button>
        ))}
      </div>
      <div className="sheet" id="ingredients" ref={panel} aria-live="polite">
        <div className="who">
          <h3>{f.name}</h3>
          <p>{f.line}</p>
          <div className="acts">
            <button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? 'Hide ingredients' : 'Show ingredients'}</button>
            <button type="button" className="btn ghost" onClick={() => onPour(front)}>See it poured</button>
          </div>
        </div>
        {open && (
          <ul key={f.id}>
            {f.ingredients.map(([name, src]) => <li key={name}><span><img src={img(src)} alt="" /></span>{name}</li>)}
          </ul>
        )}
      </div>
    </section>
  )
}
