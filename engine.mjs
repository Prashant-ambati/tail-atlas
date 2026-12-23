import { drawdowns } from './model.mjs'
export const inputs = [
  ['Block · months', 1, 36, 1],
  ['Horizon · years', 1, 20, 1],
  ['Loss threshold · %', 1, 99, 1],
  ['Random seed', 1, 999999, 1],
  ['Capital · $', 100, 10000000, 100],
  ['Market allocation · %', 0, 100, 1],
  ['Confidence · %', 90, 99, 1],
]
export const initial = { values: [12, 5, 30, 42, 100000, 100, 95] }
export const presets = {
  'Full exposure': initial,
  'Half cash': { values: [12, 5, 30, 42, 100000, 50, 95] },
  'Independent months': { values: [1, 5, 30, 42, 100000, 100, 95] },
}
export function compute({ values }, data) {
  const [block, years, threshold, seed, capital, weight, level] = values
  const returns = data
    .slice(1)
    .map((r, i) => ((r[1] / data[i][1] - 1) * weight) / 100)
  if (block > returns.length) throw Error('Block exceeds available months.')
  const n = 10000
  const a = drawdowns(returns, block, years * 12, seed, n),
    b = block === 1 ? a : drawdowns(returns, 1, years * 12, seed, n)
  const risk = a[level * 100 - 1],
    tail = a.slice(level * 100).reduce((s, x) => s + x, 0) / (n - level * 100)
  const pct = (x) => (100 * x).toFixed(2) + '%'
  const prob = (arr, x) => arr.filter((v) => v >= x).length / 100
  const rows = Array.from({ length: 101 }, (_, i) => [
    i,
    prob(a, i / 100),
    prob(b, i / 100),
  ])
  let high = 1,
    wealth = 1,
    peak = data[0][0],
    episode = null
  const details = []
  for (let i = 1; i < data.length; i++) {
    wealth *= 1 + returns[i - 1]
    const date = data[i][0]
    if (wealth >= high) {
      if (episode) {
        episode[2] = date
        details.push(episode)
        episode = null
      }
      high = wealth
      peak = date
    } else if (!episode || 1 - wealth / high > episode[3])
      episode = [peak, date, 'Open', 1 - wealth / high]
  }
  if (episode) details.push(episode)
  details.sort((a, b) => b[3] - a[3])
  return {
    stats: [
      ['Median loss', pct(a[4999])],
      [level + 'th percentile', pct(risk)],
      ['Worst ' + (100 - level) + '% mean', pct(tail)],
      ['Breach chance', rows[threshold][1].toFixed(2) + '%'],
    ],
    labels: ['Drawdown (%)', 'Block sample', 'Independent'],
    rows,
    caption: 'Chance of reaching a loss threshold · %',
    note:
      'At the ' +
      level +
      'th percentile the peak-to-trough loss is equivalent to $' +
      Math.round(capital * risk).toLocaleString('en-US') +
      ' on a peak of $' +
      capital.toLocaleString('en-US') +
      '. The table uses the observed history at this allocation.',
    heads: ['Peak', 'Trough', 'Recovered', 'Loss (%)', 'Equivalent USD'],
    details: details.map(([p, t, e, l]) => [p, t, e, l * 100, l * capital]),
  }
}
