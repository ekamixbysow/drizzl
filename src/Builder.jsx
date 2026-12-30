import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, useReducedMotion } from './motion.js'
import { STEPS, img } from './data.js'
import Heading from './Heading.jsx'

// Toppings from the photos: x/y are % of the square stage, w its width in %.
const FRUIT = [
  ['berry2', 36.5, 37, 17, -14], ['bigberry', 58, 44, 14.5, 16], ['slice', 47.5, 48, 13.5, 6],
  ['blue2', 30, 53, 7.5, 0], ['blue1', 67, 55, 7.8, 20], ['blue2', 58, 60, 7, -30], ['blue1', 40, 61, 7.4, 10], ['blue2', 48, 30, 6.6, 0]
]
const FINISH = [
  ['curl0', 63, 31, 17, 24], ['curl2', 26, 45, 13, -30], ['curl1', 52, 64, 12, 38],
  ['nut0', 72, 48, 5, 20], ['nut1', 36, 65, 5, 60], ['nut0', 24, 56, 4.6, -40], ['nut1', 62, 66, 4.6, 10], ['nut0', 45, 69, 4.4, 80]
]
// When each step's text takes over, in timeline seconds.
const CUES = [0, .75, 1.9, 2.85, 3.85]
const Bits = ({ list, name }) => list.map(([src, x, y, w, r], i) => (
  <div key={i} className="bit" style={{ left: x + '%', top: y + '%', width: w + '%', transform: `translate(-50%,-50%) rotate(${r}deg)` }}>
    <img className={name} src={img(src)} alt="" draggable="false" />
  </div>
))

export default function Builder() {
  const root = useRef(null), [step, setStep] = useState(0), reduced = useReducedMotion()

  useLayoutEffect(() => {
    if (reduced) { setStep(STEPS.length - 1); return }
    const ctx = gsap.context(() => {
      const sauce = { r: 0 }, el = root.current.querySelector('.sauce')
      const mask = () => { const m = `radial-gradient(circle at 50% 46%, #000 ${sauce.r - 5}%, transparent ${sauce.r}%)`; el.style.maskImage = m; el.style.webkitMaskImage = m }
      mask()
      gsap.set('.stream', { scaleY: 0, transformOrigin: '50% 0' })
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: .5,
          onUpdate: s => { const t = s.progress * s.animation.duration(); setStep(CUES.filter(c => t >= c).length - 1) }
        }
      })
        .from('.base', { yPercent: -7, rotation: -5, duration: .7 }, 0)
        .to('.stream', { scaleY: 1, duration: .25 }, .75)
        .to(sauce, { r: 62, duration: .85, onUpdate: mask }, .95)
        .to('.stream', { scaleY: 0, transformOrigin: '50% 100%', duration: .25 }, 1.55)
        .from('.cream', { yPercent: -95, duration: .6, ease: 'power2.in' }, 1.95)
        .from('.cream', { autoAlpha: 0, duration: .12 }, 1.95)
        .to('.cream', { scaleY: .86, scaleX: 1.06, transformOrigin: '50% 60%', duration: .1, ease: 'power1.out' }, 2.55)
        .to('.cream', { scaleY: 1, scaleX: 1, duration: .16, ease: 'back.out(3)' }, 2.65)
        .from('.fruit', { y: i => -700 - i * 40, x: i => (i % 2 ? 1 : -1) * (80 + i * 22), rotation: i => (i % 2 ? 1 : -1) * 220, duration: .55, stagger: .055, ease: 'power2.in' }, 2.9)
        .from('.fruit', { autoAlpha: 0, duration: .08, stagger: .055 }, 2.9)
        .from('.finish', { y: i => -680 - i * 30, x: i => (i % 2 ? -1 : 1) * (120 + i * 20), rotation: i => (i % 2 ? -1 : 1) * 300, duration: .5, stagger: .045, ease: 'power2.in' }, 3.9)
        .from('.finish', { autoAlpha: 0, duration: .08, stagger: .045 }, 3.9)
        .to('.plate', { rotation: 4, scale: 1.05, duration: .35, ease: 'power2.inOut' }, 4.65)
        .to({}, { duration: .2 })
    }, root)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section className={'build' + (reduced ? ' still' : '')} id="build" ref={root}>
      <div className="pin">
        <div className="plate" role="img" aria-label="A Belgian waffle topped with chocolate, cream, strawberries, blueberries, chocolate curls and pistachio">
          <div className="ground" />
          <img className="layer base" src={img('waffle')} alt="" />
          <img className="layer sauce" src={img('sauce')} alt="" />
          <div className="stream"><i /></div>
          <img className="layer cream" src={img('cream')} alt="" />
          <Bits list={FRUIT} name="fruit" />
          <Bits list={FINISH} name="finish" />
        </div>
        <div className="steps">
          <Heading>Built while you watch</Heading>
          <ol>
            {STEPS.map(([t, d], i) => (
              <li key={t} className={i === step ? 'on' : i < step ? 'done' : ''}><h3>{t}</h3><p>{d}</p></li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
