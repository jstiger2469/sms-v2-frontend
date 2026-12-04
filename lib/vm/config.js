// Feature switches for the /virtual-mentor marketing page.
// Live AI stays off until VM_LIVE_AI=1 is set, so nothing is billed by accident;
// the page falls back to a scripted experience when it's off.

export const LIVE_AI = process.env.VM_LIVE_AI === '1'

// AI Gateway model ids ("provider/model"); override per environment if needed.
export const RECEPTIONIST_MODEL = process.env.VM_RECEPTIONIST_MODEL || 'anthropic/claude-sonnet-5.5'
export const DEMO_MODEL = process.env.VM_DEMO_MODEL || 'anthropic/claude-sonnet-5.5'

export const LEAD_TO = process.env.VM_LEAD_TO || 'inxcess1@gmail.com'
export const LEAD_FROM = process.env.VM_LEAD_FROM || 'GoMentor <leads@gomentor.tech>'

// Abuse limits for the public endpoints
export const MAX_MESSAGES = 24
export const MAX_CHARS = 600
