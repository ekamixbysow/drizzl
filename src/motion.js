import { useEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin)
export { gsap, ScrollTrigger }

const query = matchMedia('(prefers-reduced-motion: reduce)')
export function useReducedMotion() {
  const [on, set] = useState(query.matches)
  useEffect(() => {
    const f = () => set(query.matches)
    query.addEventListener('change', f)
    return () => query.removeEventListener('change', f)
  }, [])
  return on
}

const cache = new Map()
export function preload(src) {
  if (!cache.has(src)) {
    const i = new Image()
    i.src = src
    cache.set(src, (i.decode ? i.decode() : Promise.resolve()).catch(() => {}))
  }
  return cache.get(src)
}
