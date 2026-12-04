'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { useScrollProgress } from './hooks'

// One evening, told in five frames. Each frame carries the thing the product did at that minute.
const SCENES = [
  {
    time: '9:42 PM', img: '/vm/student.jpg', video: '/vm/student.mp4', pos: 'object-right',
    alt: 'A student texting on a city bus in the evening',
    line: 'Jordan texts from the bus home.',
    overlay: { kind: 'in', text: 'idk if i can keep doing this, i’m so behind and nobody gets it' },
  },
  {
    time: '9:42 PM', img: '/vm/reply.jpg', pos: 'object-center',
    alt: 'A phone lighting up in a student’s hands',
    line: 'The virtual mentor answers before the next stop.',
    overlay: { kind: 'out', text: 'That sounds really heavy. Thank you for telling me. I’m letting Ms. Rivera know so she can call you tonight.' },
  },
  {
    time: '9:43 PM', img: '/vm/mentor.jpg', video: '/vm/mentor.mp4', once: true, pos: 'object-[38%_50%] md:object-left', paged: true,
    alt: 'A mentor picking up a phone from an office desk',
    line: 'Ms. Rivera’s phone buzzes with the context.',
    overlay: { kind: 'page', title: 'Jordan needs you tonight', text: 'Negative message after 4 quiet days. Match health 41. Topic: school.' },
  },
  {
    time: '9:51 PM', img: '/vm/call.jpg', pos: 'object-center',
    alt: 'A mentor on a phone call by an office window at night',
    line: 'She calls. They talk for twenty minutes.',
    overlay: { kind: 'note', text: 'Call logged · 20 min · follow-up set for tomorrow, 3:30 PM' },
  },
  {
    time: 'Next day, 3:30 PM', img: '/vm/meet.jpg', pos: 'object-center',
    alt: 'A student and a mentor working at a table in daylight',
    line: 'They make a plan for the two classes Jordan is behind in.',
    overlay: { kind: 'health', from: 41, to: 58 },
  },
]

function Overlay({ o, on }) {
  const base = `transition-all duration-700 ${on ? 'translate-y-0 opacity-100 delay-200' : 'translate-y-3 opacity-0'}`
  if (o.kind === 'in' || o.kind === 'out')
    return <div className={`${base} flex max-w-[300px] flex-col`}><div className={`vm-bubble ${o.kind} !max-w-full shadow-2xl`} style={{ animation: 'none' }}>{o.text}</div></div>
  if (o.kind === 'page')
    return (
      <div className={`${base} flex max-w-[320px] items-start gap-3 rounded-2xl bg-white p-4 text-[var(--ink)] shadow-2xl`}>
        <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--coral)] text-white ${on ? 'vm-pulse-ring' : ''}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></svg>
        </div>
        <div className="text-sm"><div className="font-semibold">{o.title}</div><div className="mt-0.5 text-[var(--ink-2)]">{o.text}</div></div>
      </div>
    )
  if (o.kind === 'note')
    return <div className={`${base} vm-mono max-w-[320px] rounded-xl bg-black/55 px-3.5 py-2.5 text-xs text-white backdrop-blur-md`}>{o.text}</div>
  return (
    <div className={`${base} w-[260px] rounded-2xl bg-white p-4 text-[var(--ink)] shadow-2xl`}>
      <div className="flex items-baseline justify-between"><span className="vm-mono text-xs text-[var(--muted)]">match health</span><span className="vm-mono text-2xl font-medium">{on ? o.to : o.from}</span></div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--paper-2)]"><div className="h-full rounded-full bg-[var(--sage)] transition-all duration-[1400ms] delay-300" style={{ width: `${on ? o.to : o.from}%` }} /></div>
    </div>
  )
}

function Clip({ s, on }) {
  const v = useRef(null)
  useEffect(() => {
    const el = v.current
    if (!el) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (on && !still) { if (s.once) el.currentTime = 0; el.play().catch(() => {}) }
    else el.pause()
  }, [on, s.once])
  return <video ref={v} src={s.video} poster={s.img} muted loop={!s.once} playsInline preload="none" aria-label={s.alt} className={`h-full w-full object-cover ${s.pos}`} />
}

export default function Film() {
  const [ref, p] = useScrollProgress()
  const n = SCENES.length
  const pos = Math.min(n - 0.001, p * n)
  const active = Math.floor(pos)
  const within = pos - active
  const [still, setStill] = useState(true)
  useEffect(() => setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches), [])
  // Foreground layers travel further than the picture, so the caption and card sit in front of it.
  const lift = (k) => (still ? undefined : { transform: `translate3d(0, ${(0.5 - within) * k}px, 0)` })

  return (
    <section ref={ref} aria-label="One evening with GoMentor" className="relative bg-[var(--night)] text-white" style={{ height: `${n * 85 + 40}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        {SCENES.map((s, i) => {
          const on = i === active
          return (
            <div key={s.img} aria-hidden={!on} className={`absolute inset-0 transition-opacity duration-700 ${on ? 'opacity-100' : 'opacity-0'}`}>
              <div className="h-full w-full will-change-transform" style={{ transform: still ? 'scale(1.04)' : `scale(${1.1 + (on ? within : 0) * 0.05}) translate3d(0, ${((on ? within : 0.5) - 0.5) * -4}%, 0)` }}>
                {s.video ? <Clip s={s} on={on} /> : <Image src={s.img} alt={s.alt} fill sizes="100vw" className={`object-cover ${s.pos}`} />}
              </div>
            </div>
          )
        })}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/40" />

        <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-between px-5 pb-10 pt-24 md:pb-14">
          <p className="text-sm text-white/70">One evening, start to finish</p>

          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="relative min-h-[150px] flex-1 md:min-h-[190px]" style={lift(36)}>
              {SCENES.map((s, i) => (
                <div key={i} aria-hidden={i !== active} className={`absolute inset-x-0 bottom-0 transition-all duration-700 ${i === active ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}>
                  <span className={`vm-mono inline-block rounded-full px-2.5 py-1 text-xs ${s.paged ? 'bg-[var(--coral)]' : 'bg-white/15 backdrop-blur-md'}`}>{s.time}</span>
                  <h2 className="vm-display mt-4 max-w-2xl text-3xl leading-[1.08] sm:text-4xl md:text-6xl">{s.line}</h2>
                </div>
              ))}
            </div>
            <div className="relative h-[150px] w-full md:w-[320px]" style={lift(90)}>
              {SCENES.map((s, i) => (
                <div key={i} aria-hidden={i !== active} className="absolute left-0 top-0 md:bottom-0 md:left-auto md:right-0 md:top-auto"><Overlay o={s.overlay} on={i === active} /></div>
              ))}
            </div>
          </div>

          <div className="absolute right-5 top-1/2 hidden -translate-y-1/2 flex-col gap-2 md:flex" aria-hidden>
            {SCENES.map((_, i) => <span key={i} className={`w-[3px] rounded-full transition-all duration-500 ${i === active ? 'h-8 bg-white' : 'h-3 bg-white/30'}`} />)}
          </div>
        </div>
      </div>
    </section>
  )
}
