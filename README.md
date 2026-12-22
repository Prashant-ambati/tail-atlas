# Tail Atlas

How deep could the worst loss from a peak get?

[Open interactive demo](https://prashant-ambati.github.io/tail-atlas/)

Each curve summarizes 5,000 simulated paths. Breach rate uses your threshold and the block sample. Set block length to one to align both curves. Large losses are measured from the highest prior monthly wealth.

## Method and limits

S&P 500 monthly average prices · Jan 1950 – Dec 2025 · excludes dividends and inflation. Monthly averages are proxies, not executable quotes.

Sample uniformly chosen starting indices with replacement and copy consecutive simple returns, wrapping at the end. Repeat until the horizon is full. A seeded 32-bit linear congruential generator enables replay. Report nearest-rank quantiles and the average of the largest 250 losses. Resampling assumes historical regimes recur and cannot capture unprecedented shocks.

[Source CSV](https://github.com/datasets/s-and-p-500/blob/main/data/data.csv) · [PDDL](https://opendatacommons.org/licenses/pddl/). Keep Date and SP500 for 1950–2025 inclusive. The early history includes a predecessor series.

## Reproduce

Run `node --test` with Node 20+ and `python3 -m http.server 8000`. Open http://localhost:8000. No dependencies or API keys. Export the plotted data with CSV.

Default inputs: Block · months = 12, Horizon · years = 5, Loss threshold · % = 30, Random seed = 42. Educational model only.
