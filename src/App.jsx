import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useReducedMotion } from './motion.js'
import { FLAVOURS } from './data.js'
import Curtain from './Curtain.jsx'
import Cursor from './Cursor.jsx'
import Nav from './Nav.jsx'
import Hero from './Hero.jsx'
import Deck from './Deck.jsx'
import Ribbon from './Ribbon.jsx'
import Builder from './Builder.jsx'
import Wheel from './Wheel.jsx'
import Mixer from './Mixer.jsx'
import Story from './Story.jsx'
import Drip from './Drip.jsx'
import Heading from './Heading.jsx'

export default function App() {
  const [open, setOpen] = useState(false), [request, setRequest] = useState(null)
  const foot = useRef(null), reduced = useReducedMotion()
  const onOpen = useCallback(() => setOpen(true), [])
  const onFlavour = useCallback(f => {
    document.documentElement.style.setProperty('--flavour', f.bg)
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', f.bg)
  }, [])
  const pour = index => {
    document.getElementById('top').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
    setTimeout(() => setRequest({ index }), reduced ? 0 : 900)
  }

  useEffect(() => {
    const done = () => ScrollTrigger.refresh()
    addEventListener('load', done)
    document.fonts?.ready.then(done)
    if (reduced) return () => removeEventListener('load', done)
    const ctx = gsap.context(() => {
      gsap.from('.mark b', { rotationX: -100, yPercent: 70, transformPerspective: 900, transformOrigin: '50% 100%', stagger: .07, duration: .9, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.mark', start: 'top 92%' } })
    }, foot)
    return () => { ctx.revert(); removeEventListener('load', done) }
  }, [reduced])

  return (
    <>
      <Curtain onOpen={onOpen} />
      <Nav />
      <main>
        <Hero request={request} onFlavour={onFlavour} open={open} />
        <Deck />
        <Ribbon />
        <Builder />
        <Wheel onPour={pour} />
        <Mixer />
        <Story />
      </main>
      <footer ref={foot}>
        <div className="melt">
          <Heading>Hungry yet?</Heading>
          <div className="acts"><a className="btn" href="#menu">Explore Menu</a><a className="btn ghost" href="#make">Make yours</a></div>
          <ul>
            {FLAVOURS.map((f, i) => <li key={f.id}><button type="button" onClick={() => pour(i)}>{f.name}</button></li>)}
          </ul>
        </div>
        <Drip color="#3b170c" height={260} shine="rgba(255,214,190,.38)" />
        <p className="mark" aria-hidden="true">{[...'DRIZZL'].map((c, i) => <b key={i}>{c}</b>)}</p>
        <nav aria-label="Footer"><a href="#top">Back to top</a><a href="#flavours">Flavours</a><a href="#build">Build</a><a href="#menu">Menu</a><a href="#story">Story</a></nav>
      </footer>
      <Cursor />
    </>
  )
}
