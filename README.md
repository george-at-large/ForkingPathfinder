# ForkingPathfinder

A 20-minute forecasting challenge for 2027. Make 24 probabilistic predictions about AI, compute, robotics, policy, public opinion and the wider world.

## Pilot

Participants can answer in any order, expand the sources, save a browser-local draft and submit under an alias. Keep the receipt URL private. Anyone holding it can read that entry. The Share challenge button copies the clean invite. Feedback goes into a separate organiser-only table and can be attached to a question.

The entry deadline is 15 January 2027 at 23:59 UTC. The server enforces the cutoff and returns only a count before close on the standings endpoint. There are no emails, accounts or identity checks in this pilot. It relies on one entry per person by convention. Before a large public competition, add anti-abuse controls, identity verification and moderation.

## Contributing

Fork this repository and open a pull request against main. Keep any hosting configuration specific to your deployment out of your changes. No production credentials or participant records are needed. Use synthetic data for tests and issues.

- Edit the full question set in [lib/round.ts](lib/round.ts). Question numbers are permanent identifiers for this edition. Once submissions begin, preserve order, thresholds and wording. Document necessary clarifications.
- The [page](app/page.tsx), [styles](app/globals.css) and [trajectory illustration](app/paths.tsx) define the interface.
- The [API](app/api/pilot/route.ts) uses Cloudflare D1. See [schema](drizzle/0000_pilot.sql) for fields.
- [Scoring](lib/scoring.ts) includes the outcome registry, crowd median and empty model roster.
- A merge to GitHub does not change the hosted pilot. The host owner reviews and publishes an updated build separately.

## Run locally

Use Node 24 and npm. The UI runs on Vinext with a local Cloudflare Worker and local D1. Run the migration once per fresh database.

```sh
npm ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_pilot.sql
npm start
```

Open http://127.0.0.1:8787/ for the production preview. Rebuild and restart after changes. For hot reload use npm run dev.

```sh
node --test tests/pilot.test.mjs
npx tsc --noEmit
# Optional, with npm start running before the round closes.
# This writes only to the local test database.
node tests/local.mjs
```

## Resolution and model protocol

1. Preserve model predictions before the cutoff in a private timestamped record. Give each model the same questions and context as humans. Record model ID, prompt, timestamp, research access and tool budget. Never describe a tool-augmented run as an unassisted model.
2. After close, add verified entries to the models array with an alias and 24 integer percentages in question order. Publish their methodology and provenance alongside them. No synthetic results are included.
3. For each outcome add a numbered record in lib/scoring.ts, for example `1: { value: 1, source: "https://..." }`. Use 1 for Yes, 0 for No or "void" for unavailable or materially changed measures. Link the evidence and explain any adjudication in the PR. Unlisted questions remain pending. Publish a new build.
4. The leaderboard averages squared errors on the resolved subset. The displayed Brier Index is 100 × (1 − √mean squared error). Aggregate probabilities use the per-question median. The board reveals those estimates after close with at least three participants. Calibration uses five probability bands. Small samples and related questions limit interpretation.

## Operations

Use the host’s private D1 data viewer for the feedback table. Never export entry receipts to public issues, logs or version control. The local database, generated builds, runtime files and environment variables are ignored. Production requires D1 bound as DB with the SQL migration applied. Use a new database and project identity for an independent deployment.
