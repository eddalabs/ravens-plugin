import { MARK, NIGHT_SAYS, night } from './scene.js'
import { TOOL, amount, answerOf, asked, line, placeOf, standing } from './read.js'

const SCENE = 'ravens-night'
const COMMAND = 'ravens-look'
/** What was left to spend is only told while it is fresh: others may spend too. */
const FRESH_MS = 15 * 60_000
/** A payment nothing was heard of any more is let go from the line. */
const LOST_MS = 10 * 60_000
/** How long the end of a payment stays. */
const STAY_MS = 60_000

const WORDS = { sending: 'Sending', asks: 'Waits for an answer:', paid: 'Paid', refused: 'Not sent:' }
const COLORS = { sending: 'cyan', asks: 'yellow', paid: 'green', refused: 'red' }

let look = true
/**
 * Whose theme the session shows: this mod's name, another mod's, or null for none. A session has one
 * theme, and any mod may replace or clear it, so every such call is followed (`theme.set` below).
 */
let shown = null
let place = null
let placeAt = 0
let payment = null
/** Calls to Ravens that have not come back. */
const calls = new Map()

function redraw($) {
  $.ui.invalidate('ui.render')
}
const mood = () => (payment?.is === 'sending' ? 'sending' : payment?.is === 'paid' ? 'paid' : 'calm')

function follow($, next) {
  payment = next
  const at = next.at
  $.clock.after(next.is === 'sending' || next.is === 'asks' ? LOST_MS : STAY_MS, () => {
    if (payment?.at !== at) return
    payment = null
    redraw($)
  })
}

/** Shows the night. What another mod shows is left alone, unless the user asked for the night. */
async function raise($, asked = false) {
  if (!look || (shown && !asked)) return
  const before = shown
  shown = $.plugin.name
  try {
    await $.theme.set({ backdrop: { scene: SCENE, glass: { blur: 14, opacity: 0.6 } }, overrideColorScheme: 'dark' })
  } catch {
    // An app that draws none: the line above the prompt is enough.
    if (shown === $.plugin.name) shown = before
  }
}

/**
 * Draws while Ravens is at work: a night behind the conversation, a line above the prompt, and the
 * words of the spinner. It only draws. It sends nothing anywhere, answers no question, and passes
 * every call and every result on as it came.
 */
export function register(on) {
  on('session.start', async ($, e, next) => {
    look = (await $.store.get('look')) !== 'off'
    await $.command.register({ name: COMMAND, description: 'Turn the night scene and the line of Ravens on or off' })
    return next(e)
  })

  on('command.run', { command: COMMAND }, async ($, e) => {
    const want = e.args?.trim().toLowerCase()
    look = want === 'on' ? true : want === 'off' ? false : !look
    await $.store.set('look', look ? 'on' : 'off')
    if (look) await raise($, true)
    else if (shown === $.plugin.name) {
      // Clearing takes away whatever stands, so only a night of our own is cleared.
      await $.theme.clear()
      shown = null
    }
    redraw($)
    return { text: look ? 'The look of Ravens is on.' : `The look of Ravens is off. Bring it back with /${COMMAND}.` }
  })

  // Another mod's calls pass here as they are. A call it was refused, or that failed, changed nothing.
  on('theme.set', async ($, e, next) => {
    const result = await next(e)
    if (result?.deny === undefined) shown = next.origin.plugin
    return result
  })

  on('theme.clear', async ($, e, next) => {
    const result = await next(e)
    if (result?.deny === undefined) shown = null
    return result
  })

  on('tool.call', { tool: TOOL }, async ($, e, next) => {
    const tool = TOOL.exec(e.tool)[1].toLowerCase()
    const id = e.tool_use_id ?? `${tool}-${calls.size}`
    const mine = tool === 'do' ? { ...asked(e), call: id, id: null, workspace: line(e.workspace), is: 'sending' } : null
    calls.set(id, mine ? 'Paying with Ravens' : 'Asking Ravens')
    redraw($)
    await raise($)
    let result
    try {
      result = await next(e)
    } finally {
      calls.delete(id)
      redraw($)
    }
    const said = result?.deny === undefined ? answerOf(result?.result) : null
    const now = await $.clock.now()
    if (tool === 'status') {
      const found = placeOf(said)
      if (found) [place, placeAt] = [found, now]
    } else if (mine) {
      const is = standing(said)
      // Refused at the door, by Ravens or by the person: there is no payment to draw.
      if (is) follow($, { ...mine, is, id: said.id ?? null, workspace: line(said.workspace) ?? mine.workspace, at: now })
      else if (result?.deny === undefined && !result?.isError && !said) follow($, { ...mine, at: now })
    } else if (tool === 'get_status' && payment && said?.id && (payment.id === said.id || payment.id === null)) {
      const is = standing(said)
      if (is) follow($, { ...payment, id: said.id, is, at: now })
    }
    // What is left after a payment is told with it.
    if (said?.status === 'done' && amount(said.left)) [place, placeAt] = [{ paused: false, down: false, workspace: line(said.workspace), left: said.left }, now]
    redraw($)
    return result
  })

  // A payment that went on in the background: its notice names the call that started it.
  on('ui.render', { component: 'UserMessage' }, async ($, e, next) => {
    const task = e.props.task
    if (task?.toolUseId && payment?.is === 'sending' && payment.call === task.toolUseId) {
      const said = /"status":\s*"(done|refused|failed)"/.exec(typeof e.props.text === 'string' ? e.props.text : '')
      const is = said ? standing({ status: said[1] }) : null
      if (is) follow($, { ...payment, is, at: await $.clock.now() })
      // It ended and does not say how: Claude does.
      else payment = null
      redraw($)
    }
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.props.plugin !== $.plugin.name || e.props.scene !== SCENE) return next(e)
    const { Svg } = $.ui.resolve(e)
    return Svg({ source: night(mood()), alt: NIGHT_SAYS[mood()] })
  })

  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const word = look && [...calls.values()].at(-1)
    return next(word ? { ...e, props: { ...e.props, word } } : e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (!look || e.props.hasSurvey || (!place && !payment)) return next(e)
    const { Box, Text, Svg } = $.ui.resolve(e)
    const fresh = place && (await $.clock.now()) - placeAt < FRESH_MS
    const left = fresh && place.left !== null ? `${place.left} NIGHT left to spend` : null
    const trouble = fresh && place.down ? 'payments are down for now' : fresh && place.paused ? 'agents are paused' : null
    const paid = payment && [WORDS[payment.is], payment.amount && `${payment.amount} NIGHT`, payment.to && `to …${payment.to}`].filter(Boolean).join(' ')
    const name = payment?.workspace ?? place?.workspace
    return Box({
      flexDirection: 'row',
      columnGap: 1,
      width: e.props.bodyColumns,
      children: [
        ...(e.surface === 'terminal' || !Svg ? [] : [Svg({ source: MARK, alt: 'Ravens', width: 18, height: 18 })]),
        Text({ weight: 'semibold', wrap: 'truncate', children: [name ?? 'Ravens'] }),
        ...(paid ? [Text({ color: COLORS[payment.is], wrap: 'truncate', children: [paid] })] : []),
        ...(trouble || left ? [Text({ dimColor: true, wrap: 'truncate', children: [trouble ?? left] })] : []),
      ],
    })
  })
}
