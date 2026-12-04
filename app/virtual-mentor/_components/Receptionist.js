'use client'

import { useEffect, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { Typing } from './ui'

const GREETING = "Hi, I'm Sage, GoMentor's AI receptionist. I'm the same kind of virtual mentor your students would text. Tell me a little about your program and I'll make sure the right person follows up."

// Guided intake used when live AI is off. Same questions Sage asks live.
const STEPS = [
  { key: 'orgName', q: "Let's start with your organization's name.", placeholder: 'e.g. Northside Youth Alliance' },
  { key: 'orgType', q: 'What kind of program is it?', options: ['K-12 school', 'College / university', 'Youth nonprofit', 'Workforce program', 'Other'] },
  { key: 'studentCount', q: 'Roughly how many students or mentees do you serve?', options: ['Under 50', '50–200', '200–1,000', '1,000+'] },
  { key: 'currentApproach', q: 'How do mentors and students stay in touch today?', options: ['Personal phones', 'Email', 'An app or portal', 'Mostly in person', 'Mix of everything'] },
  { key: 'biggestChallenge', q: "What's the hardest part right now?", options: ['Students go quiet', 'Catching students in crisis early', 'Staff time to monitor everything', 'Mentor follow-through', 'Proving impact to funders'] },
  { key: 'timeline', q: 'When would you want something like this running?', options: ['This semester', 'Next semester', 'Just exploring'] },
  { key: 'contactName', q: 'Who should we follow up with? Your name works.', placeholder: 'Full name' },
  { key: 'contactEmail', q: 'And the best email for you?', placeholder: 'name@org.org', type: 'email' },
  { key: 'contactPhone', q: 'Phone, if you\'d like a text instead (optional, or type "skip").', placeholder: '(555) 123-4567', type: 'tel', optional: true },
]

function Bubble({ who, children }) {
  return <div className={`vm-bubble ${who === 'user' ? 'out' : 'in'}`}>{children}</div>
}

function Composer({ onSend, disabled, placeholder = 'Type a message', type = 'text' }) {
  const [v, setV] = useState('')
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (v.trim()) { onSend(v.trim()); setV('') } }} className="flex items-center gap-2 border-t border-[var(--line)] p-3">
      <label htmlFor="sage-input" className="sr-only">Message Sage</label>
      <input id="sage-input" type={type} value={v} onChange={(e) => setV(e.target.value)} maxLength={600} placeholder={placeholder} disabled={disabled}
        className="min-w-0 flex-1 rounded-full border border-[var(--line)] bg-white px-4 py-3 text-[15px] text-[var(--ink)] placeholder-[#9a9ca3] focus:border-[var(--sage)] focus:outline-none disabled:opacity-60" />
      <button disabled={disabled || !v.trim()} className="rounded-full bg-[var(--ink)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-40">Send</button>
    </form>
  )
}

function LiveSage() {
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: '/api/vm/receptionist' }),
  })
  const busy = status === 'submitted' || status === 'streaming'
  const submitted = messages.some((m) => m.parts.some((p) => p.type === 'tool-submitLead' && p.state === 'output-available'))
  return (
    <ChatShell busy={busy && status === 'submitted'} done={submitted}
      footer={<Composer onSend={(text) => sendMessage({ text })} disabled={busy} />}>
      <Bubble who="sage">{GREETING}</Bubble>
      {messages.map((m) =>
        m.parts.map((p, i) => (p.type === 'text' && p.text ? <Bubble key={m.id + i} who={m.role === 'user' ? 'user' : 'sage'}>{p.text}</Bubble> : null))
      )}
      {error && <Bubble who="sage">Sorry, I lost the connection for a second. Mind sending that again?</Bubble>}
    </ChatShell>
  )
}

function GuidedSage() {
  const [i, setI] = useState(0)
  const [answers, setAnswers] = useState({})
  const [thread, setThread] = useState([{ who: 'sage', text: GREETING }, { who: 'sage', text: STEPS[0].q }])
  const [state, setState] = useState('asking') // asking | sending | done | error
  const [typing, setTyping] = useState(false)
  const step = STEPS[i]

  function sageSays(text, after) {
    setTyping(true)
    setTimeout(() => { setTyping(false); setThread((t) => [...t, { who: 'sage', text }]); after?.() }, 650)
  }

  async function answer(raw) {
    let value = raw
    if (step.optional && /^skip$/i.test(raw)) value = ''
    if (step.type === 'email' && !/^\S+@\S+\.\S+$/.test(raw)) {
      setThread((t) => [...t, { who: 'user', text: raw }])
      return sageSays("That email doesn't look quite right. Could you double-check it?")
    }
    setThread((t) => [...t, { who: 'user', text: raw }])
    const next = { ...answers, ...(value ? { [step.key]: value } : {}) }
    setAnswers(next)

    if (i < STEPS.length - 1) {
      const ack = i === 0 ? `Great to meet ${value}. ` : ''
      return sageSays(ack + STEPS[i + 1].q, () => setI(i + 1))
    }
    setState('sending')
    try {
      const res = await fetch('/api/vm/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next) })
      if (!res.ok) throw new Error((await res.json()).error)
      setState('done')
      sageSays(`Thank you, ${next.contactName.split(' ')[0]}. I've passed this to the GoMentor team, and a real person will reach out within one business day. That handoff, from me to a person with full context, is exactly what your students would get.`)
    } catch (e) {
      setState('error')
      sageSays(e.message || 'Something went wrong sending that. Please try once more.')
    }
  }

  return (
    <ChatShell busy={typing} done={state === 'done'} progress={state === 'done' ? 1 : i / STEPS.length}
      footer={state === 'done' ? null : (
        <div>
          {step.options && state === 'asking' && !typing && (
            <div className="flex flex-wrap gap-2 px-3 pt-3">
              {step.options.map((o) => (
                <button key={o} onClick={() => answer(o)} className="rounded-full border border-[var(--line)] bg-white px-3 py-1.5 text-sm text-[var(--ink-2)] transition hover:border-[var(--sage)] hover:text-[var(--sage)]">{o}</button>
              ))}
            </div>
          )}
          <Composer key={i} onSend={state === 'error' ? () => answer(thread.filter((t) => t.who === 'user').at(-1)?.text || '') : answer}
            disabled={typing || state === 'sending'} placeholder={step.placeholder || 'Or type your own answer'} type={step.type || 'text'} />
        </div>
      )}>
      {thread.map((t, k) => <Bubble key={k} who={t.who}>{t.text}</Bubble>)}
    </ChatShell>
  )
}

function ChatShell({ children, footer, busy, done, progress }) {
  const ref = useRef(null)
  useEffect(() => { if (ref.current) ref.current.scrollTop = ref.current.scrollHeight })
  return (
    <div className="flex h-[620px] flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-[0_30px_60px_-30px_rgba(21,23,27,.25)]">
      <div className="flex items-center gap-3 border-b border-[var(--line)] px-5 py-4">
        <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[var(--sage)] font-semibold text-white">
          S<span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#4cc38a]" />
        </div>
        <div className="flex-1">
          <div className="font-semibold text-[var(--ink)]">Sage</div>
          <div className="text-xs text-[var(--muted)]">{done ? 'Handed to a person on our team' : 'AI receptionist · usually replies instantly'}</div>
        </div>
      </div>
      {progress !== undefined && (
        <div className="h-1 bg-[var(--paper-2)]"><div className="h-full bg-[var(--sage)] transition-all duration-500" style={{ width: `${progress * 100}%` }} /></div>
      )}
      <div ref={ref} className="flex flex-1 flex-col gap-2 overflow-y-auto px-4 py-5">
        {children}
        {busy && <Typing />}
      </div>
      {footer}
    </div>
  )
}

export default function Receptionist() {
  const [live, setLive] = useState(null)
  useEffect(() => {
    fetch('/api/vm/receptionist').then((r) => r.json()).then((d) => setLive(!!d.live)).catch(() => setLive(false))
  }, [])

  return (
    <section id="talk" className="mx-auto max-w-6xl px-5 py-24 md:py-32">
      <div className="grid items-start gap-12 lg:grid-cols-[1fr_minmax(0,520px)]">
        <div className="vm-reveal lg:sticky lg:top-24">
          <p className="text-xs font-medium uppercase tracking-[.18em] text-[var(--muted)]">Bring it to your program</p>
          <h2 className="vm-display mt-4 text-4xl leading-tight md:text-5xl">Meet Sage. This is how your students would feel.</h2>
          <p className="mt-5 text-lg leading-relaxed text-[var(--ink-2)]">
            Sage is our AI receptionist, built the same way as the virtual mentor: quick, warm, and it knows when to hand off to a
            person. Tell Sage about your program and a real member of our team follows up within one business day.
          </p>
          <ol className="mt-8 space-y-3 text-[var(--ink-2)]">
            {['A few questions about your students and how you mentor today', 'A person on our team reviews it and texts or emails you', 'A pilot shaped around your triggers, staff and students'].map((s, n) => (
              <li key={s} className="flex gap-4">
                <span className="vm-display flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-white text-sm">{n + 1}</span>
                <span className="pt-1">{s}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="vm-reveal" style={{ transitionDelay: '120ms' }}>
          {live === null ? <div className="h-[620px] animate-pulse rounded-3xl bg-white" /> : live ? <LiveSage /> : <GuidedSage />}
        </div>
      </div>
    </section>
  )
}
