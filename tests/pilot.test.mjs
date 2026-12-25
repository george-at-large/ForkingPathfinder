import test from "node:test";
import assert from "node:assert/strict";
import { questions, topics, perTopic } from "../lib/round.ts";
import { score, median, valid } from "../lib/scoring.ts";

test("round is complete, unique and sourced", () => {
  assert.equal(questions.length, 24);
  assert.equal(questions.length, topics.length * perTopic);
  assert.equal(new Set(questions.map((q) => q.title)).size, 24);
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
