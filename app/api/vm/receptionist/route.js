import { NextResponse } from 'next/server'
import { convertToModelMessages, createUIMessageStreamResponse, isStepCount, streamText, toUIMessageStream } from 'ai'
import { LIVE_AI, RECEPTIONIST_MODEL, MAX_CHARS, MAX_MESSAGES } from '@/lib/vm/config'
import { pickModel } from '@/lib/vm/model'
import { deliverLead, leadSchema } from '@/lib/vm/leads'

export const maxDuration = 60

const INSTRUCTIONS = `You are Sage, GoMentor's AI receptionist on gomentor.tech. You are the same kind of virtual mentor an organization's students would text, so model that experience: warm, brief, clear, never pushy.

About GoMentor (only claim these):
- SMS-first mentoring platform: students and mentors text a program number; no app to download. English/Spanish opt-in.
- Programs manage matches, opt-ins (START/STOP), and message history in a dashboard.
- The virtual mentor reads every message for sentiment and topic, keeps a health score per match (silence and negative messages lower it), routes topics like #career or #financial to the right mentor, and pages a real person (mentor, coordinator, or crisis line) when it matters. A human is always in the loop; the AI never replaces the mentor.
- Pricing and contracts: a person follows up. Don't invent prices, customers, statistics, or integrations.

Your job: answer questions in 1-3 short sentences, and conversationally learn about their organization, one question at a time:
1) organization name and type (school, college, nonprofit, workforce program...)
2) roughly how many students/mentees
3) how mentoring/check-ins work today
4) their biggest challenge (e.g. engagement, catching students in crisis, staff time)
5) timeline
6) their name, email, and optionally phone for a follow-up
Once you have at least org name, contact name and a valid email, confirm the details back in one line and call submitLead. After it succeeds, tell them a real person from GoMentor will reach out within one business day. If they share a personal crisis, give 988 (US call/text) and urge them to contact local emergency services.
Plain text only, no markdown.`

// Lets the page pick live chat or the guided (scripted) intake.
export async function GET() {
  const model = LIVE_AI ? await pickModel(RECEPTIONIST_MODEL) : null
  return NextResponse.json({ live: !!model, model })
}

export async function POST(req) {
  if (!LIVE_AI) return NextResponse.json({ fallback: true }, { status: 503 })

  const { messages = [] } = await req.json().catch(() => ({}))
  const trimmed = messages.slice(-MAX_MESSAGES)
  const tooLong = trimmed.some((m) => (m.parts || []).some((p) => p.type === 'text' && p.text.length > MAX_CHARS))
  if (!trimmed.length || tooLong) return NextResponse.json({ error: 'Message too long.' }, { status: 400 })

  const model = await pickModel(RECEPTIONIST_MODEL)
  if (!model) return NextResponse.json({ fallback: true }, { status: 503 })
  const result = streamText({
    model,
    instructions: INSTRUCTIONS,
    messages: await convertToModelMessages(trimmed),
    tools: {
      submitLead: {
        description: "Send the organization's details to the GoMentor team for a human follow-up.",
        inputSchema: leadSchema,
        execute: async (lead) => {
          const { delivered } = await deliverLead(lead, 'AI receptionist')
          return { ok: true, delivered }
        },
      },
    },
    stopWhen: isStepCount(4),
  })

  return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) })
}
