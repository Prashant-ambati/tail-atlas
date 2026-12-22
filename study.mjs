import { drawdowns } from './model.mjs'
export function loss(path) {
  let wealth = 1,
    peak = 1,
    worst = 0
  for (const r of path) {
    wealth *= 1 + r
    peak = Math.max(peak, wealth)
    worst = Math.max(worst, 1 - wealth / peak)
  }
  return worst
}
export function study([block, years, threshold, seed], data) {
  const r = data.slice(1).map((p, i) => p[1] / data[i][1] - 1)
  const rows = [],
    h = 12 * years
  for (let i = 240; i + h <= r.length; i += h) {
    const training = r.slice(i - 240, i)
    const actual = loss(r.slice(i, i + h)),
      event = Number(actual >= threshold / 100)
    const estimate = (b) =>
      drawdowns(training, b, h, seed + i, 2000).filter(
        (x) => x >= threshold / 100,
      ).length / 2000
    const p = estimate(block),
      q = estimate(1)
    rows.push([
      data[i + 1][0].slice(0, 7),
      100 * actual,
      event,
      100 * p,
      100 * q,
      (p - event) ** 2,
      (q - event) ** 2,
    ])
  }
  return rows
}
export const title = 'How well did breach probabilities predict losses?'
export const headers = [
  'Start',
  'Realized loss %',
  'Breach',
  'Block %',
  'IID %',
  'Block Brier',
  'IID Brier',
]
export const detail =
  'Fit on the prior 240 returns. Forecast each complete, non-overlapping horizon with 2,000 paths per method. Brier score is squared probability error, lower is better. A breach means drawdown reached your threshold. Long horizons leave very few observations.'
export const defaults = [12, 5, 30, 42]
export function summary(rows) {
  const mean = (j) =>
    (rows.reduce((a, r) => a + r[j], 0) / rows.length).toFixed(4)
  return (
    rows.length +
    ' horizons · Mean Brier score · Block ' +
    mean(5) +
    ' / Independent ' +
    mean(6)
  )
}

// Resample paired observations in circular two-period blocks. Preserve
// contemporaneous covariance. These are descriptive intervals only.
function interval(differences, scale) {
  if (differences.length < 10)
    return 'Too few periods for a resampling interval.'
  let state = 9237
  const n = differences.length
  const means = Array.from({ length: 4000 }, () => {
    let sum = 0
    for (let i = 0; i < n; i += 2) {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0
      const j = Math.floor((state * n) / 4294967296)
      sum += differences[j]
      if (i + 1 < n) sum += differences[(j + 1) % n]
    }
    return sum / n
  }).sort((a, b) => a - b)
  return (
    '95% paired block interval [' +
    means[99].toFixed(scale) +
    ', ' +
    means[3899].toFixed(scale) +
    ']'
  )
}
export const uncertainty = (rows) =>
  'Mean block minus IID Brier score · ' +
  interval(
    rows.map((r) => r[5] - r[6]),
    4,
  )
