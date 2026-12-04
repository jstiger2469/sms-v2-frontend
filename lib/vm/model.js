import { generateText } from 'ai'

// The AI Gateway only serves the models the team's plan covers (the free tier
// is a subset). Probe the preferred model, then cheaper ones, and remember the
// first that answers so each warm instance pays for at most one probe per TTL.
const CHAIN = [
  'anthropic/claude-sonnet-5.5',
  'anthropic/claude-haiku-5.5',
  'anthropic/claude-haiku-4.5',
  'openai/gpt-5-mini',
  'nvidia/nemotron-3.5-lightning-free',
]
const TTL = 10 * 60 * 1000
const cache = new Map()

async function probe(model) {
  try {
    await generateText({ model, prompt: 'Reply with OK.', maxOutputTokens: 16, maxRetries: 0 })
    return true
  } catch (e) {
    console.warn('[vm-model] unavailable', model, String(e?.message || e).slice(0, 120))
    return false
  }
}

/** Returns a usable AI Gateway model id, or null when none answers. */
export function pickModel(preferred) {
  const hit = cache.get(preferred)
  if (hit && Date.now() - hit.at < TTL) return hit.p
  const p = (async () => {
    for (const m of [...new Set([preferred, ...CHAIN])]) if (await probe(m)) return m
    return null
  })()
  cache.set(preferred, { at: Date.now(), p })
  return p
}
