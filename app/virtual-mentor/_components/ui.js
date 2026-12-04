'use client'

import { useTween } from './hooks'

export function Phone({ title = 'Mentoring program', children, className = '', footer }) {
  return (
    <div className={`relative mx-auto w-full max-w-[340px] rounded-[44px] bg-[var(--night)] p-[10px] shadow-[24px_30px_60px_rgba(120,134,160,.55),-16px_-16px_40px_rgba(255,255,255,.9)] ${className}`}>
      <div className="relative flex h-[600px] flex-col overflow-hidden rounded-[36px] bg-white">
        <div className="absolute left-1/2 top-2 z-10 h-[26px] w-[96px] -translate-x-1/2 rounded-full bg-[var(--night)]" />
        <div className="flex flex-col items-center gap-1 border-b border-[#eee] bg-[#fafafa] pb-3 pt-11">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--sage)] text-sm font-semibold text-white">G</div>
          <div className="text-[13px] font-medium text-[#111]">{title}</div>
        </div>
        <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-3 py-4">{children}</div>
        {footer}
      </div>
    </div>
  )
}

export function Typing() {
  return (
    <div className="vm-bubble in vm-typing" aria-label="typing">
      <span /><span /><span />
    </div>
  )
}

const tone = (s) => (s >= 70 ? 'var(--sage)' : s >= 45 ? 'var(--amber)' : 'var(--coral)')

export function HealthMeter({ score, label = 'Match health' }) {
  const v = useTween(score)
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="vm-mono text-xs text-[var(--muted)]">{label.toLowerCase()}</span>
        <span className="vm-mono text-3xl font-medium tabular-nums" style={{ color: tone(v) }}>{Math.round(v)}</span>
      </div>
      <div className="vm-neu-inset mt-2 h-2.5 overflow-hidden rounded-full">
        <div className="h-full rounded-full transition-[background-color] duration-500" style={{ width: `${v}%`, background: tone(v) }} />
      </div>
    </div>
  )
}

export function Chip({ children, kind = 'neutral' }) {
  const map = {
    neutral: 'bg-[var(--paper-2)] text-[var(--ink-2)]',
    sage: 'bg-[var(--sage-2)] text-[var(--sage)]',
    amber: 'bg-[var(--amber-2)] text-[#8a5a12]',
    coral: 'bg-[var(--coral-2)] text-[var(--coral)]',
  }
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${map[kind]}`}>{children}</span>
}

export const sentimentKind = (s) => (s === 'positive' ? 'sage' : s === 'negative' ? 'amber' : 'neutral')
