const TRIGGERS = [
  { tag: 'Safety language', who: 'Crisis protocol + coordinator', when: 'Immediately, any hour', kind: 'coral', ex: '“i don’t want to be here anymore”' },
  { tag: 'Sentiment drop', who: 'Their mentor', when: 'Within the hour', kind: 'amber', ex: 'Three negative messages in a week' },
  { tag: 'Going quiet', who: 'Mentor, then coordinator', when: 'Day 3, then day 7', kind: 'amber', ex: 'No reply since the last check-in' },
  { tag: 'Topic routing', who: 'The right specialist mentor', when: 'On the next message', kind: 'sage', ex: '#financial “how do I appeal my aid?”' },
]
const tone = { coral: 'var(--coral)', amber: 'var(--amber)', sage: 'var(--sage)' }

export default function Triggers() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24 md:py-32">
      <div className="vm-reveal max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-[.18em] text-[var(--muted)]">Triggers, not dashboards</p>
        <h2 className="vm-display mt-4 text-4xl leading-tight md:text-5xl">Your staff shouldn&apos;t have to read every text to catch the one that matters.</h2>
      </div>
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TRIGGERS.map((t, i) => (
          <div key={t.tag} className="vm-reveal flex flex-col rounded-3xl border border-[var(--line)] bg-white p-6" style={{ transitionDelay: `${i * 80}ms` }}>
            <span className="h-2 w-2 rounded-full" style={{ background: tone[t.kind] }} />
            <h3 className="vm-display mt-5 text-2xl">{t.tag}</h3>
            <p className="mt-2 text-sm italic text-[var(--muted)]">{t.ex}</p>
            <div className="mt-auto pt-6 text-sm">
              <div className="flex justify-between border-t border-[var(--line)] py-2"><span className="text-[var(--muted)]">Pages</span><span className="text-right font-medium">{t.who}</span></div>
              <div className="flex justify-between border-t border-[var(--line)] py-2"><span className="text-[var(--muted)]">When</span><span className="text-right font-medium">{t.when}</span></div>
            </div>
          </div>
        ))}
      </div>
      <div className="vm-reveal mt-16 grid gap-px overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--line)] md:grid-cols-2">
        <div className="bg-white p-8">
          <div className="text-xs font-semibold uppercase tracking-[.14em] text-[var(--sage)]">The virtual mentor does</div>
          <ul className="mt-4 space-y-2.5 text-[var(--ink-2)]">
            <li>Answers instantly, day or night, in English or Spanish</li>
            <li>Reads every message for mood, topic and risk</li>
            <li>Nudges quiet matches before they go cold</li>
            <li>Writes the context so no one starts from zero</li>
          </ul>
        </div>
        <div className="bg-[var(--night)] p-8 text-white">
          <div className="text-xs font-semibold uppercase tracking-[.14em] text-[#7fc4a0]">People always do</div>
          <ul className="mt-4 space-y-2.5 text-white/80">
            <li>The relationship. Mentors stay the mentor</li>
            <li>Every judgment call and every crisis response</li>
            <li>Set the rules for when they want to be paged</li>
            <li>Decide what the AI is and isn&apos;t allowed to say</li>
          </ul>
        </div>
      </div>
    </section>
  )
}
