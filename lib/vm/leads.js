import { z } from 'zod'
import { LEAD_FROM, LEAD_TO } from './config'

export const leadSchema = z.object({
  orgName: z.string().min(1).max(160),
  orgType: z.string().max(80).optional(),
  studentCount: z.string().max(80).optional(),
  currentApproach: z.string().max(600).optional(),
  biggestChallenge: z.string().max(1200).optional(),
  timeline: z.string().max(120).optional(),
  contactName: z.string().min(1).max(120),
  contactEmail: z.string().email().max(200),
  contactPhone: z.string().max(40).optional(),
  notes: z.string().max(2000).optional(),
})

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

const ROWS = [
  ['Organization', 'orgName'],
  ['Type', 'orgType'],
  ['Students', 'studentCount'],
  ['Mentoring today', 'currentApproach'],
  ['Biggest challenge', 'biggestChallenge'],
  ['Timeline', 'timeline'],
  ['Contact', 'contactName'],
  ['Email', 'contactEmail'],
  ['Phone', 'contactPhone'],
  ['Notes', 'notes'],
]

/**
 * Deliver a lead. Emails via Resend's REST API when RESEND_API_KEY is set;
 * otherwise logs it (pre-launch) so nothing throws for the visitor.
 * Returns { delivered: boolean }.
 */
export async function deliverLead(raw, source) {
  const lead = leadSchema.parse(raw)
  const subject = `New GoMentor lead: ${lead.orgName}${lead.studentCount ? ` (${lead.studentCount} students)` : ''}`

  if (!process.env.RESEND_API_KEY) {
    console.warn('[vm-lead] RESEND_API_KEY not set; lead not emailed:', JSON.stringify({ source, ...lead }))
    return { delivered: false }
  }

  const rows = ROWS.filter(([, k]) => lead[k])
    .map(([label, k]) => `<tr><td style="padding:6px 12px;color:#667085;vertical-align:top">${label}</td><td style="padding:6px 12px;color:#101828">${esc(lead[k])}</td></tr>`)
    .join('')
  const html = `<div style="font-family:system-ui,sans-serif"><h2 style="margin:0 0 12px">${esc(subject)}</h2><p style="color:#667085;margin:0 0 16px">Captured by the ${esc(source)} on gomentor.tech/virtual-mentor.</p><table style="border-collapse:collapse">${rows}</table></div>`
  const text = ROWS.filter(([, k]) => lead[k]).map(([label, k]) => `${label}: ${lead[k]}`).join('\n')

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: LEAD_FROM, to: [LEAD_TO], reply_to: lead.contactEmail, subject, html, text }),
  })
  if (!res.ok) {
    console.error('[vm-lead] Resend failed', res.status, await res.text().catch(() => ''))
    return { delivered: false }
  }
  return { delivered: true }
}
