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
    <section className="relative">
      <div aria-hidden className="vm-glow"><div data-plx="0.25" data-plx-pointer="-30" className="absolute inset-0" /></div>
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-16 md:grid-cols-[1.15fr_1fr] md:pb-28 md:pt-24">
        <div className="vm-reveal">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full vm-neu-sm px-3.5 py-1.5 text-xs font-medium text-[var(--ink-2)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--sage)]" /> SMS mentoring for schools and nonprofits
          </p>
          <h1 className="vm-display text-[44px] leading-[1.02] text-[var(--ink)] sm:text-6xl md:text-7xl">
            A mentor in every pocket.
            <br />
            <span className="text-[var(--sage)]">A person when it matters.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--ink-2)]">
            Students text like they already do. GoMentor&apos;s virtual mentor answers every message, reads how they&apos;re really
            doing, and pages a real mentor or coordinator the moment a student needs a human.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#demo" className="rounded-full bg-[var(--ink)] px-6 py-3.5 text-sm font-semibold text-white shadow-[6px_6px_16px_rgba(11,13,18,.35),-6px_-6px_16px_rgba(255,255,255,.9)] transition hover:bg-black">
              Text the virtual mentor
            </a>
            <a href="#talk" className="vm-neu-sm rounded-full px-6 py-3.5 text-sm font-semibold text-[var(--ink)]">
              Talk to Sage about your program
            </a>
          </div>
        </div>
        <div className="vm-reveal" style={{ transitionDelay: '150ms' }}>
          <div className="relative">
            <div data-plx="-0.06">
              <div data-tilt className="transition-transform duration-300 ease-out">
                <Phone title="Your mentoring program">
                  {shown.map((m, i) => (
                    <div key={i} className={`vm-bubble ${m.from}`}>{m.text}</div>
                  ))}
                  {typing && <Typing />}
                </Phone>
              </div>
            </div>
            {/* Floating layers: what staff see, nearer to the viewer than the phone */}
            <div aria-hidden className="pointer-events-none absolute -left-16 top-24 hidden lg:block">
              <div data-plx="-0.22" data-plx-pointer="26" className="vm-neu vm-mono rounded-2xl px-4 py-3 text-xs text-[var(--ink-2)]">sentiment <span className="text-[var(--amber)]">−0.62</span></div>
            </div>
            <div aria-hidden className="pointer-events-none absolute -right-10 bottom-28 hidden lg:block">
              <div data-plx="-0.32" data-plx-pointer="40" className="vm-neu flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium text-[var(--ink)]"><span className="h-2.5 w-2.5 rounded-full bg-[var(--coral)]" /> Paging Ms. Rivera</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
