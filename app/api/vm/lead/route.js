import { NextResponse } from 'next/server'
import { deliverLead } from '@/lib/vm/leads'

// Used by the scripted receptionist (when live AI is off).
export async function POST(req) {
  const body = await req.json().catch(() => null)
  try {
    const { delivered } = await deliverLead(body, 'guided intake')
    return NextResponse.json({ ok: true, delivered })
  } catch (err) {
    if (err?.name === 'ZodError') {
      return NextResponse.json({ error: 'Please check your name and email.' }, { status: 400 })
    }
    console.error('[vm-lead] failed', err)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
