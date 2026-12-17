# PulseOps

A decision-focused service operations dashboard built for the ID8NXT full-stack take-home assignment. It turns 30 days of usage data across eight services into a compact morning view: three key metrics, an interactive performance trend, an automatically prioritized service, and a risk-prioritized health table.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or `http://127.0.0.1:3000` in dev). The entire application starts with one command after dependencies are installed.

```bash
npm test
npm run build
```

## Architecture

```text
src/
├── app/                    Next.js App Router pages and API routes
├── components/
│   ├── dashboard/         Feature-level dashboard components
│   └── ui/                Small reusable primitives
├── data/                   Replaceable raw-data source
└── lib/usage/             Domain types, normalization, analytics, and queries
```

The UI never works directly with raw records. Data follows a small pipeline:

1. `data/service-usage.ts` supplies the source records.
2. `normalize.ts` validates and repairs known rough edges.
3. `analytics.ts` computes weighted metrics, trends, and health status.
4. `service.ts` applies query filters and creates the API response.
5. `GET /api/usage` serves the dashboard and supports `service`, `region`, `from`, `to`, and `search` query parameters.

This keeps the raw-data format replaceable, business rules testable, and presentation components focused on display and interaction.

## Decisions that help an operator act

- **Total requests** gives immediate traffic context and a period-over-period change.
- **Success rate** measures customer-facing reliability, weighted by request volume.
- **Weighted p95 latency** makes performance degradation visible.
- **Needs attention** automatically promotes the riskiest service, based on reliability and the recent latency trend.
- The service table is ordered by operational risk instead of alphabetically.
- Filters update every view together (service, region, date range, and search), sync with URL query parameters for shareable/reloadable SSR views, and validate date ranges (`400` on invalid or inverted dates).
- **Interactive chart inspection** reveals daily requests, errors, success rate, and p95 latency on hover or keyboard focus.
- **Row actions & diagnostics** let an operator focus by service or region, copy a one-line status summary, or open a diagnostics dialog with threshold rationale and per-service data quality notes.

## Data handling

The original `service-usage.json` is committed under `src/data` and isolated behind `getRawUsageData()`. It contains 241 source rows covering October 1–30, 2026 across eight logical services and four regions.

The source includes several rough edges handled explicitly by the normalization layer:

- One exact duplicate is removed before aggregation.
- `Payments-API` is canonicalized to the same service as `payments-api`.
- Two missing `p95_ms` values are imputed with the median for their respective service, retaining otherwise valid traffic and cost data.
- One negative `cost_usd` value is clamped to zero and reported.
- The missing `web-gateway` record for October 19 is reported as a coverage gap and deliberately left unfilled.
- Numeric boundaries are validated before analytics run.

The footer exposes the total count of source issues handled, each service's diagnostics dialog surfaces its own normalization and coverage-gap notes, and automated tests (6 test files, 12 tests) cover normalization, weighted aggregation, query/API validation, URL sync, chart tooltips, and row actions.

## If I had more time

I would persist the normalized records in a small database and pre-aggregate common time windows. That would let the same interface scale from hundreds to millions of records without moving the contract or dashboard components, while also enabling saved views, alert acknowledgement, and drill-down incident timelines.
