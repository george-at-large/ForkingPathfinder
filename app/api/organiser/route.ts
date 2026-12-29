import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../chatgpt-auth";
import { edition, cutoff } from "../../../lib/round";
import { parseRun, protocol, type Message } from "../../../lib/model";

export const dynamic = "force-dynamic";
const config = () =>
  env as unknown as { DB: D1Database; ORGANISER_EMAIL?: string };
const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      Vary: "Cookie",
      "X-Content-Type-Options": "nosniff",
    },
  });
async function deny() {
  const owner = config().ORGANISER_EMAIL?.trim().toLowerCase();
  const user = await getChatGPTUser();
  if (!user) return reply({ error: "Please sign in with ChatGPT." }, 401);
  if (!owner || user.email.toLowerCase() !== owner)
    return reply({ error: "This account does not own the pilot." }, 403);
}
export async function GET() {
  const refusal = await deny();
  if (refusal) return refusal;
  const db = config().DB;
  const humans = await db
    .prepare(
      "SELECT alias,answers,created FROM entries WHERE json_extract(answers,'$.edition')=? ORDER BY created DESC",
    )
    .bind(edition)
    .all<{ alias: string; answers: string; created: string }>();
  const models = await db
    .prepare(
      "SELECT alias,answers,notes,created,protocol FROM model_runs WHERE edition=? ORDER BY created DESC",
    )
    .bind(edition)
    .all<{
      alias: string;
      answers: string;
      notes: string;
      created: string;
      protocol: string;
    }>();
  const feedback = await db
    .prepare(
      "SELECT question,message,created FROM feedback ORDER BY created DESC",
    )
    .all<Message>();
  return reply({
    reports: [
      ...humans.results.map(({ alias, answers, created }) => {
        const data = JSON.parse(answers);
        return {
          kind: "Human",
          alias,
          created,
          answers: data.answers,
          notes: data.notes,
        };
      }),
      ...models.results.map((row) => ({
        ...row,
        kind: "Model",
        answers: JSON.parse(row.answers),
        notes: JSON.parse(row.notes),
      })),
    ],
    feedback: feedback.results,
  });
}

export async function POST(request: Request) {
  const refusal = await deny();
  if (refusal) return refusal;
  if (Date.now() >= Date.parse(cutoff))
    return reply({ error: "Entries are closed." }, 409);
  if (
    request.headers.get("x-fp-action") !== "import" ||
    request.headers.get("content-type") !== "application/json" ||
    Number(request.headers.get("content-length")) > 100000
  )
    return reply({ error: "Invalid import request." }, 400);
  let entry;
  try {
    const data = (await request.json()) as { label: string; raw: string };
    if (
      typeof data?.label !== "string" ||
      typeof data.raw !== "string" ||
      data.raw.length > 55000
    )
      throw Error("Invalid input.");
    entry = parseRun(data.label, data.raw);
  } catch (e) {
    return reply({ error: (e as Error).message }, 400);
  }
  const result = await config()
    .DB.prepare(
      "INSERT INTO model_runs (alias,edition,protocol,answers,notes) VALUES (?,?,?,?,?) ON CONFLICT DO NOTHING",
    )
    .bind(
      entry.alias,
      edition,
      protocol,
      JSON.stringify(entry.answers),
      JSON.stringify(entry.notes),
    )
    .run();
  if (result.meta.changes !== 1)
    return reply(
      {
        error:
          "That model label is already saved. Use a distinct label for a separate run.",
      },
      409,
    );
  return reply({ ok: true });
}
