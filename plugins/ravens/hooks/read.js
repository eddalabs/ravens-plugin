/** What Ravens' tools say, read for the drawing. Nothing here changes a call or what Claude reads. */

/** `do` of Ravens, wherever it came from: this plugin, a connector of claude.ai, or one added by hand. */
export const TOOL = /^mcp__(?:\w+_)?ravens__(status|request_access|do|ask_for_more|get_status|help|show|propose_change)$/i

const isRecord = (x) => !!x && typeof x === 'object' && !Array.isArray(x)

/** The answer of a tool as the record it is, or null when it is anything else (an error, a note that it goes on in the background). */
export function answerOf(result) {
  if (isRecord(result)) {
    if (isRecord(result.structuredContent)) return result.structuredContent
    if (Array.isArray(result.content)) return answerOf(result.content)
    return null
  }
  const texts = typeof result === 'string' ? [result] : Array.isArray(result) ? result.map((block) => block?.text) : []
  for (const text of texts) {
    if (typeof text !== 'string' || !text.trimStart().startsWith('{')) continue
    try {
      const read = JSON.parse(text)
      if (isRecord(read)) return read
    } catch {
      // Not ours to read.
    }
  }
  return null
}

const amount = (x) => (typeof x === 'string' && /^\d{1,20}(\.\d{1,6})?$/.test(x) ? x : null)
/** One line, and not a long one: a name is written by people. */
const line = (x) => (typeof x === 'string' ? x.replace(/[\p{C}\p{Z}]+/gu, ' ').trim().slice(0, 40) : '') || null

/** Which workspace, and what this person has left to spend there. A member is told of their own allowance alone. */
export function placeOf(status) {
  if (!status || status.pay_from || typeof status.access !== 'string') return null
  const left = status.your_allowance ? (amount(status.your_allowance.left) ?? amount(status.can_pay_now) ?? amount(status.limits?.left)) : (amount(status.can_pay_now) ?? amount(status.limits?.left))
  return { workspace: line(status.workspace), left: status.access === 'active' ? left : null, paused: status.paused === true, down: isRecord(status.payments_down) }
}

const ENDS = { done: 'paid', refused: 'refused', failed: 'refused', needs_approval: 'asks' }
/** How a payment stands: `sending`, `asks`, `paid` or `refused`. Null when it does not say. */
export const standing = (job) => ENDS[job?.status] ?? (['queued', 'running', 'pending'].includes(job?.status) ? 'sending' : null)

/** A payment as `do` was asked for it. */
export const asked = (input) => ({ amount: amount(input?.params?.amount), to: typeof input?.params?.to === 'string' ? line(input.params.to.slice(-6)) : null })
export { amount, line }
