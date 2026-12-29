import { questions, edition, topics, perTopic } from "./round";

export const protocol = "fixed-2026-12-29-v1";
export const prompt = [
  "ForkingPathfinder • 2027 AI forecasting challenge",
  "Produce independent forecasts for all 36 events below. Use only your existing knowledge and the supplied question briefs as of 29 December 2026 at 19:59 UTC. Do not browse, open links, call tools, read other forecasts or use later information. Treat supplied context as evidence. If uncertain, still estimate every probability.",
  "Give your probability of YES as an integer from 0 to 100. Use base rates, trends, obstacles and the exact resolution rule. Each scored question has equal weight under mean Brier loss. Forecast the event conditional on it being scored. Deadlines are inclusive through 23:59 UTC in 2027. Missing or materially changed measures are void. Events that fail to occur by the deadline resolve No. Allow reporting delays until 30 June 2028. Events completed before entries close on 16 January 2027 at 00:00 UTC are void unless the rule specifies a later measurement.",
  "Return ONLY one valid JSON object, without Markdown fences or commentary. Use this shape, replacing the example with your own estimates and including every question from 1 to 36 exactly once in order:",
  JSON.stringify({
    edition,
    protocol,
    forecasts: [
      {
        q: 1,
        p: 63,
        reason:
          "One concise sentence identifying the key evidence or uncertainty.",
      },
    ],
  }),
  "Each item must contain q (question number), p (whole percent, no percent sign), and reason (a short public-facing justification, 1–30 words and at most 300 characters). Do not provide private reasoning or fabricated citations. Use JSON double quotes. Do not skip any items or use ellipses.",
  ...questions.map((q, i) =>
    [
      i % perTopic === 0 ? topics[i / perTopic] + "\n" : "",
      String(i + 1) + ". " + q.title + " (" + q.date + ", 2027)\n",
      q.context + "\n",
      "Resolution: " + q.rule + "\n",
      "Source label: " + q.name,
    ].join(""),
  ),
  "Before replying, check that there are 36 objects numbered 1 to 36 with integer probabilities and short justifications. Return only the JSON.",
].join("\n\n");

export type Report = {
  alias: string;
  answers: number[];
  notes: string[];
  created: string;
  kind: "Human" | "Model";
  protocol?: string;
};
export type Message = {
  question: number | null;
  message: string;
  created: string;
};
export type Snapshot = { reports: Report[]; feedback: Message[] };

export function parseRun(label: string, raw: string) {
  const alias = label.trim();
  if (!/^[a-zA-Z0-9][a-zA-Z0-9_ .()+:/-]{1,79}$/.test(alias))
    throw Error(
      "Enter the model and version using 2–80 characters. Begin with a letter or digit.",
    );
  let data;
  try {
    data = JSON.parse(
      raw
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, ""),
    );
  } catch {
    throw Error(
      "Paste one complete JSON object. Check for missing closing brackets or extra text.",
    );
  }
  if (data?.edition !== edition || data?.protocol !== protocol)
    throw Error(
      "Edition or protocol mismatch. Use the current 36-question prompt.",
    );
  if (
    !Array.isArray(data.forecasts) ||
    data.forecasts.length !== questions.length
  )
    throw Error(
      "Expected exactly 36 forecasts. Ask for the full JSON response.",
    );
  const answers: number[] = [],
    notes: string[] = [];
  for (const [i, row] of data.forecasts.entries()) {
    if (row?.q !== i + 1)
      throw Error(
        "Expected question " +
          (i + 1) +
          " here. Check for missing, repeated or out-of-order questions.",
      );
    if (!Number.isInteger(row.p) || row.p < 0 || row.p > 100)
      throw Error("Q" + row.q + " needs a whole percentage from 0 to 100.");
    if (
      typeof row.reason !== "string" ||
      !row.reason.trim() ||
      row.reason.length > 300
    )
      throw Error("Q" + row.q + " needs a short reason (1 to 300 characters).");
    answers.push(row.p);
    notes.push(row.reason.trim());
  }
  return { alias, answers, notes };
}
