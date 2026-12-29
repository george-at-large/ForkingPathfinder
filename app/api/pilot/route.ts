import { env } from "cloudflare:workers";
import { questions, cutoff, core, edition } from "../../../lib/round";
import { experts } from "../../../lib/experts";
import { valid, standings } from "../../../lib/scoring";
const db = () => (env as unknown as { DB: D1Database }).DB;
const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const closed = () => Date.now() >= Date.parse(cutoff);
const total = questions.length;
type Row = { alias: string; answers: string };
type Forecast = { answers: number[]; notes: string[]; edition: string };
function decode(row: Row): Forecast {
  return JSON.parse(row.answers);
}
function receipt(row: Row) {
  const { answers, notes } = decode(row);
  return reply({
    alias: row.alias,
    answers,
    notes,
    experts: experts.filter((e) => e.n <= answers.length),
  });
}

export async function GET() {
  const done = closed();
  if (!done) {
    const counts = await db()
      .prepare(
        "SELECT count(*) AS n, count(CASE WHEN json_array_length(answers,'$.answers')=? THEN 1 END) AS extended FROM entries WHERE json_extract(answers,'$.edition')=?",
      )
      .bind(total, edition)
      .first();
    return reply({ ...counts, closed: false, rows: [] });
  }
  const data = await db()
    .prepare(
      "SELECT alias,json_extract(answers,'$.answers') AS answers FROM entries WHERE json_extract(answers,'$.edition')=?",
    )
    .bind(edition)
    .all<Row>();
  const all = data.results.map((r) => ({
    alias: r.alias,
    answers: JSON.parse(r.answers) as number[],
  }));
  const modelData = await db()
    .prepare("SELECT alias,answers FROM model_runs WHERE edition=?")
    .bind(edition)
    .all<Row>();
  const models = modelData.results.map((r) => ({
    alias: r.alias,
    answers: JSON.parse(r.answers) as number[],
  }));
  return reply({
    closed: true,
    ...standings(all, core, undefined, models),
    extra: standings(all, total, undefined, models),
  });
}
export async function POST(request: Request) {
  const bad = (error: string) => reply({ error }, 400);
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    Number(request.headers.get("content-length")) > 120000
  )
    return bad("Invalid request.");
  const raw = await request.text();
  if (raw.length > 120000) return bad("Request too large.");
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return bad("Invalid request.");
  }
  if (
    !body ||
    typeof body.id !== "string" ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(
      body.id,
    )
  )
    return bad("Invalid receipt.");
  const { id, action, question, message, answers, notes } = body;
  if (action === "feedback") {
    if (typeof message !== "string" || !message.trim() || message.length > 1200)
      return bad("Enter up to 1,200 characters.");
    if (
      question !== null &&
      (!Number.isInteger(question) || question < 1 || question > total)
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
  const read = () =>
    db()
      .prepare("SELECT alias,answers FROM entries WHERE receipt=?")
      .bind(id)
      .first<Row>();
  if (action === "get") {
    const row = await read();
    return row && decode(row).edition === edition
      ? receipt(row)
      : reply({ error: "Receipt not found for this edition." }, 404);
  }
  if (action !== "submit" && action !== "extend") return bad("Unknown action.");
  if (body.edition !== edition)
    return bad("Reload the challenge to get the latest questions.");
  if (closed()) return bad("The entry window has closed.");
  const alias = typeof body.alias === "string" ? body.alias.trim() : "";
  if (!/^[a-zA-Z0-9_-]{2,24}$/.test(alias))
    return bad("Use 2–24 letters, numbers, underscores or hyphens.");
  if (!valid(answers, total) && (action === "extend" || !valid(answers, core)))
    return bad("Enter whole percentages for the full round.");
  if (
    !Array.isArray(notes) ||
    notes.length !== answers.length ||
    notes.some((n) => typeof n !== "string" || n.length > 500)
  )
    return bad("Use up to 500 characters per note.");
  const record = JSON.stringify({ edition, answers, notes });
  if (action === "submit") {
    await db()
      .prepare(
        "INSERT INTO entries (receipt,alias,answers) VALUES (?,?,?) ON CONFLICT DO NOTHING",
      )
      .bind(id, alias, record)
      .run();
  } else {
    const previous = await read();
    if (!previous || previous.alias !== alias) return bad("Receipt not found.");
    const prior = decode(previous);
    if (
      prior.edition !== edition ||
      prior.answers.some(
        (a, i) => a !== answers[i] || prior.notes[i] !== notes[i],
      )
    )
      return bad(
        "Submitted forecasts are locked. Reopen the private link to refresh.",
      );
    if (prior.answers.length === core)
      await db()
        .prepare("UPDATE entries SET answers=? WHERE receipt=? AND answers=?")
        .bind(record, id, previous.answers)
        .run();
  }
  const row = await read();
  if (!row)
    return reply({ error: "That alias is taken. Please choose another." }, 409);
  if (row.answers !== record || row.alias !== alias)
    return reply(
      {
        error:
          "This receipt already has a saved entry. Reload your private link.",
      },
      409,
    );
  return receipt(row);
}
