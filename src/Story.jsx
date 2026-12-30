import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, useReducedMotion } from './motion.js'
import { STORY, img } from './data.js'
import Heading from './Heading.jsx'

// A dessert box that turns one side per chapter.
export default function Story() {
  const root = useRef(null), reduced = useReducedMotion(), [at, setAt] = useState(0)
  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      const last = STORY.length - 1
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: .6, onUpdate: s => setAt(Math.round(gsap.utils.clamp(0, last, (s.progress * (last + .8) - .4)))) } })
      tl.to({}, { duration: .4 })
      for (let i = 1; i <= last; i++) {
        tl.to('.cube', { rotationY: -90 * i, duration: .7, ease: 'power2.inOut' }, i - .55)
          .to('.cube', { rotationX: i % 2 ? -16 : -8, y: -26, duration: .35, yoyo: true, repeat: 1, ease: 'sine.inOut' }, i - .55)
          .to(root.current, { backgroundColor: STORY[i].bg, duration: .5, ease: 'none' }, i - .45)
      }
      tl.to({}, { duration: .4 }, last + .4)
    }, root)
    return () => ctx.revert()
  }, [reduced])
  return (
    <section className={'story' + (reduced ? ' still' : '')} id="story" ref={root} style={{ backgroundColor: STORY[0].bg }}>
      <div className="room">
        <div className="scene3d" aria-hidden="true"><div className="cube">
          {STORY.map((s, i) => <div className="side" key={i} style={{ '--n': i, background: s.side }}><img src={img(s.img)} alt="" loading="lazy" /></div>)}
          <div className="side" style={{ '--n': 3, background: '#3b170c' }} />
        </div><i className="under" /></div>
        <div className="chapters">
          {STORY.map((s, i) => (
            <article key={s.title} className={i === at ? 'on' : i < at ? 'past' : ''} aria-hidden={!reduced && i !== at}>
              {i ? <h2>{s.title}</h2> : <Heading>{s.title}</Heading>}<p>{s.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
