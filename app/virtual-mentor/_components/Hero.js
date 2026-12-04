'use client'

import { useEffect, useState } from 'react'
import { Phone, Typing } from './ui'

const SCRIPT = [
  { from: 'in', text: 'hey, quick q. is the FAFSA thing due this week?' },
  { from: 'out', text: "It's due Friday. Want me to send the 3 steps and ask Ms. Rivera to check yours tomorrow?" },
  { from: 'in', text: 'yes pls. honestly been kind of overwhelmed' },
  { from: 'out', text: "Thanks for telling me. That's a lot at once. I'm letting Ms. Rivera know so she can call you today." },
]

export default function Hero() {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (n > SCRIPT.length) return
    const t = setTimeout(() => setN((x) => x + 1), n === 0 ? 700 : 1700)
    return () => clearTimeout(t)
  }, [n])
  const shown = SCRIPT.slice(0, Math.min(n, SCRIPT.length))
  const typing = n < SCRIPT.length && SCRIPT[n]?.from === 'out' && n > 0

  return (
    <section className="vm-grain relative">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-16 md:grid-cols-[1.15fr_1fr] md:pb-28 md:pt-24">
        <div className="vm-reveal">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white/70 px-3 py-1 text-xs font-medium text-[var(--ink-2)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--sage)]" /> Virtual mentor · human in the loop
          </p>
          <h1 className="vm-display text-[44px] leading-[1.02] text-[var(--ink)] sm:text-6xl md:text-7xl">
            A mentor in every pocket.
            <br />
            <span className="italic text-[var(--sage)]">A person when it matters.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--ink-2)]">
            Students text like they already do. GoMentor&apos;s virtual mentor answers every message, reads how they&apos;re really
            doing, and pages a real mentor or coordinator the moment a student needs a human.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#demo" className="rounded-full bg-[var(--ink)] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-black">
              Text the virtual mentor
            </a>
            <a href="#talk" className="rounded-full border border-[var(--ink)] px-6 py-3.5 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--ink)] hover:text-white">
              Talk to Sage about your program
            </a>
          </div>
          <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-[var(--line)] pt-6 text-sm">
            {[['SMS', 'no app to install'], ['EN · ES', 'bilingual opt-in'], ['24/7', 'first response']].map(([k, v]) => (
              <div key={k}>
                <dt className="vm-display text-2xl text-[var(--ink)]">{k}</dt>
                <dd className="mt-1 text-[var(--muted)]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="vm-reveal" style={{ transitionDelay: '150ms' }}>
          <Phone title="Your mentoring program">
            {shown.map((m, i) => (
              <div key={i} className={`vm-bubble ${m.from}`}>{m.text}</div>
            ))}
            {typing && <Typing />}
          </Phone>
        </div>
      </div>
    </section>
  )
}
