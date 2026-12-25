// Run only against the throwaway local Wrangler database.
import assert from "node:assert/strict";
const url = "http://127.0.0.1:8787/api/pilot";
const post = (body) =>
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
const id = crypto.randomUUID(),
  alias = "demo_" + id.slice(0, 8),
  answers = Array.from({ length: 24 }, (_, i) => i * 4);
const entry = { action: "submit", id, alias, answers };
assert.equal((await post({ ...entry, answers: [0] })).status, 400);
assert.deepEqual(await (await post(entry)).json(), { alias, answers });
assert.deepEqual(
  await (await post({ ...entry, answers: answers.toReversed() })).json(),
  { alias, answers },
);
assert.equal((await post({ ...entry, id: crypto.randomUUID() })).status, 404);
assert.deepEqual(await (await post({ action: "get", id })).json(), {
  alias,
  answers,
});
const publicView = await (await fetch(url)).json();
assert.deepEqual(publicView.rows, []);
assert.equal(publicView.crowd, undefined);
assert.equal(
  (await post({ id, action: "feedback", message: "Local test", question: 4 }))
    .status,
  200,
);
console.log(
  "Passed submit, lock, duplicate alias, restore, sealed standings and feedback.",
);
