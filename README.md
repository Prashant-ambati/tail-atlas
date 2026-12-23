# Tail Atlas

[Standalone showcase](https://prashant-ambati.github.io/tail-atlas/showcase/) · **[Open application](https://prashant-ambati.github.io/tail-atlas/)** · [Research and validation](https://prashant-ambati.github.io/tail-atlas/research.html) · [Native benchmark](native/)

Simulate 10,000 paths per sampling method, compare drawdown probabilities and inspect actual peak, trough and recovery months for a monthly rebalanced allocation.

[![Workspace preview](workspace.png)](https://prashant-ambati.github.io/tail-atlas/)

## Workflow

Set the block length to one month to reproduce the independent curve with the same seed. Change the block to twelve to preserve clusters within a sampled year. Compare with the half-cash preset.

Cash earns zero. Fractional peak-to-trough losses are converted to USD against the entered reference peak. Confidence selects the nearest-rank percentile. Worst-tail mean averages losses strictly above the rank by sorted index, including ties. Circular blocks wrap at the end. Historical episodes use the supplied series rather than simulated samples. The original research panel uses its own 5,000-path experiment.

Use **Import CSV** to load a single price series (24–2,400 consecutive months). The header must be `Date,Price`, `Date,Close` or `Date,SP500`. Dates must be ISO YYYY-MM-DD, prices positive, ascending by observation date. One row per month. The bundled price index excludes dividends and inflation. [Sample CSV](prices.csv).

Run the analysis after editing inputs. **Save run** stores a copy in local browser storage. **Library** lets you restore, compare or remove saved runs. Export the chart and result table as CSV or print the report. **Export project** includes parameters and any imported prices in a JSON file. Use **Open file** on another device to reproduce the inputs. Keep files containing private data confidential. Clearing browser storage removes saved runs. There is no account sync, price feed or brokerage connection.

## Run locally

Serve the repository root with `python3 -m http.server 8000` and open http://localhost:8000. Run `node --test` with Node 20+. The app uses local modules and bundled fonts. No server-side processing or API keys. Educational analysis only.

## Research archive

The research view uses separate settings. Open it to change the original study inputs, copy a scenario link or inspect the C++ replay.

[Explore the C++ replay](https://prashant-ambati.github.io/tail-atlas/#replay) · [Native code and benchmark](native/)

**What happens in the worst 5% of exits?** At 250 ms delay, worst 5% mean cost rises from 1.813 to 4.815 basis points as sell order face increases from $10,000 to $1 million. Each scenario contains 3,539 complete simulated fills. Historical Deribit depth, one hour, January 1, 2024.

How deep could the worst loss from a peak get?

[Open research view](https://prashant-ambati.github.io/tail-atlas/research.html)

Each curve summarizes 5,000 simulated paths. Breach rate uses your threshold and the block sample. Set block length to one to align both curves. Large losses are measured from the highest prior monthly wealth.

## Does preserving serial dependence improve forecasts?

The default 30% drawdown threshold and five-year horizon produce **11 complete forecasts** from February 1970 to January 2025. Mean Brier loss was 0.2964 for twelve-month blocks versus 0.2751 for independent sampling. Lower is better. The descriptive interval for the paired difference is −0.0355 to +0.0654. This small sample cannot establish a winner.

### Forecast protocol

1. Take the 240 monthly returns immediately preceding each forecast. Reset wealth and its peak to one. Draw 2,000 paths per method from that history only. Offset the seed by the forecast start index.
2. Estimate the probability of reaching the chosen peak-to-trough loss within the selected horizon. Record one binary observation using actual subsequent monthly prices. Compute (probability − observation)².
3. Advance by the full horizon and drop the final incomplete period. A large selected block can exceed the forecast horizon, in which case each path uses one truncated block. The top chart instead fits all returns with 5,000 paths.

Tests inject a crash after the forecast cutoff and verify probabilities stay unchanged. Unit blocks must reproduce the IID baseline. Monthly sampling hides intramonth peaks and losses. The resampling interval excludes simulation and model-selection uncertainty.

### Uncertainty

Resample paired differences in circular blocks of two consecutive evaluation periods, truncating to the original length. Use 4,000 deterministic replicates and nearest-rank 2.5% and 97.5% quantiles. Suppress intervals below ten observations. Overlapping training histories can create longer dependence than the assumed block length. The interval is exploratory and does not adjust for trying multiple parameters. The input loader checks the SHA-256 digest, chronological continuity and positivity.

### Reproduce the validation table

[Interactive validation](https://prashant-ambati.github.io/tail-atlas/#research) · [Full precision results](validation.csv) · [Research code](study.mjs) · [Tests](research.test.mjs)

```sh
node --test
node report.mjs > reproduced.csv
diff -u validation.csv reproduced.csv
```

The browser worker and Node report share the same study function. The CSV snapshot uses the default settings. Last digits may vary with the math library.

## Method and limits

S&P 500 monthly average prices · Jan 1950 – Dec 2025 · excludes dividends and inflation. Monthly averages are proxies, not executable quotes.

Sample uniformly chosen starting indices with replacement and copy consecutive simple returns, wrapping at the end. Repeat until the horizon is full. A seeded 32-bit linear congruential generator enables replay. Report nearest-rank quantiles and the average of the largest 250 losses. Resampling assumes historical regimes recur and cannot capture unprecedented shocks.

[Source CSV](https://github.com/datasets/s-and-p-500/blob/main/data/data.csv) · [PDDL](https://opendatacommons.org/licenses/pddl/). Keep Date and SP500 for 1950–2025 inclusive. The early history includes a predecessor series.

## Reproduce

Run `node --test` with Node 20+ and `python3 -m http.server 8000`. Open http://localhost:8000. No dependencies or API keys. Export the plotted data with CSV.

Default inputs: Block · months = 12, Horizon · years = 5, Loss threshold · % = 30, Random seed = 42. Educational model only.
