import { drawdowns } from './model.mjs'
import assert from 'node:assert/strict'
assert.deepEqual(drawdowns([-0.5], 2, 3, 1, 3), [0.875, 0.875, 0.875])
assert.deepEqual(drawdowns([0.1], 1, 5, 42, 2), [0, 0])
const sample = () => drawdowns([0.1, -0.05, -0.3], 2, 10, 17, 100)
assert.deepEqual(sample(), sample())
assert.ok(
  sample().every((v, i, a) => v >= 0 && v <= 1 && (!i || a[i - 1] <= v)),
)
