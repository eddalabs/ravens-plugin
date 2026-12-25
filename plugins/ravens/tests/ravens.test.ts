import { expect, mock, test } from 'claude-code/testing'
import { night } from '../hooks/scene.js'
import { TOOL, answerOf, placeOf } from '../hooks/read.js'

const DO = 'mcp__plugin_ravens_ravens__do'
const STATUS = 'mcp__plugin_ravens_ravens__status'
const TO = 'mn_addr_preview1qqqqqqqqabc123'
const PAY = { tool: DO, tool_use_id: 'call-1', action: 'send', params: { amount: '2', to: TO } }
const said = (data: unknown) => ({ result: { content: [{ type: 'text', text: JSON.stringify(data) }], isError: false } })

const BAND = {
  plugin: 'ravens',
  component: 'AbovePrompt',
  requestId: 'ravens',
  viewport: { columns: 100, rows: 30 },
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 5, bodyColumns: 80, scroll: { offset: 0, bodyRows: 5 }, view: {} },
} as const
const SKY = { plugin: 'ravens', component: 'Backdrop', requestId: 'backdrop', surface: 'desktop', props: { scene: 'ravens-night', plugin: 'ravens', glass: false } } as const

/** Claude Code as the tests need it: `answers` holds what each tool says. */
function app(on: any, answers: Record<string, unknown>, store: Record<string, unknown> = {}) {
  const seen = { themes: [] as unknown[], cleared: 0, saved: new Map(Object.entries(store)) }
  const clock = mock.clock(on)
  on('store.get', ($: any, e: any) => ({ value: seen.saved.get(e.key) }))
  on('store.set', ($: any, e: any) => (seen.saved.set(e.key, e.value), { value: undefined }))
  on('command.register', () => ({ value: undefined }))
  on('session.start', () => ({ cwd: '/work' }))
  on('theme.set', ($: any, e: any) => (seen.themes.push(e), { value: { isDrawn: true, requestId: 'backdrop' } }))
  on('theme.clear', () => ((seen.cleared += 1), { value: { isDrawn: false, reason: 'the theme is cleared' } }))
  on('tool.call', ($: any, e: any) => answers[e.tool] ?? { result: 'ok' })
  return { seen, clock }
}
const start = ($: any) => $.session.start({ surface: 'desktop', isInteractive: true, cwd: '/work' })
const has = async ($: any, text: RegExp, surface = 'terminal') => {
  const ui = await $.ui.mount({ ...BAND, surface })
  const found = await ui.find({ type: 'Text', text })
  await ui.unmount()
  return found !== undefined
}

test('knows the tools of Ravens and no others', () => {
  for (const name of [DO, 'mcp__ravens__do', 'mcp__Ravens__get_status', 'mcp__claude_ai_Ravens__show']) expect(TOOL.test(name)).toBe(true)
  for (const name of ['Bash', 'mcp__github__do', 'mcp__ravens__card_tap', 'mcp__notravens__do']) expect(TOOL.test(name)).toBe(false)
})

test('nothing changes until Ravens is used', async ($, on) => {
  const { seen } = app(on, {})
  await start($)
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  expect(seen.themes).toEqual([])
  expect(await has($, /./)).toBe(false)
})

test('the night comes once, with what the user may spend', async ($, on) => {
  const { seen, clock } = app(on, { [STATUS]: said({ access: 'active', workspace: 'Edda', role: 'member', can_pay_now: '5', your_allowance: { left: '18', amount: '20' } }) })
  await start($)
  await $.tool.call({ tool: STATUS, tool_use_id: 'a' })
  await $.tool.call({ tool: STATUS, tool_use_id: 'b' })
  expect(seen.themes).toHaveLength(1)
  for (const surface of ['terminal', 'desktop', 'vscode']) {
    expect(await has($, /^Edda$/, surface)).toBe(true)
    expect(await has($, /^18 NIGHT left to spend$/, surface)).toBe(true)
  }
  // Others may spend too, so an old number is not told.
  await clock.advance(16 * 60_000)
  expect(await has($, /left to spend/)).toBe(false)
})

test('a payment is drawn as it went, and its result reaches Claude as it came', async ($, on) => {
  const answer = said({ id: 'j1', status: 'done', workspace: 'Edda', left: '16', transaction: 'ab' })
  const { clock } = app(on, { [DO]: answer })
  await start($)
  expect(await $.tool.call(PAY)).toEqual(answer)
  expect(await has($, /^Paid 2 NIGHT to …abc123$/)).toBe(true)
  expect(await has($, /^16 NIGHT left to spend$/)).toBe(true)
  const sky = await $.ui.mount(SKY)
  expect((await sky.find({ type: 'Svg' })).props.alt).toMatch(/moon is bright/)
  await clock.advance(61_000)
  expect(await has($, /^Paid/)).toBe(false)
})

test('a queued payment, and its end by get_status', async ($, on) => {
  const answers: Record<string, unknown> = { [DO]: said({ id: 'j1', status: 'queued', workspace: 'Edda' }) }
  app(on, answers)
  await start($)
  await $.tool.call(PAY)
  expect(await has($, /^Sending 2 NIGHT/)).toBe(true)
  answers.mcp__plugin_ravens_ravens__get_status = said({ id: 'other', status: 'refused' })
  await $.tool.call({ tool: 'mcp__plugin_ravens_ravens__get_status', tool_use_id: 'x', id: 'other' })
  expect(await has($, /^Sending 2 NIGHT/)).toBe(true)
  answers.mcp__plugin_ravens_ravens__get_status = said({ id: 'j1', status: 'refused' })
  await $.tool.call({ tool: 'mcp__plugin_ravens_ravens__get_status', tool_use_id: 'y', id: 'j1' })
  expect(await has($, /^Not sent: 2 NIGHT/)).toBe(true)
})

for (const [name, answer, words] of [
  ['one that waits for approval', said({ id: 'j', status: 'needs_approval', workspace: 'Edda' }), /^Waits for an answer: 2 NIGHT/],
  ['one that was refused', said({ id: 'j', status: 'refused', workspace: 'Edda' }), /^Not sent: 2 NIGHT/],
  ['one refused at the door', { result: { content: [{ type: 'text', text: '{"error":{"code":"over_limit"}}' }], isError: true }, isError: true }, null],
  ['one the user did not allow', { deny: 'no' }, null],
] as const) {
  test(`never says paid of ${name}`, async ($, on) => {
    app(on, { [DO]: answer })
    await start($)
    await $.tool.call(PAY)
    expect(await has($, /Paid|Sending/)).toBe(false)
    expect(await has($, words ?? /./)).toBe(words !== null)
  })
}

test('a payment in the background ends with its notice', async ($, on) => {
  app(on, { [DO]: { result: 'Running in the background.' } })
  await start($)
  await $.tool.call(PAY)
  expect(await has($, /^Sending 2 NIGHT/)).toBe(true)
  const row = await $.ui.mount({ component: 'UserMessage', requestId: 'm', surface: 'terminal', plugin: 'ravens', props: { text: 'Task finished: {"status": "done"}', origin: { kind: 'task-notification' }, isExpanded: false, task: { toolUseId: 'call-1', status: 'completed' } } } as any)
  await row.unmount()
  expect(await has($, /^Paid 2 NIGHT/)).toBe(true)
})

test('off is off, is kept, and takes the night away', async ($, on) => {
  const { seen } = app(on, { [STATUS]: said({ access: 'active', workspace: 'Edda', limits: { left: '3' } }) })
  await start($)
  await $.tool.call({ tool: STATUS, tool_use_id: 'a' })
  await $.command.run({ command: 'ravens-look', args: 'off' })
  expect(seen.cleared).toBe(1)
  expect(seen.saved.get('look')).toBe('off')
  expect(await has($, /Edda/)).toBe(false)
  await $.tool.call({ tool: STATUS, tool_use_id: 'b' })
  expect(seen.themes).toHaveLength(1)
})

/** Another plugin that sets a background of its own, and takes it away. */
const other = {
  name: 'other',
  register(on: any) {
    on('command.run', { command: 'paint' }, async ($: any) => (await $.theme.set({ backdrop: { scene: 'lagoon' } }), { text: 'painted' }))
    on('command.run', { command: 'plain' }, async ($: any) => (await $.theme.clear(), { text: 'plain' }))
  },
}
const scenes = (seen: { themes: any[] }) => seen.themes.map(theme => theme.backdrop.scene)
const run = ($: any, command: string, args = '') => $.command.run({ command, args })

test('leaves the background of another plugin alone', { plugins: [other] }, async ($, on) => {
  const { seen } = app(on, { [STATUS]: said({ access: 'active', workspace: 'Edda' }) })
  await start($)
  await run($, 'paint')
  await $.tool.call({ tool: STATUS, tool_use_id: 'a' })
  expect(scenes(seen)).toEqual(['lagoon'])
  expect(await has($, /^Edda$/)).toBe(true)
  await run($, 'ravens-look', 'off')
  expect(seen.cleared).toBe(0)
  // Once the other is gone, the night may come.
  await run($, 'ravens-look', 'on')
  await run($, 'paint')
  await run($, 'plain')
  await $.tool.call({ tool: STATUS, tool_use_id: 'b' })
  expect(scenes(seen)).toEqual(['lagoon', 'ravens-night', 'lagoon', 'ravens-night'])
})

test('on brings the night back after another plugin replaced it', { plugins: [other] }, async ($, on) => {
  const { seen } = app(on, { [STATUS]: said({ access: 'active', workspace: 'Edda' }) })
  await start($)
  await $.tool.call({ tool: STATUS, tool_use_id: 'a' })
  await run($, 'paint')
  await $.tool.call({ tool: STATUS, tool_use_id: 'b' })
  expect(scenes(seen)).toEqual(['ravens-night', 'lagoon'])
  await run($, 'ravens-look', 'on')
  expect(scenes(seen)).toEqual(['ravens-night', 'lagoon', 'ravens-night'])
  await run($, 'ravens-look', 'off')
  expect(seen.cleared).toBe(1)
})

test('reads only what it knows', () => {
  expect(answerOf('Running in the background')).toBe(null)
  expect(answerOf([{ type: 'text', text: '{"a":1}' }])).toEqual({ a: 1 })
  expect(placeOf({ pay_from: [] })).toBe(null)
  expect(placeOf({ access: 'active', workspace: 'A\nB', limits: { left: '<b>' } })).toEqual({ workspace: 'A B', left: null, paused: false, down: false })
})

test('the pictures hold nothing an app refuses', () => {
  for (const mood of ['calm', 'sending', 'paid']) {
    const svg = night(mood)
    expect(svg.length).toBeLessThan(131072)
    expect(svg).not.toMatch(/data:|<image|foreignObject|@import|href|<script|\son\w+=|url\((?!#)/)
  }
})
