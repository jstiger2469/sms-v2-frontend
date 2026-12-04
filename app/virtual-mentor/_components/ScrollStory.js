'use client'

import { useScrollProgress } from './hooks'
import { Chip, HealthMeter } from './ui'

const STEPS = [
  {
    k: '01',
    title: 'A student texts.',
    body: 'No app, no portal, no login. Students and mentors text one program number. Every message lands in a single thread per match.',
  },
  {
    k: '02',
    title: 'The virtual mentor reads it.',
    body: 'Every message is scored for sentiment and topic in seconds. Hashtags like #career or #financial route it to the right mentor.',
  },
  {
    k: '03',
    title: 'Health is tracked, not guessed.',
    body: 'Each match carries a 0 to 100 health score. Silence after three days lets it decay. Negative messages drop it. Good weeks rebuild it.',
  },
  {
    k: '04',
    title: 'Triggers decide when it matters.',
    body: 'Rules your program sets, like a sharp sentiment drop, a week of silence, or any safety language, turn a signal into an action.',
  },
  {
    k: '05',
    title: 'A real person gets paged.',
    body: 'The mentor, a coordinator, or your crisis protocol is notified with context, while the student hears back right away. AI keeps watch, people take care.',
  },
]

export default function ScrollStory() {
  const [ref, p] = useScrollProgress()
  const step = Math.min(STEPS.length - 1, Math.floor(p * STEPS.length * 0.999))
  const score = step < 2 ? 82 : step === 2 ? 64 : 41

  return (
    <section id="how" ref={ref} className="relative bg-[var(--night)] text-white" style={{ height: `${STEPS.length * 90 + 60}vh` }}>
      <div className="sticky top-0 flex min-h-screen items-center">
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-6 md:gap-10 md:py-16 md:grid-cols-[1fr_1.05fr] md:gap-16">
          {/* Narrative */}
          <div className="flex flex-col justify-center">
            <p className="mb-4 text-xs font-medium uppercase md:mb-6 tracking-[.18em] text-white/50">How the virtual mentor works</p>
            <ol className="space-y-5">
              {STEPS.map((s, i) => {
                const on = i === step
                return (
                  <li key={s.k} className={`transition-all duration-500 ${on ? 'opacity-100' : `hidden md:list-item ${i < step ? 'opacity-35' : 'opacity-20'}`}`}>
                    <div className="flex items-baseline gap-4">
                      <span className="vm-display text-sm tabular-nums text-white/50">{s.k}</span>
                      <div>
                        <h3 className={`vm-display transition-all duration-500 ${on ? 'text-3xl md:text-4xl' : 'text-xl'}`}>{s.title}</h3>
                        <p className={`overflow-hidden text-[15px] leading-relaxed text-white/70 transition-all duration-500 ${on ? 'mt-3 max-h-40' : 'max-h-0'}`}>{s.body}</p>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
            <div className="mt-5 h-1 w-full max-w-sm md:mt-8 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-[#7fc4a0]" style={{ width: `${p * 100}%` }} />
            </div>
          </div>

          {/* Operator view */}
          <div className="relative">
            <div className="rounded-3xl border border-white/10 bg-white p-5 text-[var(--ink)] shadow-2xl md:p-7">
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
                <div>
                  <div className="text-xs uppercase tracking-[.14em] text-[var(--muted)]">Match</div>
                  <div className="font-semibold">Jordan (student) · Ms. Rivera (mentor)</div>
                </div>
                <Chip kind={step >= 4 ? 'coral' : step >= 3 ? 'amber' : 'sage'}>
                  {step >= 4 ? 'Human paged' : step >= 3 ? 'Trigger fired' : 'Watching'}
                </Chip>
              </div>

              <div className="mt-5 rounded-2xl bg-[var(--paper)] p-4">
                <div className="text-xs text-[var(--muted)]">Incoming SMS · 9:42 PM</div>
                <p className="mt-1.5 text-[17px] leading-snug">&ldquo;idk if i can keep doing this, i&apos;m so behind and nobody gets it&rdquo;</p>
                <div className={`mt-3 flex flex-wrap gap-2 transition-all duration-500 ${step >= 1 ? 'opacity-100' : 'translate-y-2 opacity-0'}`}>
                  <Chip kind="amber">Sentiment −0.62</Chip>
                  <Chip>Topic: school</Chip>
                  <span className="hidden sm:inline-flex"><Chip>Last reply 4 days ago</Chip></span>
                </div>
              </div>

              <div className={`mt-5 transition-opacity duration-500 ${step >= 2 ? 'opacity-100' : 'opacity-30'}`}>
                <HealthMeter score={score} />
                <div className="mt-2 hidden text-xs text-[var(--muted)] sm:block">−2/day after 3 days silent · −10 negative message · −50 safety alert</div>
              </div>

              <div className={`mt-5 rounded-2xl border p-4 transition-all duration-500 ${step >= 3 ? 'border-[var(--amber)] bg-[var(--amber-2)]' : 'border-dashed border-[var(--line)] opacity-50'}`}>
                <div className="text-xs font-semibold uppercase tracking-[.12em] text-[#8a5a12]">Trigger</div>
                <div className="mt-1 text-sm">Health under 45 <b>and</b> negative sentiment → notify mentor, copy coordinator</div>
              </div>

              <div className={`mt-4 flex items-center gap-4 rounded-2xl p-4 transition-all duration-500 ${step >= 4 ? 'bg-[var(--coral-2)]' : 'bg-[var(--paper)] opacity-40'}`}>
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--coral)] text-white ${step >= 4 ? 'vm-pulse-ring' : ''}`}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></svg>
                </div>
                <div className="text-sm">
                  <div className="font-semibold">Paging Ms. Rivera by SMS</div>
                  <div className="text-[var(--ink-2)]">Coordinator copied. Jordan told a real person will reach out tonight.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
