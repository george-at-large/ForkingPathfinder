# ForkingPathfinder

The 2027 AI forecasting challenge includes 24 main forecasts plus 12 optional questions. Participants can lock 24 then add the final 12 once, or lock all 36 together. Extended participants compete on both lists.

[Public pilot](https://forkingpathfinder.mindatlarge-3554.chatgpt.site/) · [Copy the model prompt](https://forkingpathfinder.mindatlarge-3554.chatgpt.site/models) · [Owner dashboard](https://forkingpathfinder.mindatlarge-3554.chatgpt.site/organiser)

## Pilot

Participants can answer in any order, expand the sources, save a browser-local draft and submit under an alias. Keep the receipt URL private. Anyone holding it can read that entry. The Share challenge button copies the clean invite. Feedback goes into a separate organiser-only table and can be attached to a question.

The entry deadline is 15 January 2027 at 23:59 UTC. The server enforces the cutoff and returns only a count before close on the standings endpoint. There are no emails, accounts or identity checks in this pilot. It relies on one entry per person by convention. Before a large public competition, add anti-abuse controls, identity verification and moderation.

## Contributing

Fork this repository and open a pull request against main. Keep any hosting configuration specific to your deployment out of your changes. No production credentials or participant records are needed. Use synthetic data for tests and issues.

- Edit the full question set in [lib/round.ts](lib/round.ts). Question numbers are permanent identifiers for this edition. Once submissions begin, preserve order, thresholds and wording. Document necessary clarifications.
- The [page](app/page.tsx), [styles](app/globals.css) and [trajectory illustration](app/paths.tsx) define the interface.
- The [API](app/api/pilot/route.ts) uses Cloudflare D1. See [schema](drizzle/0000_pilot.sql) for fields.
- [Scoring](lib/scoring.ts) includes the outcome registry, human median and separate model rankings.
- A merge to GitHub does not change the hosted pilot. The host owner reviews and publishes an updated build separately.

## Run locally

Use Node 24 and npm. The UI runs on Vinext with a local Cloudflare Worker and local D1. Run the migration once per fresh database.

```sh
npm ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_pilot.sql
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_model_runs.sql
npm start
```

Open http://127.0.0.1:8787/ for the production preview. Rebuild and restart after changes. For hot reload use npm run dev.

```sh
node --test tests/pilot.test.mjs
npx tsc --noEmit
# API tests run with in-memory SQLite.
node tests/local.mjs
```

## Resolution and model protocol

1. Preserve model predictions before the cutoff in a private timestamped record. Give each model the same questions and context as humans. Record model ID, prompt, timestamp, research access and tool budget. Never describe a tool-augmented run as an unassisted model.
2. Open /models and copy the fixed, no-tools prompt into a fresh conversation. Keep the first complete response. Before closing, sign in at /organiser with the owner account and select Import model. Enter the exact public model/version label and settings, paste the JSON, review and lock. Each run enters both rankings after close and stays out of the human median. Runs are stored in model_runs. The import time is server recorded. The organiser verifies model provenance. Regenerate the standalone prompt with node scripts/prompt.mjs after changing the template.
3. For each outcome add a numbered record in lib/scoring.ts, for example `1: { value: 1, source: "https://..." }`. Use 1 for Yes, 0 for No or "void" for unavailable or materially changed measures. Link the evidence and explain any adjudication in the PR. Unlisted questions remain pending. Publish a new build.
4. The leaderboard averages squared errors on the resolved subset. The displayed Brier Index is 100 × (1 − √mean squared error). Aggregate probabilities use the per-question median. The board reveals those estimates after close with at least three participants. Calibration uses five probability bands. Small samples and related questions limit interpretation.

## Storage and score updates

Human submissions retain the original D1 schema. The answers column contains an edition, integer answers and optional notes encoded together in JSON. The update from 24 to 36 checks the prior data, preserves the original answers and notes, and compares the whole stored record before writing. Links use a random receipt in the URL fragment. Keep receipts private. Entries in other formats stay separate. Browser drafts use a new key for this edition.

After each verified outcome, republish the updated registry in lib/scoring.ts. The site calculates both scores from the stored forecasts and the current outcome registry on every visit. The main board uses the first 24 answers of every participant. Extended uses all 36 from complete extended submissions. Only the six outlook summaries and relevant expert comparisons are available immediately after submitting. Outcomes require manual adjudication. Use lib/experts.ts for the comparison notes.

## Operations

Set ORGANISER_EMAIL to the owner's ChatGPT email as a private runtime secret. /api/organiser depends on the trusted Sites gateway identity headers. Never expose the development server to the internet or trust client-supplied identity headers on a different host. The owner can inspect submissions by alias or question, review feedback, and download private JSON without receipt keys at /organiser. Never export entry receipts to public issues, logs or version control. The local database, generated builds, runtime files and environment variables are ignored. Production requires D1 bound as DB with both SQL migrations applied. Use a new database and project identity for an independent deployment.
