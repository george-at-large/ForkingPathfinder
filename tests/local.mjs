// Exercise the route against a throwaway SQLite database with the D1 methods it uses.
import assert from "node:assert/strict";
import { edition } from "../lib/round.ts";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
const db = new DatabaseSync(":memory:");
db.exec(
  readFileSync(new URL("../drizzle/0000_pilot.sql", import.meta.url), "utf8"),
);
db.exec(
  readFileSync(
    new URL("../drizzle/0001_model_runs.sql", import.meta.url),
    "utf8",
  ),
);
globalThis.mockDB = {
  prepare(sql) {
    const stmt = db.prepare(sql);
    let args = [];
    return {
      bind(...params) {
        args = params;
        return this;
      },
      first() {
        return stmt.get(...args);
      },
      all() {
        return { results: stmt.all(...args) };
      },
      run() {
        return { meta: stmt.run(...args) };
      },
    };
  },
};
registerHooks({
  resolve(spec, ctx, next) {
    if (spec === "cloudflare:workers")
      return {
        shortCircuit: true,
        url: "data:text/javascript,export const env={DB:globalThis.mockDB,ORGANISER_EMAIL:%22owner@sites.test%22}",
      };
    if (spec === "../../chatgpt-auth")
      return {
        shortCircuit: true,
        url: "data:text/javascript,export async function getChatGPTUser(){return globalThis.actor}",
      };
    if (spec === "./round") return next("./round.ts", ctx);
    if (spec.startsWith("../../../lib/")) return next(spec + ".ts", ctx);
    return next(spec, ctx);
  },
});
const { GET, POST } = await import("../app/api/pilot/route.ts");
const url = "https://example.invalid/api/pilot";
const post = async (body) =>
  POST(
    new Request(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
const id = crypto.randomUUID(),
  alias = "demo_" + id.slice(0, 8);
const entry = {
  id,
  alias,
  action: "submit",
  edition,
  answers: Array.from({ length: 24 }, (_, i) => 4 * i),
  notes: Array(24).fill("Test note"),
};
assert.equal((await post({ ...entry, answers: [0] })).status, 400);
const saved = await (await post(entry)).json();
assert.deepEqual(saved.notes, entry.notes);
assert.ok(saved.experts.every((e) => e.n <= 24));
assert.equal((await post({ ...entry, id: crypto.randomUUID() })).status, 409);
assert.equal(
  (await post({ ...entry, answers: entry.answers.toReversed() })).status,
  409,
);
const full = {
  ...entry,
  action: "extend",
  answers: [...entry.answers, ...Array(12).fill(70)],
  notes: [...entry.notes, ...Array(12).fill("")],
};
assert.equal(
  (await post({ ...full, answers: Array(36).fill(50) })).status,
  400,
);
assert.equal((await post(full)).status, 200);
assert.equal((await post(full)).status, 200);
const restored = await (await post({ action: "get", id })).json();
assert.deepEqual(restored.answers, full.answers);
assert.ok(restored.experts.some((e) => e.n === 36));
assert.equal(
  (
    await post({
      ...full,
      action: "submit",
      id: crypto.randomUUID(),
      alias: alias + "x",
    })
  ).status,
  200,
);
const publicView = await (await GET()).json();
assert.ok(publicView.extended >= 2);
assert.deepEqual(publicView.rows, []);
assert.equal(publicView.crowd, undefined);
assert.ok(!JSON.stringify(publicView).includes(alias));
assert.equal(
  (await post({ id, action: "feedback", message: "Local test", question: 36 }))
    .status,
  200,
);
console.log(
  "Both submission paths, locks, duplicate alias, extension, private restore, comparisons, sealed board and feedback passed.",
);

const desk = await import("../app/api/organiser/route.ts");
const { prompt, protocol } = await import("../lib/model.ts");
assert.equal(
  prompt + "\n",
  readFileSync(new URL("../public/model-prompt.txt", import.meta.url), "utf8"),
);
const payload = {
  edition,
  protocol,
  forecasts: Array.from({ length: 36 }, (_, i) => ({
    q: i + 1,
    p: i,
    reason: "test reason",
  })),
};
const saveModel = (obj) =>
  desk.POST(
    new Request("https://example.invalid/api/organiser", {
      method: "POST",
      headers: { "X-FP-Action": "import", "Content-Type": "application/json" },
      body: JSON.stringify({ label: "Model 1.0", raw: JSON.stringify(obj) }),
    }),
  );
assert.equal((await desk.GET()).status, 401);
assert.equal((await saveModel(payload)).status, 401);
globalThis.actor = { email: "someone@sites.test" };
assert.equal((await desk.GET()).status, 403);
assert.equal((await saveModel(payload)).status, 403);
globalThis.actor = { email: "owner@sites.test" };
assert.equal(
  (await saveModel({ ...payload, forecasts: payload.forecasts.slice(1) }))
    .status,
  400,
);
assert.equal(
  (await saveModel({ ...payload, forecasts: payload.forecasts.toReversed() }))
    .status,
  400,
);
assert.equal((await saveModel(payload)).status, 200);
assert.equal((await saveModel(payload)).status, 409);
const privateData = await (await desk.GET()).json();
assert.equal(
  privateData.reports.find((r) => r.kind === "Model").answers[35],
  35,
);
assert.deepEqual(
  privateData.reports.find((r) => r.alias === alias).notes,
  full.notes,
);
assert.ok(privateData.feedback.length);
assert.ok(!JSON.stringify(privateData).includes(id));
assert.ok(!JSON.stringify(await (await GET()).json()).includes("Model 1.0"));
console.log(
  "Owner-only access, notes, feedback, prompt sync and locked imports passed.",
);
const { outcomes } = await import("../lib/scoring.ts");
outcomes[1] = { value: 1, source: "https://example.invalid" };
outcomes[25] = { value: 0, source: "https://example.invalid" };
Date.now = () => Date.parse("2027-01-16T00:00:00Z");
assert.equal((await post(entry)).status, 400);
const board = await (await GET()).json();
assert.equal((await saveModel(payload)).status, 409);
assert.equal(board.rows.find((e) => e.type === "Model").brier, 1);
assert.ok(board.extra.rows.some((e) => e.type === "Model"));
assert.ok(!JSON.stringify(board).includes("test reason"));
assert.equal(board.rows.find((e) => e.alias === alias).brier, 1);
assert.ok(
  Math.abs(board.extra.rows.find((e) => e.alias === alias).brier - 0.745) <
    0.00001,
);
assert.ok(
  !JSON.stringify(board).includes("Test note") &&
    !JSON.stringify(board).includes(id),
);
console.log(
  "Closing time, public scores, privacy and separate rankings passed.",
);
