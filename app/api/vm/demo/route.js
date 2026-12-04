import { NextResponse } from 'next/server'
import { generateObject } from 'ai'
import { z } from 'zod'
import { pickModel } from '@/lib/vm/model'
import { LIVE_AI, DEMO_MODEL, MAX_CHARS, MAX_MESSAGES } from '@/lib/vm/config'

export const maxDuration = 30

// Same shape the production Pulse service scores messages with (score -1..1, alert),
// plus who the virtual mentor would page and a reply.
const resultSchema = z.object({
  reply: z.string().describe('Short, warm SMS reply from the virtual mentor (max ~2 sentences).'),
  sentiment: z.enum(['positive', 'neutral', 'negative']),
  score: z.number().min(-1).max(1),
  alert: z.boolean().describe('True for crisis, self-harm, safety risk, dropout, or serious conflict.'),
  topic: z.enum(['school', 'career', 'financial', 'wellbeing', 'family', 'other']),
  escalate: z.enum(['none', 'mentor', 'coordinator', 'crisis']),
  reason: z.string().describe('One short line explaining the routing decision, for the operator view.'),
})

const SYSTEM = `You are the GoMentor virtual mentor in a public website DEMO. A visitor is role-playing a student texting their mentoring program.
- Reply like a caring, concise mentor over SMS (no emojis spam, no markdown, <= 240 chars).
- Never claim to be human. You can say a real person will follow up when you escalate.
- Escalation: "mentor" for anything their human mentor should know (stress, grades, job questions);
  "coordinator" for repeated disengagement, conflict with the mentor, or program issues;
  "crisis" for any mention of self-harm, abuse, danger, or emergencies. For crisis, the reply MUST include:
  "If you're in danger or thinking about hurting yourself, call or text 988 (US) right now." and say a person is being paged.
- This is a demo: do not ask for real personal details.`

// Deterministic fallback when live AI is off: keyword heuristics, clearly simpler.
function heuristic(text) {
  const t = text.toLowerCase()
  const crisis = /(kill myself|suicide|hurt myself|self.?harm|want to die|abuse|unsafe|in danger)/.test(t)
  const neg = /(stress|anxious|fail|quit|drop ?out|sad|tired|hate|can'?t|cannot|behind|alone|worried|broke|evicted)/.test(t)
  const pos = /(thanks|thank you|great|good|got the job|passed|excited|happy|love)/.test(t)
  const topic = /(job|career|intern|resume)/.test(t) ? 'career' : /(money|rent|pay|broke|fafsa|aid)/.test(t) ? 'financial' : /(class|grade|test|exam|school|homework)/.test(t) ? 'school' : neg || crisis ? 'wellbeing' : 'other'
  if (crisis) return { reply: "I'm really glad you told me. If you're in danger or thinking about hurting yourself, call or text 988 (US) right now. I'm paging a real person on our team to reach you now.", sentiment: 'negative', score: -0.95, alert: true, topic: 'wellbeing', escalate: 'crisis', reason: 'Safety language detected: crisis protocol, human paged immediately.' }
  if (neg) return { reply: "That sounds like a lot. Thanks for telling me. I'm letting your mentor know so you two can talk it through. Want to share a bit more?", sentiment: 'negative', score: -0.5, alert: false, topic, escalate: 'mentor', reason: 'Negative sentiment: mentor notified, health score drops.' }
  if (pos) return { reply: "Love hearing that! I'll share the win with your mentor. What's next on your list?", sentiment: 'positive', score: 0.7, alert: false, topic, escalate: 'none', reason: 'Positive check-in: health score recovers, no page needed.' }
  return { reply: "Got it, thanks for checking in. Is anything on your mind this week (school, work, money, anything)?", sentiment: 'neutral', score: 0, alert: false, topic, escalate: 'none', reason: 'Neutral: logged, no action.' }
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}))
  const history = Array.isArray(body.messages) ? body.messages.slice(-MAX_MESSAGES) : []
  const last = history.at(-1)
  if (!last || typeof last.text !== 'string' || !last.text.trim() || last.text.length > MAX_CHARS) {
    return NextResponse.json({ error: 'Send a short message.' }, { status: 400 })
  }

  if (!LIVE_AI) return NextResponse.json({ ...heuristic(last.text), mode: 'scripted' })

  try {
    const { object } = await generateObject({
      model: await pickModel(DEMO_MODEL),
      schema: resultSchema,
      instructions: SYSTEM,
      prompt: history.map((m) => `${m.from === 'student' ? 'Student' : 'Mentor'}: ${String(m.text).slice(0, MAX_CHARS)}`).join('\n'),
    })
    // Smaller models sometimes return the magnitude only; keep the sign in step with the label.
    const mag = Math.abs(object.score)
    const score = object.sentiment === 'negative' ? -mag : object.sentiment === 'positive' ? mag : object.score
    return NextResponse.json({ ...object, score, mode: 'live' })
  } catch (err) {
    console.error('[vm-demo] AI failed, using heuristic', err)
    return NextResponse.json({ ...heuristic(last.text), mode: 'scripted' })
  }
}
