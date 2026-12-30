import { useEffect, useRef, useState } from 'react'

const LINKS = [['flavours', 'Flavours'], ['build', 'Build'], ['menu', 'Menu'], ['make', 'Make yours'], ['story', 'Story']]

export default function Nav() {
  const [solid, setSolid] = useState(false), [on, setOn] = useState(null), [open, setOpen] = useState(false)
  const bar = useRef(null), dlg = useRef(null)

  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight
      setSolid(y > innerHeight * .85)
      bar.current.style.setProperty('--read', max > 0 ? y / max : 0)
      let at = null
      for (const [id] of LINKS) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < innerHeight * .5) at = id }
      setOn(at)
    }
    const f = () => { raf ||= requestAnimationFrame(read) }
    read()
    addEventListener('scroll', f, { passive: true }); addEventListener('resize', f)
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', f); removeEventListener('resize', f) }
  }, [])

  useEffect(() => { open ? dlg.current.showModal() : dlg.current.close() }, [open])

  return (
    <>
      <header className={'nav' + (solid ? ' solid' : '')} ref={bar} key={solid ? 'bar' : 'top'}>
        <a className="logo" href="#top" aria-label="DRIZZL, back to top">DRIZZL</a>
        <nav aria-label="Main">
          {LINKS.map(([id, t]) => <a key={id} href={'#' + id} aria-current={on === id ? 'true' : undefined} data-t={t}><span>{t}</span></a>)}
        </nav>
        <button type="button" className="burger" aria-haspopup="dialog" onClick={() => setOpen(true)}><i /><i /><span>Explore</span></button>
      </header>
      <dialog ref={dlg} className="drawer" aria-label="Main menu" onClose={() => setOpen(false)}>
        <ul>
          {LINKS.map(([id, t], i) => <li key={id} style={{ '--i': i }}><a href={'#' + id} onClick={() => setOpen(false)}>{t}</a></li>)}
        </ul>
        <button type="button" className="btn" onClick={() => setOpen(false)}>Close</button>
      </dialog>
    </>
  )
}
