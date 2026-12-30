import { useEffect, useRef } from 'react'
import { gsap, useReducedMotion } from './motion.js'

// A heading whose letters flip up, one after another, the first time it is seen.
export default function Heading({ children, as: Tag = 'h2', ...rest }) {
  const ref = useRef(null), reduced = useReducedMotion()
  useEffect(() => {
    if (reduced) return
    const tw = gsap.from(ref.current.querySelectorAll('b'), {
      rotationX: -110, yPercent: 60, autoAlpha: 0, transformOrigin: '50% 100%', duration: .6, stagger: .022, ease: 'back.out(1.7)',
      scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true }
    })
    return () => { tw.scrollTrigger?.kill(); tw.revert() }
  }, [children, reduced])
  return (
    <Tag ref={ref} {...rest} className="flip-text">
      <span className="sr">{children}</span>
      <span aria-hidden="true">{children.split(' ').map((w, i) => <span key={i}><i>{[...w].map((c, k) => <b key={k}>{c}</b>)}</i>{' '}</span>)}</span>
    </Tag>
  )
}
