import { env } from "cloudflare:workers";
import { questions, cutoff } from "../../../lib/round";
import { valid, median, score, models } from "../../../lib/scoring";
const db = () => (env as unknown as { DB: D1Database }).DB;
const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const closed = () => Date.now() >= Date.parse(cutoff);
const count = questions.length;

export async function GET() {
  const { n } = (await db()
    .prepare("SELECT count(*) AS n FROM entries")
    .first<{ n: number }>()) || { n: 0 };
  if (!closed()) return reply({ n, closed: false, rows: [] });
  const data = await db()
    .prepare("SELECT alias,answers FROM entries")
    .all<{ alias: string; answers: string }>();
  const entries = data.results.map((r) => ({
    alias: r.alias,
    answers: JSON.parse(r.answers) as number[],
  }));
  const crowd = median(entries);
  const all = [
    ...entries.map((e) => ({ ...e, type: "Participant" })),
    ...models.map((e) => ({ ...e, type: "Model" })),
    ...(n
      ? [{ alias: "Human median", answers: crowd, type: "Aggregate" }]
      : []),
    { alias: "Always 50%", answers: questions.map(() => 50), type: "Baseline" },
  ];
  const rows = all
    .map((e) => ({
      alias: e.alias,
      type: e.type,
      brier: score(e.answers).brier,
    }))
    .sort((a, b) => (a.brier ?? 0) - (b.brier ?? 0));
  return reply({ n, closed: true, rows, crowd: n >= 3 ? crowd : [] });
}

export async function POST(request: Request) {
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    Number(request.headers.get("content-length")) > 6000
  )
    return reply({ error: "Invalid request." }, 400);
  const body = (await request.json().catch(() => null)) as any;
  const bad = (error: string) => reply({ error }, 400);
  if (
    !body ||
    typeof body.id !== "string" ||
    !/^\w{8}-[\da-f-]{27}$/i.test(body.id)
  )
    return bad("Invalid receipt.");
  const { id, action, question, message, answers } = body;
  if (action === "feedback") {
    if (typeof message !== "string" || !message.trim() || message.length > 1200)
      return bad("Enter up to 1,200 characters.");
    if (
      question !== null &&
      (!Number.isInteger(question) || question < 1 || question > count)
    )
      return bad("Unknown question.");
    await db()
      .prepare(
        "INSERT INTO feedback (id,question,message) VALUES (?,?,?) ON CONFLICT(id) DO NOTHING",
      )
      .bind(id, question, message.trim())
      .run();
    return reply({ ok: true });
  }
  if (action === "submit") {
    if (closed()) return bad("The entry window has closed.");
    const alias = String(body.alias ?? "").trim();
    if (!/^[a-zA-Z0-9_-]{2,24}$/.test(alias))
      return bad("Use 2–24 letters, numbers, underscores or hyphens.");
    if (!valid(answers, count))
      return bad("Answer all 24 questions with whole percentages.");
    await db()
      .prepare(
        "INSERT INTO entries (receipt,alias,answers) VALUES (?,?,?) ON CONFLICT DO NOTHING",
      )
      .bind(id, alias, JSON.stringify(answers))
      .run();
  } else if (action !== "get") return bad("Unknown action.");
  const row = await db()
    .prepare("SELECT alias,answers FROM entries WHERE receipt=?")
    .bind(id)
    .first<{ alias: string; answers: string }>();
  if (!row)
    return reply(
      {
        error:
          action === "submit"
            ? "That alias is taken. Please choose another."
            : "Receipt not found.",
      },
      404,
    );
  return reply({ alias: row.alias, answers: JSON.parse(row.answers) });
}
