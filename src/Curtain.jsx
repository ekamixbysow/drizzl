import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, preload, useReducedMotion } from './motion.js'
import { createPour } from './pour.js'
import { FLAVOURS, img } from './data.js'

const NAMES = { top: 'DRIZZL', flavours: 'Flavours', build: 'Build', menu: 'Menu', make: 'Make yours', story: 'Story' }

function jump(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (location.hash !== '#' + id) location.hash = id
  el.scrollIntoView()
  el.tabIndex = -1
  el.focus({ preventScroll: true })
  ScrollTrigger.update()
}

// The chocolate that opens the site, and that carries you between sections.
export default function Curtain({ onOpen }) {
  const canvas = useRef(null), boot = useRef(null), word = useRef(null), pour = useRef(null)
  const [booted, setBooted] = useState(false), [name, setName] = useState('')
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const p = pour.current = createPour(canvas.current)
    const r = () => p.resize()
    addEventListener('resize', r)
    return () => { removeEventListener('resize', r); p.destroy() }
  }, [])

  // Opening: the logo fills as the first dessert loads, then the chocolate leaves.
  useEffect(() => {
    let live = true, n = 0
    const f = FLAVOURS[0], jobs = [...new Set([f.id, ...f.pieces])].map(x => preload(img(x)))
    if (document.fonts) jobs.push(document.fonts.load('60px Modak').catch(() => {}))
    const level = { p: 0 }
    const show = () => boot.current?.style.setProperty('--p', level.p + '%')
    jobs.forEach(j => j.then(() => { n++; gsap.to(level, { p: 100 * n / jobs.length, duration: .55, overwrite: true, onUpdate: show }) }))
    const wait = ms => new Promise(r => setTimeout(r, ms))
    Promise.race([Promise.all([...jobs, wait(reduced ? 0 : 900)]), wait(6000)]).then(() => {
      if (!live) return
      if (reduced) { setBooted(true); onOpen(); return }
      const p = pour.current, c = canvas.current
      p.resize(); Object.assign(p, { lead: 1, trail: 0, dir: 1 }); p.draw()
      c.style.visibility = 'visible'
      gsap.timeline({ onUpdate: p.draw, onComplete: () => { c.style.visibility = 'hidden'; setBooted(true) } })
        .to(boot.current.querySelectorAll('b'), { rotationX: 100, y: -30, autoAlpha: 0, stagger: .035, duration: .32, ease: 'power2.in' }, .05)
        .set(boot.current, { background: 'transparent' }, .06)
        .to(p, { trail: 1, duration: .95, ease: 'sine.inOut' }, .32)
        .call(onOpen, null, .38)
    })
    return () => { live = false }
  }, []) // eslint-disable-line

  // Every in-page link travels behind a pour.
  useEffect(() => {
    let tl = null
    const click = e => {
      const a = e.target.closest?.('a[href^="#"]')
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
      const id = a.getAttribute('href').slice(1)
      if (!document.getElementById(id)) return
      e.preventDefault()
      if (tl?.isActive()) return
      if (reduced) { jump(id); return }
      const target = document.getElementById(id).getBoundingClientRect().top
      const p = pour.current, c = canvas.current
      setName(NAMES[id] || '')
      p.resize(); Object.assign(p, { lead: 0, trail: 0, dir: target < 0 ? -1 : 1 }); p.draw()
      c.style.visibility = 'visible'
      const letters = () => word.current.querySelectorAll('b')
      tl = gsap.timeline({ onUpdate: p.draw, onComplete: () => { c.style.visibility = 'hidden'; setName('') } })
        .to(p, { lead: 1, duration: .55, ease: 'sine.inOut' }, 0)
        .call(() => gsap.fromTo(letters(), { rotationX: -100, y: 40, autoAlpha: 0 }, { rotationX: 0, y: 0, autoAlpha: 1, duration: .3, stagger: .02, ease: 'back.out(2)' }), null, .36)
        .call(jump, [id], .6)
        .call(() => gsap.to(letters(), { rotationX: 100, y: -40, autoAlpha: 0, duration: .22, stagger: .015, ease: 'power2.in' }), null, .84)
        .to(p, { trail: 1, duration: .62, ease: 'sine.inOut' }, .88)
    }
    document.addEventListener('click', click)
    return () => { document.removeEventListener('click', click); tl?.kill() }
  }, [reduced])

  return (
    <>
      <canvas ref={canvas} className="curtain" aria-hidden="true" />
      <div className="curtain-word" ref={word} aria-hidden="true">{[...name].map((c, i) => <b key={name + i}>{c === ' ' ? '\u00a0' : c}</b>)}</div>
      {!booted && <div className="boot" ref={boot} role="status" aria-label="Loading DRIZZL"><p aria-hidden="true">{[...'DRIZZL'].map((c, i) => <b key={i}>{c}</b>)}</p></div>}
    </>
  )
}
