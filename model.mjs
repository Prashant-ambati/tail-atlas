export function drawdowns(returns, block, horizon, seed, count = 5000) {
  let state = seed
  function random() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
  return Array.from({ length: count }, () => {
    let index,
      wealth = 1,
      peak = 1,
      worst = 0
    for (let i = 0; i < horizon; i++) {
      if (i % block === 0) index = Math.floor(random() * returns.length)
      wealth *= 1 + returns[index++ % returns.length]
      peak = Math.max(peak, wealth)
      worst = Math.max(worst, 1 - wealth / peak)
    }
    return worst
  }).sort((a, b) => a - b)
}
export function run([block, years, threshold, seed], data) {
  const r = data.slice(1).map((p, i) => p[1] / data[i][1] - 1)
  const samples = [block, 1].map((b) => drawdowns(r, b, years * 12, seed))
  const rows = Array.from({ length: 101 }, (_, i) => [
    i,
    ...samples.map(
      (s) => (100 * s.filter((x) => x >= i / 100).length) / s.length,
    ),
  ])
  const [s] = samples
  const pct = (x) => (100 * x).toFixed(1) + '%'
  return {
    rows,
    stats: [
      pct(s[2499]),
      pct(s[4749]),
      pct(s.slice(4750).reduce((a, b) => a + b, 0) / 250),
      rows[threshold][1].toFixed(1) + '%',
    ],
  }
}
