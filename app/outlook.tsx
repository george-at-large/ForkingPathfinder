import { questions } from "../lib/round";
import type { experts } from "../lib/experts";

export type Comparisons = typeof experts;
const axes: [string, number[], string][] = [
  [
    "Intelligence acceleration",
    [1, 2, 3, 4, 8],
    "Long tasks, novel reasoning, professional projects, the ten-task wager and rapid progress.",
  ],
  [
    "AI building AI",
    [5, 6, 7],
    "Autonomous research, research decisions and self-improvement capabilities.",
  ],
  [
    "Economic change",
    [17, 18, 19, 20],
    "Frequent use, graduate unemployment, productivity growth and expected job losses.",
  ],
  [
    "Loss of control",
    [22, 23],
    "Shutdown resistance and serious infrastructure disruption.",
  ],
  [
    "Institutional response",
    [24, 29, 30, 31, 32],
    "Safety pauses, international coordination, licensing and taxation.",
  ],
  [
    "Moral consideration",
    [33, 34, 35, 36],
    "Belief in sentience, welfare standards, protective policies and legislation.",
  ],
];
export function Outlook({
  answers,
  refs,
  peer,
  open,
}: {
  answers: number[];
  refs: Comparisons;
  peer?: number[];
  open: (i: number) => void;
}) {
  const mean = (ids: number[], values: number[]) =>
    Math.round(ids.reduce((s, n) => s + values[n - 1], 0) / ids.length);
  const axesData = axes.map(([name, ids, hint]) => {
    const use = ids.filter((n) => n <= answers.length);
    return {
      name,
      ids: use,
      hint,
      value: use.length ? mean(use, answers) : null,
      median:
        use.length && peer?.length === answers.length ? mean(use, peer) : null,
    };
  });
  const top = (ids: number[]) =>
    ids.reduce((a, b) => (answers[a - 1] >= answers[b - 1] ? a : b));
  const high = top(answers.map((_, i) => i + 1));
  const uncertain = answers.reduce(
    (a, v, i) => (Math.abs(v - 50) < Math.abs(answers[a] - 50) ? i : a),
    0,
  );
  const diff =
    peer?.length === answers.length ? answers.map((a, i) => a - peer[i]) : [];
  const biggest = diff.reduce(
    (a, x, i) => (Math.abs(x) > Math.abs(diff[a]) ? i : a),
    0,
  );
  const gap = mean([1, 2, 3, 4, 8], answers) - mean([17, 18, 19, 20], answers);
  return (
    <section>
      <div className="kicker">Your 2027 outlook</div>
      <h2>
        {Math.abs(gap) < 10
          ? "Capabilities and economic change are close in your forecasts."
          : gap > 0
            ? "You expect capabilities to lead economic change."
            : "You put more weight on economic change than on technical breakthroughs."}
      </h2>
      <p>
        You gave the capability milestones an average of{" "}
        {mean([1, 2, 3, 4, 8], answers)}% and the economic milestones{" "}
        {mean([17, 18, 19, 20], answers)}%.{" "}
        {answers[21] > answers[23] + 15
          ? "You also see shutdown resistance as more likely than a month-long safety pause."
          : answers[23] > answers[21] + 15
            ? "You also see a safety pause as more likely than a system resisting shutdown."
            : ""}
      </p>
      <p className="legend">
        Bars show your average chance of Yes across the listed questions. Expand
        each theme to see the details. These are descriptions of your
        predictions, separate from accuracy scores.
      </p>
      {axesData.map(({ name, ids, hint, value, median }) =>
        value === null ? (
          <div className="result" key={name}>
            {name}
            <small>Available with the extended round</small>
          </div>
        ) : (
          <details className="axis" key={name}>
            <summary>
              <span>{name}</span>
              <b>{value}%</b>
              <div className="meter">
                <div style={{ width: value + "%" }} />
              </div>
            </summary>
            <p>
              {ids.length === 1
                ? "The main round covers the safety pause. The extended round adds government responses."
                : hint}{" "}
              {median !== null
                ? "Average of question medians: " + median + "%."
                : ""}
            </p>
            {ids.map((n) => (
              <button className="review" key={n} onClick={() => open(n - 1)}>
                <small>{n}</small>
                <span>{questions[n - 1].title}</span>
                <b>{answers[n - 1]}%</b>
              </button>
            ))}
          </details>
        ),
      )}
      <div className="panel insights">
        {[
          [high - 1, "Highest chance of Yes"],
          [uncertain, "Closest to even odds"],
          ...(diff.length
            ? [[biggest, "Largest difference from the crowd"]]
            : []),
        ].map(([id, t]) => (
          <div key={t}>
            <small>{t}</small>
            <button className="review" onClick={() => open(+id)}>
              <span>{questions[+id].title}</span>
              <b>{answers[+id]}%</b>
            </button>
            {id === biggest && t === "Largest difference from the crowd" && (
              <small>
                Median {peer?.[biggest]}% · {Math.abs(diff[biggest])} percentage
                points apart
              </small>
            )}
          </div>
        ))}
      </div>
      <h2>How you compare</h2>
      <p>
        These are published forecasts, research findings and company targets.
        When a source gives only a direction, we show its wording in summary and
        explain the difference from our test.
      </p>
      {refs.map(({ n, who, kind, detail, url, match, second }, i) => {
        const p = answers[n - 1],
          delta = Math.round((p - 30.33) * 100) / 100;
        return (
          <details className="expert" key={n} open={i === 0 || i === 1}>
            <summary>
              <span>
                <small>
                  Q{n} · {kind}
                </small>
                {who}
              </span>
              <b>You {p}%</b>
            </summary>
            <button className="readQ" onClick={() => open(n - 1)}>
              {questions[n - 1].title}
            </button>
            {match === "number" && (
              <strong>
                {Math.abs(delta)} points {delta > 0 ? "above" : "below"} the
                ensemble
              </strong>
            )}
            {match === "bet" && (
              <strong>
                {p === 50
                  ? "You put the two sides at even odds."
                  : p > 50
                    ? "You favour Brundage’s side."
                    : "You favour Marcus’s side."}
              </strong>
            )}
            {match === "yes" && (
              <strong>
                {p === 50
                  ? "You put this at even odds."
                  : p > 50
                    ? "You lean the same way."
                    : "You lean the other way."}
              </strong>
            )}
            <p>{detail}</p>
            <div className="refLinks">
              <a href={url} target="_blank" rel="noreferrer">
                Read source
              </a>
              {second && (
                <a href={second} target="_blank" rel="noreferrer">
                  Stanford HAI
                </a>
              )}
            </div>
          </details>
        );
      })}
    </section>
  );
}
