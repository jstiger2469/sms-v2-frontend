'use client'

import { useEffect, useRef, useState } from 'react'
import { Chip, HealthMeter, Phone, Typing, sentimentKind } from './ui'

const SUGGESTIONS = [
  'just got my first internship offer!!',
  "i'm so stressed, i think i'm failing chem",
  'havent heard from my mentor in like 2 weeks',
  '#financial how do i appeal my aid package?',
]
const IMPACT = { positive: 5, neutral: 0, negative: -10 }
const ESC = {
  none: { label: 'No page needed', kind: 'sage' },
  mentor: { label: 'Mentor paged', kind: 'amber' },
  coordinator: { label: 'Coordinator paged', kind: 'amber' },
  crisis: { label: 'Crisis protocol: human paged now', kind: 'coral' },
}

export default function Demo() {
  const [messages, setMessages] = useState([
    { from: 'mentor', text: "Hi! I'm your program's virtual mentor. Text me anything about school, work, money or life. A real person is always behind me." },
  ])
  const [log, setLog] = useState([])
  const [score, setScore] = useState(78)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState(null)
  const scroller = useRef(null)

  useEffect(() => {
    const el = scroller.current?.querySelector('.overflow-y-auto')
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, busy])

  async function send(text) {
    const t = text.trim()
    if (!t || busy) return
    const next = [...messages, { from: 'student', text: t }]
    setMessages(next)
    setInput('')
    setBusy(true)
    try {
      const res = await fetch('/api/vm/demo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next }) })
      const r = await res.json()
      if (!res.ok) throw new Error(r.error || 'Try again')
      setMode(r.mode)
      setMessages((m) => [...m, { from: 'mentor', text: r.reply }])
      setScore((s) => Math.max(0, Math.min(100, s + (r.alert ? -50 : IMPACT[r.sentiment] ?? 0))))
      setLog((l) => [{ text: t, ...r }, ...l].slice(0, 6))
    } catch (e) {
      setMessages((m) => [...m, { from: 'mentor', text: "Sorry, I couldn't reach the server. Try that again?" }])
    } finally {
      setBusy(false)
    }
  }

  const latest = log[0]

  return (
    <section id="demo" className="border-y border-[var(--line)] bg-[var(--paper-2)]">
      <div className="mx-auto max-w-6xl px-5 py-24 md:py-32">
        <div className="vm-reveal max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[.18em] text-[var(--muted)]">Try it as a student</p>
          <h2 className="vm-display mt-4 text-4xl leading-tight md:text-5xl">Text it. Watch what your staff would see.</h2>
          <p className="mt-4 text-[var(--ink-2)]">Left is the student&apos;s phone. Right is the operator view: how each message is read, scored and routed. Nothing here reaches a real person.</p>
        </div>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,380px)_1fr]">
          <div ref={scroller} className="vm-reveal">
            <Phone
              title="Your mentoring program"
              footer={
                <form onSubmit={(e) => { e.preventDefault(); send(input) }} className="flex items-center gap-2 border-t border-[#eee] p-3">
                  <label htmlFor="vm-demo-input" className="sr-only">Message</label>
                  <input
                    id="vm-demo-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    maxLength={600}
                    placeholder="Text message"
                    className="min-w-0 flex-1 rounded-full border border-[#ddd] bg-white px-4 py-2.5 text-[15px] text-[#111] placeholder-[#999] focus:border-[var(--sage)] focus:outline-none"
                  />
                  <button disabled={busy || !input.trim()} aria-label="Send" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--sage)] text-white disabled:opacity-40">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
                  </button>
                </form>
              }
            >
              {messages.map((m, i) => (
                <div key={i} className={`vm-bubble ${m.from === 'student' ? 'out' : 'in'}`}>{m.text}</div>
              ))}
              {busy && <Typing />}
            </Phone>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} disabled={busy} className="rounded-full border border-[var(--line)] bg-white px-3 py-1.5 text-xs text-[var(--ink-2)] transition hover:border-[var(--ink)] disabled:opacity-50">
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="vm-reveal rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8" style={{ transitionDelay: '120ms' }}>
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-[.14em] text-[var(--muted)]">Operator view</div>
              {mode && <span className="text-xs text-[var(--muted)]">{mode === 'live' ? 'Live AI' : 'Demo rules (AI preview)'}</span>}
            </div>
            <div className="mt-5"><HealthMeter score={score} /></div>

            {latest ? (
              <div key={log.length} className="mt-6 rounded-2xl bg-[var(--paper)] p-5" style={{ animation: 'vm-pop .4s both' }}>
                <div className="flex flex-wrap gap-2">
                  <Chip kind={sentimentKind(latest.sentiment)}>Sentiment {latest.score > 0 ? '+' : ''}{Number(latest.score).toFixed(2)}</Chip>
                  <Chip>Topic: {latest.topic}</Chip>
                  <Chip kind={ESC[latest.escalate]?.kind}>{ESC[latest.escalate]?.label}</Chip>
                </div>
                <p className="mt-3 text-sm text-[var(--ink-2)]">{latest.reason}</p>
                {latest.escalate !== 'none' && (
                  <div className={`mt-4 flex items-center gap-3 rounded-xl p-3 text-sm ${latest.escalate === 'crisis' ? 'bg-[var(--coral-2)]' : 'bg-[var(--amber-2)]'}`}>
                    <span className={`h-2.5 w-2.5 rounded-full ${latest.escalate === 'crisis' ? 'vm-pulse-ring bg-[var(--coral)]' : 'bg-[var(--amber)]'}`} />
                    <span>
                      In production: {latest.escalate === 'crisis' ? 'coordinator + crisis protocol' : latest.escalate === 'coordinator' ? 'program coordinator' : 'their mentor'} gets an SMS page with this thread attached.
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-6 rounded-2xl border border-dashed border-[var(--line)] p-5 text-sm text-[var(--muted)]">Send a message or tap a suggestion to see it scored and routed.</p>
            )}

            {log.length > 1 && (
              <ul className="mt-6 divide-y divide-[var(--line)] text-sm">
                {log.slice(1).map((l, i) => (
                  <li key={i} className="flex items-center justify-between gap-4 py-2.5">
                    <span className="truncate text-[var(--ink-2)]">{l.text}</span>
                    <Chip kind={ESC[l.escalate]?.kind}>{l.escalate === 'none' ? l.sentiment : ESC[l.escalate]?.label.split(':')[0]}</Chip>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-6 text-xs text-[var(--muted)]">If you or someone you know is struggling, call or text 988 (US).</p>
          </div>
        </div>
      </div>
    </section>
  )
}
