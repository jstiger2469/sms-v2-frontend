'use client'

import { useEffect, useRef, useState } from 'react'

/** Adds .is-in to every .vm-reveal inside the page once it scrolls into view. */
export function useRevealAll() {
  useEffect(() => {
    const els = document.querySelectorAll('.vm-reveal')
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
      { rootMargin: '0px 0px -10% 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

/** 0..1 progress of an element scrolling through the viewport (for sticky scenes). */
export function useScrollProgress() {
  const ref = useRef(null)
  const [p, setP] = useState(0)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const total = r.height - window.innerHeight
      setP(total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf) }
  }, [])
  return [ref, p]
}

/** Animates a number toward target. */
export function useTween(target, ms = 700) {
  const [v, setV] = useState(target)
  const from = useRef(target)
  useEffect(() => {
    const start = performance.now()
    const a = from.current
    let raf
    const step = (t) => {
      const k = Math.min(1, (t - start) / ms)
      const e = 1 - Math.pow(1 - k, 3)
      const val = a + (target - a) * e
      setV(val)
      if (k < 1) raf = requestAnimationFrame(step)
      else from.current = target
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])
  return v
}

/**
 * Scroll parallax + pointer tilt. `data-plx="0.1"` shifts an element by 10% of its distance from the
 * viewport centre; `data-tilt` leans it toward the pointer. Off for reduced motion and touch-only tilt.
 */
export function useParallax() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const layers = [...document.querySelectorAll('[data-plx]')]
    const tilts = [...document.querySelectorAll('[data-tilt]')]
    let raf = 0
    let mx = 0, my = 0
    const update = () => {
      raf = 0
      const mid = window.innerHeight / 2
      for (const el of layers) {
        const r = el.parentElement.getBoundingClientRect()
        if (r.bottom < -200 || r.top > window.innerHeight + 200) continue
        const y = (r.top + r.height / 2 - mid) * Number(el.dataset.plx)
        const d = Number(el.dataset.plxPointer || 0)
        el.style.transform = `translate3d(${(mx * d).toFixed(1)}px, ${(y + my * d).toFixed(1)}px, 0)`
      }
      for (const el of tilts) el.style.transform = `perspective(1200px) rotateY(${(mx * 5).toFixed(2)}deg) rotateX(${(-my * 4).toFixed(2)}deg)`
    }
    const tick = () => { if (!raf) raf = requestAnimationFrame(update) }
    const onMove = (e) => { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; tick() }
    update()
    window.addEventListener('scroll', tick, { passive: true })
    window.addEventListener('resize', tick)
    if (window.matchMedia('(pointer: fine)').matches) window.addEventListener('pointermove', onMove, { passive: true })
    return () => { window.removeEventListener('scroll', tick); window.removeEventListener('resize', tick); window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf) }
  }, [])
}
