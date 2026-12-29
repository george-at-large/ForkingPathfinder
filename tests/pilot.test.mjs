import test from "node:test";
import assert from "node:assert/strict";
import { questions, topics, perTopic } from "../lib/round.ts";
import { score, median, valid } from "../lib/scoring.ts";

test("round is complete, unique and sourced", () => {
  assert.equal(questions.length, 36);
  assert.equal(questions.length, topics.length * perTopic);
  assert.equal(new Set(questions.map((q) => q.title)).size, 36);
  for (const q of questions) {
    assert.ok(q.rule && q.context && q.date);
    assert.equal(new URL(q.url).protocol, "https:");
  }
});
test("whole percentages only, including endpoints", () => {
  assert.ok(valid([0, 50, 100], 3));
  for (const bad of [[null], [23.5], [101], [-1], [], ["50"]])
    assert.ok(!valid(bad, 1));
});
test("scores exclude missing and void results", () => {
  const results = { 1: { value: 1 }, 2: { value: 0 }, 3: { value: "void" } };
  assert.equal(score([100, 0, 80, 5], results).index, 100);
  assert.equal(score([50, 50, 1, 1], results).index, 50);
  assert.equal(score([0, 100, 1, 1], results).brier, 1);
  assert.equal(score([100, 0, 1, 1], results).n, 2);
  assert.equal(score([70], {}).brier, null);
  assert.equal(score([100], results).bins[4].count, 1);
  assert.deepEqual(
    median([{ answers: [30, 90] }, { answers: [60, 10] }]),
    [45, 50],
  );
});
import { standings } from "../lib/scoring.ts";
import { experts } from "../lib/experts.ts";
test("extended entrants retain main scores and crowd requires three", () => {
  const entries = [24, 24, 36].map((n, i) => ({
    alias: "player" + i,
    answers: Array(n).fill(100),
  }));
  const results = { 1: { value: 1 }, 25: { value: 0 } };
  const main = standings(entries, 24, results),
    extra = standings(entries, 36, results);
  assert.equal(main.n, 3);
  assert.equal(main.rows.find((x) => x.alias === "player2").brier, 0);
  assert.equal(extra.n, 1);
  assert.equal(extra.rows.find((x) => x.alias === "player2").brier, 0.5);
  assert.equal(main.crowd.length, 24);
  assert.equal(extra.crowd.length, 0);
  assert.ok(!extra.rows.some((x) => x.type === "Aggregate"));
  assert.ok(!JSON.stringify(main).includes("answers"));
  for (const e of experts) {
    assert.ok(questions[e.n - 1]);
    assert.ok(e.detail && e.who && new URL(e.url));
  }
});
