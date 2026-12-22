import test from 'node:test'
import assert from 'node:assert/strict'
import { study, defaults, loss } from './study.mjs'
import { data } from './sample.mjs'
import { drawdowns } from './model.mjs'
test('The first forecast is unchanged by a crash in the test period', () => {
  const a = study(defaults, data)[0]
  const b = study(
    defaults,
    data.map(([d, p], i) => [d, i === 241 ? p * 0.01 : p]),
  )[0]
  assert.deepEqual(a.slice(3, 5), b.slice(3, 5))
  assert.ok(b[1] > 98 && a[1] < 98)
})
test('Unit blocks match IID including scores', () => {
  const rows = study([1, 1, 10, 42], data)
  assert.equal(rows.length, 55)
  for (const r of rows) {
    assert.equal(r[3], r[4])
    assert.equal(r[5], r[6])
    assert.ok(r[5] >= 0 && r[5] <= 1)
  }
})
test('Circular sample agrees with exhaustive two-month paths', () => {
  const s = drawdowns([-0.5, 0.5], 2, 2, 1, 500)
  assert.ok(s.every((x) => x === 0.5))
  assert.equal(loss([1, -0.5, -0.5, 4]), 0.75)
})
