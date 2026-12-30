import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, useReducedMotion, preload } from './motion.js'
import { createPour } from './pour.js'
import { FLAVOURS, SLOTS, img } from './data.js'

const N = FLAVOURS.length
const POUR = 1.3 // seconds, start to finish
const REST = 3.2 // seconds each dessert stays before the next one pours in
const wrap = i => (i % N + N) % N

// Lettering that always fills the width, whatever the word.
function Word({ flavour }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    const fit = () => {
      const { clientWidth: W, clientHeight: H } = el
      const phone = W / innerHeight < .8
      el.classList.toggle('two', phone)
      el.style.fontSize = '100px'
      const lines = [...el.children]
      const widest = phone ? Math.max(...lines.map(l => l.offsetWidth)) : lines.reduce((s, l) => s + l.offsetWidth, 0)
      el.style.fontSize = Math.min(100 * W * (phone ? .97 : .95) / widest, H * (phone ? .30 : .62)) + 'px'
    }
    fit()
    document.fonts?.ready.then(fit)
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [flavour])
  return (
    <div className="word" ref={ref} style={{ color: flavour.letters }}>
      {flavour.split.map(part => <span key={part}>{[...part].map((c, i) => <b key={i} className="letter">{c}</b>)}</span>)}
    </div>
  )
}

function Scene({ flavour, innerRef, hidden, eager }) {
  const piece = (slot, i) => (
    <div key={i} className="slot" data-front={slot.z > 1 ? '' : undefined}
      style={{ '--x': slot.x + '%', '--y': slot.y + '%', '--mx': slot.mx + '%', '--my': slot.my + '%', '--s': slot.s, '--z': slot.z, '--r': slot.r + 'deg', filter: slot.blur ? `blur(${slot.blur}px)` : undefined }}>
      <div className="float" style={{ animationDelay: -i * 1.7 + 's', animationDuration: 6 + i * .7 + 's' }}>
        <img className="piece" src={img(flavour.pieces[i])} alt="" draggable="false" />
      </div>
    </div>
  )
  return (
    <div className="scene" ref={innerRef} style={{ background: flavour.bg, visibility: hidden ? 'hidden' : 'visible', zIndex: hidden ? 0 : 1 }} aria-hidden="true">
      <Word flavour={flavour} />
      {SLOTS.map((s, i) => s.z <= 1 && piece(s, i))}
      <div className="stage">
        <div className="shadow"><i /></div>
        <div className="dish"><div className="bob">
          <img src={img(flavour.id)} width={flavour.w} height={flavour.h} alt="" draggable="false" fetchpriority={eager ? 'high' : undefined} />
        </div></div>
      </div>
      {SLOTS.map((s, i) => s.z > 1 && piece(s, i))}
    </div>
  )
}

export default function Hero({ request, onFlavour, open }) {
  const reduced = useReducedMotion()
  const [at, setAt] = useState(0)        // flavour on screen
  const [next, setNext] = useState(null) // { to, dir } while pouring
  const [label, setLabel] = useState(0)  // flavour named in the controls
  const root = useRef(null), canvas = useRef(null), pour = useRef(null)
  const scenes = useRef({}), ring = useRef(null)
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [seen, setSeen] = useState(true), [held, setHeld] = useState(false)
  const state = useRef({ at: 0, busy: false, queued: null })

  // One pour at a time. Input during a pour adds up, then a single pour goes
  // straight to where the visitor ended up, so quick swipes are never lost.
  const step = useCallback(delta => {
    const s = state.current
    if (s.busy) { s.queued = (s.queued ?? 0) + delta; return }
    if (!wrap(delta)) return
    s.busy = true
    const to = wrap(s.at + delta)
    preload(img(FLAVOURS[to].id)).then(() => setNext({ to, dir: Math.sign(delta) }))
  }, [])

  useEffect(() => {
    pour.current = createPour(canvas.current)
    const r = () => pour.current.resize()
    addEventListener('resize', r)
    return () => { removeEventListener('resize', r); pour.current.destroy() }
  }, [])

  // Neighbours first, then everything else once the page is quiet.
  useEffect(() => {
    for (const d of [1, -1]) {
      const f = FLAVOURS[wrap(at + d)]
      preload(img(f.id)); f.pieces.forEach(p => preload(img(p)))
    }
    const t = setTimeout(() => FLAVOURS.forEach(f => preload(img(f.id))), 2500)
    return () => clearTimeout(t)
  }, [at])

  // Autoplay: the ring fills, then the next flavour pours in. It waits while a
  // finger is down, a pour is running or the hero is off screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.intersectionRatio > .5), { threshold: [0, .5, .51, 1] })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!open || !playing || !seen || held || next) return
    const tw = gsap.fromTo(ring.current, { strokeDashoffset: 100 }, {
      strokeDashoffset: 0, duration: REST, ease: 'none',
      onComplete: () => { if (document.querySelector('dialog[open]')) tw.restart(); else step(1) }
    })
    return () => tw.kill()
  }, [open, playing, seen, held, next, at, step])

  // The first dessert flips in as the opening chocolate clears.
  useLayoutEffect(() => {
    if (!open || reduced) return
    const q = gsap.utils.selector(root), H = root.current.clientHeight
    const ctx = gsap.context(() => {
      gsap.from(q('.dish'), { y: H * .5, rotationY: -160, rotation: -18, scale: .6, transformPerspective: 1200, duration: 1.1, ease: 'back.out(1.2)' })
      gsap.from(q('.shadow'), { scale: .2, autoAlpha: 0, duration: 1 })
      gsap.from(q('.letter'), { rotationX: -115, yPercent: 50, transformPerspective: 700, transformOrigin: '50% 100%', duration: .8, stagger: .045, ease: 'back.out(1.7)' })
      gsap.from(q('.piece'), { y: () => gsap.utils.random(-1, 1) * H * .6, rotation: () => gsap.utils.random(-260, 260), scale: 0, duration: 1, stagger: .04, ease: 'back.out(1.3)' })
      gsap.fromTo(q('.hud > *, .rail li'), { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .6, stagger: .06, delay: .35, ease: 'back.out(1.5)', clearProps: 'all' })
    }, root)
    return () => ctx.kill()
  }, [open]) // eslint-disable-line

  useEffect(() => { onFlavour(FLAVOURS[label]) }, [label, onFlavour])

  const goTo = useCallback(index => {
    const s = state.current
    let d = index - s.at
    if (d > N / 2) d -= N
    if (d < -N / 2) d += N
    if (s.busy) s.queued = null
    step(d)
  }, [step])
  // Another part of the page asked for a flavour.
  useEffect(() => { if (request) goTo(request.index) }, [request, goTo])

  useLayoutEffect(() => {
    if (!next) return
    const { to, dir } = next, p = pour.current, c = canvas.current
    const out = scenes.current[FLAVOURS[state.current.at].id], inn = scenes.current[FLAVOURS[to].id]
    const s = -dir // the way everything travels
    const W = root.current.clientWidth, H = root.current.clientHeight, reach = Math.max(W, H * .8)
    const o = gsap.utils.selector(out), n = gsap.utils.selector(inn)
    const finish = () => {
      c.style.visibility = 'hidden'
      state.current.at = to
      setAt(to); setNext(null)
      state.current.busy = false
      const q = state.current.queued
      state.current.queued = null
      if (q) requestAnimationFrame(() => step(q))
    }
    const swap = () => { inn.style.visibility = 'visible'; inn.style.zIndex = 2; out.style.visibility = 'hidden'; setLabel(to) }
    const tl = gsap.timeline({ onComplete: finish })

    if (reduced) { // a plain cross-fade
      inn.style.visibility = 'visible'; inn.style.zIndex = 2
      tl.fromTo(inn, { autoAlpha: 0 }, { autoAlpha: 1, duration: .25, ease: 'none', onStart: () => setLabel(to), onComplete: () => { out.style.visibility = 'hidden' } })
      return () => tl.kill()
    }

    const rnd = gsap.utils.random
    p.resize(); Object.assign(p, { lead: 0, trail: 0, dir }); p.draw()
    c.style.visibility = 'visible'
    tl.to(p, { lead: 1, duration: .58, ease: 'sine.inOut' }, .04)
      .to(p, { trail: 1, duration: .68, ease: 'sine.inOut' }, .6)
      .eventCallback('onUpdate', p.draw)

    // Out: along a rising, then falling curve, just ahead of the chocolate.
    tl.to(o('.dish'), { motionPath: { path: [{ x: s * W * .3, y: -H * .13 }, { x: s * reach * 1.05, y: H * .22 }], curviness: 1.4 }, rotation: s * 34, rotationY: s * 75, transformPerspective: 1300, duration: .6, ease: 'power2.in' }, 0)
      .to(o('.shadow'), { x: s * reach, scale: .5, autoAlpha: 0, duration: .5, ease: 'power2.in' }, 0)
      .to(o('.letter'), { x: s * W * .14, rotationX: 100, transformPerspective: 700, duration: .6, ease: 'power2.in', stagger: { each: .012, from: s < 0 ? 'start' : 'end' } }, 0)
    o('.piece').forEach(el => tl.to(el, { x: s * rnd(.25, .8) * reach, y: rnd(-.5, .5) * H, rotation: '+=' + rnd(-300, 300), scale: rnd(.7, 1.5), duration: rnd(.45, .62), ease: 'power2.in' }, 0))

    tl.call(swap, null, .62)

    // In: the same curve, arriving from the other side as the chocolate recedes.
    tl.fromTo(n('.dish'), { x: -s * reach * .8, y: H * .2, rotation: -s * 24, rotationY: -s * 200, transformPerspective: 1300, scale: .7 },
      { motionPath: { path: [{ x: -s * W * .22, y: -H * .09 }, { x: 0, y: 0 }], curviness: 1.4 }, rotation: 0, rotationY: 0, scale: 1, duration: .7, ease: 'power3.out' }, .6)
      .fromTo(n('.shadow'), { x: -s * reach * .6, scale: .5, autoAlpha: 0 }, { x: 0, scale: 1, autoAlpha: 1, duration: .7, ease: 'power3.out' }, .6)
      .fromTo(n('.letter'), { x: -s * W * .16, rotationX: -120, transformPerspective: 700, transformOrigin: '50% 100%' }, { x: 0, rotationX: 0, duration: .55, ease: 'back.out(1.5)', stagger: { amount: .13, from: s < 0 ? 'start' : 'end' } }, .62)
    n('.piece').forEach(el => tl.fromTo(el, { x: -s * rnd(.2, .7) * reach, y: rnd(-.45, .45) * H, rotation: rnd(-260, 260), scale: .4 },
      { x: 0, y: 0, rotation: 0, scale: 1, duration: rnd(.56, .68), ease: 'back.out(1.2)' }, .62))
    return () => tl.kill()
  }, [next]) // eslint-disable-line

  // The scene that stays is reset after React drops the old one.
  useLayoutEffect(() => {
    const el = scenes.current[FLAVOURS[at].id]
    el.style.visibility = 'visible'; el.style.zIndex = 1; el.style.opacity = 1
  }, [at])

  // Swipe, sideways trackpad scroll, arrow keys, and pointer parallax.
  useEffect(() => {
    const el = root.current
    let id = null, x0 = 0, y0 = 0, t0 = 0, dx = 0, active = false, lastWheel = 0
    const dish = () => scenes.current[FLAVOURS[state.current.at].id]?.querySelector('.dish')
    const back = () => { const d = dish(); if (d && !state.current.busy) gsap.to(d, { x: 0, y: 0, rotation: 0, duration: .5, ease: 'back.out(2)' }) }
    const down = e => {
      if (e.target.closest('a,button') || (e.pointerType === 'mouse' && e.button)) return
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp; dx = 0; active = false; setHeld(true)
    }
    const move = e => {
      if (e.pointerType === 'mouse' && !reduced) {
        el.style.setProperty('--px', (e.clientX / el.clientWidth - .5).toFixed(3))
        el.style.setProperty('--py', (e.clientY / el.clientHeight - .5).toFixed(3))
      }
      if (e.pointerId !== id) return
      dx = e.clientX - x0
      if (!active && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - y0)) { active = true; el.setPointerCapture(id) }
      if (active && !state.current.busy && !reduced) gsap.set(dish(), { x: dx * .5, y: -Math.abs(dx) * .1, rotation: dx * .03 })
    }
    const up = e => {
      if (e.pointerId !== id) return
      id = null; setHeld(false)
      if (!active) return
      const fast = Math.abs(dx) / Math.max(1, e.timeStamp - t0) > .35
      if (e.type === 'pointerup' && (Math.abs(dx) > 56 || (fast && Math.abs(dx) > 18))) step(dx < 0 ? 1 : -1)
      else back()
    }
    const wheel = e => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.4) return
      e.preventDefault()
      const gap = e.timeStamp - lastWheel
      lastWheel = e.timeStamp
      if (gap > 160 && Math.abs(e.deltaX) > 4) step(e.deltaX > 0 ? 1 : -1)
    }
    const key = e => {
      if (document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented || e.repeat) return
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
      if (!d || el.getBoundingClientRect().bottom < innerHeight * .5) return
      e.preventDefault(); step(d)
    }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false }); addEventListener('keydown', key)
    return () => {
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel); removeEventListener('keydown', key)
    }
  }, [step, reduced])

  const f = FLAVOURS[label]
  const shown = next ? [at, next.to] : [at]
  return (
    <section className="hero" ref={root} id="top" data-cursor="Drag" aria-roledescription="carousel" aria-label="Flavours">
      <h1 className="sr">DRIZZL Belgian waffles and chocolate bowls</h1>
      {shown.map(i => (
        <Scene key={FLAVOURS[i].id} flavour={FLAVOURS[i]} hidden={i !== at} eager={i === 0}
          innerRef={el => { if (el) scenes.current[FLAVOURS[i].id] = el; else delete scenes.current[FLAVOURS[i].id] }} />
      ))}
      <canvas ref={canvas} className="pour" aria-hidden="true" />
      <div className="hud">
        <div className="about" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
          <h2 key={f.id}>{f.name}</h2>
          <p key={f.line}>{f.line}</p>
        </div>
        <a className="btn" href="#menu">Explore Menu</a>
        <div className="count">
          <span aria-label={`Flavour ${label + 1} of ${N}`}><b key={label}>{label + 1}</b>/{N}</span>
          <button type="button" className="play" aria-label={playing ? 'Pause the flavours' : 'Play the flavours'} onClick={() => setPlaying(p => !p)}>
            <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
              <circle cx="32" cy="32" r="28" className="track" /><circle ref={ring} cx="32" cy="32" r="28" pathLength="100" className="fill" />
              {playing ? <path d="M26 23v18M38 23v18" className="bars" /> : <path d="M27 21.5v21l17-10.5z" className="tri" />}
            </svg>
          </button>
        </div>
      </div>
      <ul className="rail" aria-label="Choose a flavour">
        {FLAVOURS.map((x, i) => <li key={x.id}><button type="button" aria-label={x.name} aria-current={i === label ? 'true' : undefined} onClick={() => goTo(i)}><img src={img(x.id)} alt="" loading="lazy" /></button></li>)}
      </ul>
    </section>
  )
}
