import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, useReducedMotion, preload } from './motion.js'
import { SAUCES, TOPPINGS, MAX_TOPPINGS, img } from './data.js'
import Heading from './Heading.jsx'

const START = { sauce: 'chocolate', tops: ['cream', 'strawberry', 'curls'] }
const KEY = 'drizzl-waffle'
function saved() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (SAUCES.some(x => x.id === s.sauce) && Array.isArray(s.tops)) return { sauce: s.sauce, tops: s.tops.filter(t => TOPPINGS.some(x => x.id === t)).slice(0, MAX_TOPPINGS) }
  } catch { /* storage can be unavailable */ }
  return START
}
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1)

// A topping drops in when it is added.
function Topping({ t, reduced }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (reduced) return
    const els = ref.current.querySelectorAll('img')
    const tw = gsap.from(els, { y: -420, rotation: i => (i % 2 ? 1 : -1) * 160, duration: .75, ease: 'bounce.out', stagger: .06 })
    const f = gsap.from(els, { opacity: 0, duration: .12, stagger: .06 })
    return () => { tw.kill(); f.kill() }
  }, [reduced])
  return (
    <div ref={ref} className="tops">
      {t.id === 'cream'
        ? <img className="layer cream" src={img('cream')} alt="" />
        : t.at.map(([src, x, y, w, r], i) => <div key={i} className="bit" style={{ left: x + '%', top: y + '%', width: w + '%', transform: `translate(-50%,-50%) rotate(${r}deg)` }}><img src={img(src)} alt="" /></div>)}
    </div>
  )
}

export default function Mixer() {
  const [{ sauce, tops }, setMix] = useState(saved)
  const [plate, setPlate] = useState(sauce) // the sauce on the waffle, which changes in mid-air
  const [copied, setCopied] = useState('')
  const toss = useRef(null), root = useRef(null), tl = useRef(null), reduced = useReducedMotion()

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ sauce, tops })) } catch { /* fine */ } }, [sauce, tops])
  useEffect(() => { setCopied('') }, [sauce, tops])
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { SAUCES.forEach(s => preload(img(s.img))); io.disconnect() } }, { rootMargin: '100%' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])

  // Flip it like a pancake: up, over (plain side showing), and down with the new sauce.
  const flip = useCallback(next => {
    if (reduced) { setPlate(next); return }
    tl.current?.kill()
    const el = toss.current, up = el.querySelectorAll('.tops'), s = el.querySelector('.sauce')
    gsap.set(up, { autoAlpha: 1 })
    tl.current = gsap.timeline()
      .set(el, { transformPerspective: 1100 })
      .to(el, { scaleY: .93, scaleX: 1.04, duration: .1, ease: 'power1.out' }, 0)
      .to(up, { y: -260, autoAlpha: 0, duration: .24, ease: 'power2.in' }, .06)
      .to(el, { scaleY: 1, scaleX: 1, duration: .12 }, .1)
      .fromTo(el, { rotationX: 0 }, { rotationX: 360, duration: .86, ease: 'power1.inOut' }, .1)
      .to(el, { yPercent: -36, duration: .42, ease: 'power2.out' }, .1)
      .to(el, { yPercent: 0, duration: .44, ease: 'power2.in' }, .52)
      .set(s, { autoAlpha: 0 }, .39).call(setPlate, [next], .42).set(s, { autoAlpha: 1 }, .68)
      .to(el, { scaleY: .92, scaleX: 1.05, duration: .08 }, .96).to(el, { scaleY: 1, scaleX: 1, duration: .3, ease: 'back.out(3)' }, 1.04)
      .fromTo(up, { y: -320 }, { y: 0, duration: .5, ease: 'bounce.out', stagger: .05 }, .98).to(up, { autoAlpha: 1, duration: .1, stagger: .05 }, .98)
  }, [reduced])
  useEffect(() => () => tl.current?.kill(), [])

  const pick = id => { if (id !== sauce) { setMix(m => ({ ...m, sauce: id })); flip(id) } }
  const toggle = id => setMix(m => ({ ...m, tops: m.tops.includes(id) ? m.tops.filter(t => t !== id) : m.tops.length < MAX_TOPPINGS ? [...m.tops, id] : m.tops }))
  const surprise = () => {
    const s = gsap.utils.random(SAUCES.filter(x => x.id !== sauce)).id
    setMix({ sauce: s, tops: gsap.utils.shuffle(TOPPINGS.map(t => t.id)).slice(0, gsap.utils.random(2, MAX_TOPPINGS, 1)) }); flip(s)
  }
  const chosen = TOPPINGS.filter(t => tops.includes(t.id))
  const order = `Belgian waffle with ${SAUCES.find(s => s.id === sauce).name.toLowerCase()} sauce${chosen.length ? ', ' + list(chosen.map(t => t.name.toLowerCase())) : ''}`
  const copy = () => {
    const ok = () => setCopied('Copied'), no = () => setCopied('Select the text to copy it')
    try { navigator.clipboard.writeText(order).then(ok, no) } catch { no() }
  }

  return (
    <section className="make" id="make" ref={root}>
      <div className="plate" role="img" aria-label={order}>
        <div className="ground" />
        <div className="toss" ref={toss}>
          <img className="layer" src={img('waffle')} alt="" loading="lazy" />
          <img className="layer sauce" src={img(SAUCES.find(s => s.id === plate).img)} alt="" loading="lazy" />
          {chosen.map(t => <Topping key={t.id} t={t} reduced={reduced} />)}
        </div>
      </div>
      <div className="mix">
        <Heading>Make it yours</Heading>
        <fieldset>
          <legend>Sauce</legend>
          <div className="sauces">
            {SAUCES.map(s => <label key={s.id} style={{ '--c': s.color }}><input type="radio" id={'sauce-' + s.id} name="sauce" checked={sauce === s.id} onChange={() => pick(s.id)} /><span><i />{s.name}</span></label>)}
          </div>
        </fieldset>
        <fieldset>
          <legend>Toppings <small>{tops.length} of {MAX_TOPPINGS}</small></legend>
          <div className="chips">
            {TOPPINGS.map(t => {
              const has = tops.includes(t.id)
              return <label key={t.id}><input type="checkbox" id={'top-' + t.id} checked={has} disabled={!has && tops.length >= MAX_TOPPINGS} onChange={() => toggle(t.id)} /><span><img src={img(t.thumb)} alt="" loading="lazy" />{t.name}</span></label>
            })}
          </div>
        </fieldset>
        <div className="ticket">
          <p aria-live="polite">{order}</p>
          <div className="acts">
            <button type="button" className="btn" onClick={surprise}>Surprise me</button>
            <button type="button" className="btn ghost" onClick={copy}>{copied || 'Copy my order'}</button>
          </div>
        </div>
      </div>
    </section>
  )
}
