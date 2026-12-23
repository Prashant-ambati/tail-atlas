import test from 'node:test'
import assert from 'node:assert/strict'
import { run, parsePrices, parseProject } from './core.mjs'
import { initial, presets } from './engine.mjs'
import { readFileSync } from 'node:fs'
const id = new URL('.', import.meta.url).pathname.split('/').at(-2)
const sample = initial.legs
  ? []
  : parsePrices(readFileSync('prices.csv', 'utf8'))
test('Project file round-trip preserves calculations', () => {
  for (const state of Object.values(presets)) {
    const csv = sample.length
      ? ['Date,Price', ...sample.map((x) => x.join(','))].join('\n')
      : null
    const project = parseProject(
      JSON.stringify({
        app: id,
        state,
        format: 1,
        csv,
        custom: csv ? 'local.csv' : '',
      }),
      id,
      sample,
    )
    assert.deepEqual(run(project.state, project.data), run(state, sample))
  }
  assert.throws(() => parseProject('{"format":1,"app":"wrong"}', id, sample))
})
test('Reject missing months, bad calendar dates, negative prices and invalid settings', () => {
  const series = Array.from(
    { length: 36 },
    (_, i) =>
      new Date(Date.UTC(2000, i, 1)).toISOString().slice(0, 10) + ',100',
  )
  const raw = 'Date,Price\n' + series.join('\n')
  assert.equal(parsePrices(raw).length, 36)
  for (const invalid of [
    raw.replace('2000-01-01', '2000-01-32'),
    raw.replace('2000-02-01', '2000-03-01'),
    raw.replace(',100', ',-2'),
  ])
    assert.throws(() => parsePrices(invalid))
  assert.throws(() => run({ values: initial.values.map(() => null) }, sample))
})
test('All cash eliminates drawdown and unit block matches IID', () => {
  const a = run({ values: [12, 5, 30, 42, 100000, 0, 95] }, sample)
  assert.equal(a.details.length, 0)
  assert.equal(a.rows[1][1], 0)
  const b = run(presets['Independent months'], sample)
  assert.ok(b.rows.every((r) => r[1] === r[2]))
})
test('Detect peak, trough and recovery', () => {
  const r = run(
    { ...initial, values: [1, 1, 10, 3, 10000, 100, 95] },
    [100, 50, 100, 80].map((v, i) => [String(i), v]),
  )
  assert.deepEqual(r.details[0], ['0', '1', '2', 50, 5000])
  assert.equal(r.details[1][2], 'Open')
})
