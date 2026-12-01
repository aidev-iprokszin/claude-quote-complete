import { expect, test } from 'claude-code/testing'

const REPLY = [
  'New test: `tests/unit/test_old_kubeconfig.yml`. Branch `fix/step2-minors`.',
  'Run `./setup.sh verify` then `tests/static.sh`.',
  '```bash',
  'echo `not-a-term`',
  '```',
].join('\n')

// Stands for the engine's editor: applies the splice, cursor after it.
function engineEdit(on: any) {
  on('prompt.edit', (_: unknown, e: any) => {
    const text = e.text.slice(0, e.start) + e.inputText + e.text.slice(e.end)
    return { text, cursor: e.start + e.inputText.length }
  })
}

async function reply($: any, answer: string) {
  await $.turn.complete({ answer, durationMs: 1, isAborted: false, turnId: 't', reason: 'answer' })
}

async function type($: any, before: string, typed: string) {
  return $.prompt.edit({
    origin: { kind: 'composer' },
    text: before,
    cursor: before.length,
    start: before.length,
    end: before.length,
    inputText: typed,
  })
}

test('typing a prefix of a blue term shows the rest as ghost text', async ($, on) => {
  engineEdit(on)
  on('turn.complete', (_: unknown, e: any) => ({ text: e.answer }))
  await reply($, REPLY)

  const r = await type($, 'look at te', 's')
  expect(r.text).toBe('look at tes')
  expect(r.decorations?.[0]?.virtualText).toBe('ts/unit/test_old_kubeconfig.yml')
  expect(r.decorations?.[0]?.dimColor).toBe(true)
})

test('narrowing: more letters switch to the term that still matches', async ($, on) => {
  engineEdit(on)
  on('turn.complete', (_: unknown, e: any) => ({ text: e.answer }))
  await reply($, REPLY)

  const r = await type($, 'tests/s', 't')
  expect(r.decorations?.[0]?.virtualText).toBe('atic.sh')
})

test('a backtick before the word and case do not matter', async ($, on) => {
  engineEdit(on)
  on('turn.complete', (_: unknown, e: any) => ({ text: e.answer }))
  await reply($, REPLY)

  const r = await type($, 'see `FI', 'X')
  expect(r.decorations?.[0]?.virtualText).toBe('/step2-minors')
})

test('no ghost for fenced code, @ mentions, single letters or no match', async ($, on) => {
  engineEdit(on)
  on('turn.complete', (_: unknown, e: any) => ({ text: e.answer }))
  await reply($, REPLY)

  for (const [before, typed] of [['no', 't'], ['@te', 's'], ['', 't'], ['zz', 'z']] as const) {
    const r = await type($, before, typed)
    expect(r.decorations ?? []).toEqual([])
  }
})

test('a new reply replaces the previous reply\'s terms', async ($, on) => {
  engineEdit(on)
  on('turn.complete', (_: unknown, e: any) => ({ text: e.answer }))
  await reply($, REPLY)
  await reply($, 'Now see `tests/unit/test_archives_link.yml`.')

  const r = await type($, 'tests/u', 'n')
  expect(r.decorations?.[0]?.virtualText).toBe('it/test_archives_link.yml')

  const gone = await type($, 'fi', 'x')
  expect(gone.decorations ?? []).toEqual([])
})

test('a reply with no blue terms empties the list', async ($, on) => {
  engineEdit(on)
  on('turn.complete', (_: unknown, e: any) => ({ text: e.answer }))
  await reply($, REPLY)
  await reply($, 'Done, nothing to quote here.')

  const r = await type($, 'fi', 'x')
  expect(r.decorations ?? []).toEqual([])
})

test('a turn with no visible text keeps the list', async ($, on) => {
  engineEdit(on)
  on('turn.complete', (_: unknown, e: any) => ({ text: e.answer }))
  await reply($, REPLY)
  await reply($, '')

  const r = await type($, 'fi', 'x')
  expect(r.decorations?.[0]?.virtualText).toBe('/step2-minors')
})
