import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, useReducedMotion } from './motion.js'
import { FLAVOURS, img } from './data.js'
import Heading from './Heading.jsx'
import Drip from './Drip.jsx'

const DropIcon = ({ on }) => <svg viewBox="0 0 12 16" width="13" height="17" className={on ? 'on' : ''}><path d="M6 .8C8 4.6 11 7 11 10.3a5 5 0 0 1-10 0C1 7 4 4.6 6 .8Z" /></svg>

function Card({ f, index }) {
  const [turned, setTurned] = useState(false)
  const turn = useRef(null), tilt = useRef(null), first = useRef(true), reduced = useReducedMotion()
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return }
    const to = turned ? 180 : 0
    if (reduced) gsap.set(turn.current, { rotationY: to })
    else gsap.timeline({ defaults: { overwrite: 'auto' } })
      .to(turn.current, { rotationY: to, duration: .8, ease: 'back.out(1.25)' }, 0)
      .to(turn.current, { z: 90, duration: .3, ease: 'power2.out' }, 0).to(turn.current, { z: 0, duration: .45, ease: 'power2.inOut' }, .3)
  }, [turned, reduced])
  const move = e => {
    if (e.pointerType !== 'mouse' || reduced) return
    const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5
    gsap.to(tilt.current, { rotationY: x * 22, rotationX: -y * 18, duration: .35, overwrite: true })
  }
  const taste = Object.entries(f.taste)
  return (
    <li className="card" style={{ '--c': f.bg }}>
      <div className="deal"><div className="tilt" ref={tilt}>
        <button type="button" className="turn" ref={turn} data-cursor="Flip" aria-pressed={turned} onClick={() => setTurned(t => !t)} onPointerMove={move}
          onPointerLeave={() => gsap.to(tilt.current, { rotationY: 0, rotationX: 0, duration: .6, ease: 'back.out(2)' })}
          aria-label={`${f.name}. ${turned ? taste.map(([k, v]) => `${k} ${v} of 5`).join(', ') : 'Turn over for the taste notes'}`}>
          <span className="face front">
            <span className="num">{index + 1}</span>
            <img src={img(f.id)} width={f.w} height={f.h} alt="" loading="lazy" draggable="false" />
            <strong>{f.name}</strong>
          </span>
          <span className="face notes">
            <strong>{f.name}</strong>
            <span className="line">{f.line}</span>
            {taste.map(([k, v]) => <span className="taste" key={k}><span>{k}</span><span>{[1, 2, 3, 4, 5].map(n => <DropIcon key={n} on={n <= v} />)}</span></span>)}
          </span>
        </button>
        <div className="face cover" aria-hidden="true"><b>DRIZZL</b></div>
      </div></div>
    </li>
  )
}

export default function Deck() {
  const root = useRef(null), reduced = useReducedMotion()
  useLayoutEffect(() => {
    if (reduced) { gsap.set(root.current.querySelectorAll('.cover'), { autoAlpha: 0 }); return () => gsap.set(root.current?.querySelectorAll('.cover') ?? [], { clearProps: 'all' }) }
    const mm = gsap.matchMedia(root)
    const cards = () => gsap.utils.toArray('.card')
    // Room to spare: the pack is dealt across the screen as you scroll.
    mm.add('(min-width: 1000px) and (min-height: 620px)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true } })
      cards().forEach((c, i) => {
        const d = c.querySelector('.deal'), mid = 2.5 - i
        tl.fromTo(d, { x: () => mid * (c.offsetWidth + 18), y: -i * 3, rotation: (i - 2.5) * 3.5, rotationY: 180, scale: 1.12, zIndex: 6 - i },
          { x: () => mid * c.offsetWidth * .52, y: Math.abs(mid) * 16, rotation: -mid * 9, scale: 1, duration: 1 }, 0)
          .to(d, { x: 0, y: Math.abs(mid) * 9 - 10, rotation: -mid * 1.6, duration: 1 }, 1)
          .to(d, { rotationY: 0, duration: .9, ease: 'back.inOut(1.3)' }, 1.45 + i * .17)
          .set(c.querySelector('.cover'), { autoAlpha: 0 }, 2.4 + i * .17)
      })
      tl.to({}, { duration: .7 })
      return () => gsap.set('.cover', { clearProps: 'all' })
    })
    // Phones: each card flips over as it comes up the screen.
    mm.add('(max-width: 999px), (max-height: 619px)', () => {
      cards().forEach((c, i) => {
        gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 82%', once: true }, delay: (i % 2) * .12 })
          .fromTo(c.querySelector('.deal'), { rotationY: 180, rotation: i % 2 ? 9 : -9, y: 70 }, { rotationY: 0, rotation: 0, y: 0, duration: .95, ease: 'back.out(1.3)' })
          .set(c.querySelector('.cover'), { autoAlpha: 0 })
      })
      return () => gsap.set('.cover', { clearProps: 'all' })
    })
    return () => mm.revert()
  }, [reduced])

  return (
    <section className="deck" id="flavours" ref={root}>
      <Drip color="var(--flavour)" height={130} />
      <div className="table">
        <Heading>Six flavours, two sides</Heading>
        <p className="hint">Tap a card to turn it over for the taste notes.</p>
        <ul>{FLAVOURS.map((f, i) => <Card key={f.id} f={f} index={i} />)}</ul>
      </div>
    </section>
  )
}
