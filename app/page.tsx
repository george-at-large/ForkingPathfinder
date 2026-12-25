"use client";
import { useEffect, useRef, useState } from "react";
import {
  BrainCircuit,
  Layers3,
  Cpu,
  Bot,
  Users,
  Globe2,
  Check,
  Clock3,
  ListChecks,
  MessageSquare,
  Copy,
  X,
  BookOpen,
  ChartNoAxesColumn,
  Menu,
  LockKeyhole,
  SquarePen,
  Plus,
} from "lucide-react";
import { questions as qs, topics, repo, cutoff, perTopic } from "../lib/round";
import { score, outcomes } from "../lib/scoring";
import { Paths } from "./paths";

const icons = [BrainCircuit, Layers3, Cpu, Bot, Users, Globe2];
const key = "fp-2027-v1";
const num = (n: number) => String(n).padStart(2, "0");
const label = (i: number) => topics[Math.floor(i / perTopic)];
const blank = () => qs.map(() => null as number | null);
type View = "home" | "quiz" | "review" | "board" | "method" | "done";
type Board = {
  n: number;
  closed: boolean;
  rows: { alias: string; type: string; brier: number | null }[];
  crowd?: number[];
};
async function api<T = { alias: string; answers: number[] }>(
  data?: object,
): Promise<T> {
  const res = await fetch(
    "/api/pilot",
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : { cache: "no-store" },
  );
  if (res.status >= 500) throw Error("Server unavailable. Please try again.");
  const json = (await res.json()) as T & { error?: string };
  if (!res.ok) throw Error(json.error || "Please try again.");
  return json;
}
export default function Pilot() {
  const [view, setView] = useState<View>("home"),
    [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(blank),
    [alias, setAlias] = useState(""),
    [receipt, setReceipt] = useState("");
  const [submitted, setSubmitted] = useState(false),
    [editing, setEditing] = useState(false);
  const [board, setBoard] = useState<Board>(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(false),
    [copied, setCopied] = useState(""),
    [message, setMessage] = useState("");
  const [sent, setSent] = useState(false),
    [feedbackError, setFeedbackError] = useState(""),
    [local, setLocal] = useState(true);
  const [feedbackId, setFeedbackId] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const count = answers.filter((x) => x !== null).length,
    finished = count === qs.length;
  const closed = board?.closed ?? Date.now() >= Date.parse(cutoff);
  const q = qs[index],
    value = answers[index],
    stats = score(answers as number[]);
  function go(v: View) {
    setView(v);
    setMenu(false);
    setError("");
    setCopied("");
    window.scrollTo(0, 0);
  }
  function at(i: number, edit = false) {
    setIndex(i);
    setEditing(edit);
    go("quiz");
  }
  function openRound() {
    if (submitted) go("done");
    else if (closed) go("board");
    else if (finished) go("review");
    else at(answers.indexOf(null));
  }
  function feedback() {
    setSent(false);
    setFeedbackError("");
    setFeedbackId(crypto.randomUUID());
    setMenu(false);
    dialog.current?.showModal();
  }
  async function send() {
    setBusy(true);
    setFeedbackError("");
    try {
      await api({
        action: "feedback",
        id: feedbackId,
        message,
        question: view === "quiz" ? index + 1 : null,
      });
      setSent(true);
      setMessage("");
    } catch (e) {
      setFeedbackError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function loadBoard() {
    setBoard(undefined);
    try {
      setBoard(await api<Board>());
    } catch {
      setError("Could not load the standings. Please try again.");
    }
  }
  async function save(id: string, restore = false) {
    setBusy(true);
    setError("");
    try {
      const data = await api(
        restore
          ? { action: "get", id }
          : { action: "submit", id, alias, answers },
      );
      setReceipt(id);
      setAnswers(data.answers);
      setAlias(data.alias);
      setSubmitted(true);
      go("done");
      loadBoard();
      history.replaceState(null, "", location.pathname);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    const id = location.hash.match(/^#receipt=([a-f0-9-]{36})$/)?.[1];
    let draft;
    try {
      draft = JSON.parse(localStorage.getItem(key) || "null");
    } catch {
      setLocal(false);
    }
    if (draft?.answers?.length === qs.length) {
      setAnswers(draft.answers);
      setAlias(draft.alias);
      setReceipt(draft.id);
      setSubmitted(!!draft.submitted);
    } else setReceipt(crypto.randomUUID());
    if (id) save(id, true);
  }, []);
  useEffect(() => {
    if (!receipt) return;
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ id: receipt, answers, alias, submitted }),
      );
    } catch {
      setLocal(false);
    }
  }, [receipt, answers, alias, submitted]);
  useEffect(() => {
    if (view === "board") loadBoard();
  }, [view]);
  async function copy(privateLink = false) {
    const link =
      location.origin + "/" + (privateLink ? "#receipt=" + receipt : "");
    try {
      await navigator.clipboard.writeText(link);
      setCopied(privateLink ? "receipt" : "invite");
      setTimeout(() => setCopied(""), 2500);
    } catch {
      window.prompt("Copy this link", link);
    }
  }
  function choose(n: number) {
    setAnswers((a) => a.map((v, i) => (i === index ? n : v)));
  }
  const startLabel = submitted
    ? "View my forecasts"
    : closed
      ? "View results"
      : finished
        ? "Review forecasts"
        : count
          ? "Resume challenge"
          : "Start forecasting";
  const nav = (
    <>
      <button
        aria-current={["home", "quiz", "review", "done"].includes(view)}
        onClick={() => go("home")}
      >
        Challenge
      </button>
      <button aria-current={view === "board"} onClick={() => go("board")}>
        Leaderboard
      </button>
      <button aria-current={view === "method"} onClick={() => go("method")}>
        Method
      </button>
    </>
  );
  return (
    <>
      <header>
        <div className="shell bar">
          <button className="brand" onClick={() => go("home")}>
            <img src="/favicon.svg" alt="" width="34" height="34" />
            ForkingPathfinder
          </button>
          <nav>{nav}</nav>
          <button
            className="outline feedback"
            aria-label="Feedback"
            onClick={feedback}
          >
            <MessageSquare />
            Feedback
          </button>
          <button
            className="hamb"
            aria-label="Toggle menu"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
          {menu && <div className="pop">{nav}</div>}
        </div>
      </header>
      {error && (
        <div role="alert" className="error shell">
          {error}
        </div>
      )}
      {!local && (
        <p className="shell">
          Browser storage unavailable. Keep this tab open and copy your receipt
          after submission.
        </p>
      )}
      {view === "home" ? (
        <main className="shell">
          <section className="hero">
            <div className="intro">
              <div className="kicker">
                <span className="signal" />
                2027 forecasting challenge
              </div>
              <h1>
                Forecast
                <br />
                what’s <em>next.</em>
              </h1>
              <p>
                Make 24 predictions about AI, technology and the world in 2027.
                See how your judgement compares as the year unfolds.
              </p>
              <div className="start">
                <button className="primary" disabled={busy} onClick={openRound}>
                  {startLabel}
                </button>
                <span>
                  <Clock3 />
                  20 min
                </span>
                <span>
                  <ListChecks />
                  {count && !submitted ? count + " / 24" : "24 questions"}
                </span>
              </div>
            </div>
            <div className="art">
              <Paths />
            </div>
          </section>
          <section className="topics">
            <div className="row">
              <h2>Explore the questions</h2>
              <span className="meta">6 topics · 4 questions each</span>
            </div>
            <div className="grid">
              {topics.map((t, i) => {
                const Icon = icons[i];
                return (
                  <details key={t} name="topic">
                    <summary>
                      <Icon />
                      {t}
                      <Plus className="plus" />
                    </summary>
                    {qs.slice(i * 4, i * 4 + 4).map((question, j) => (
                      <button key={j} onClick={() => at(i * 4 + j)}>
                        {question.title}
                      </button>
                    ))}
                  </details>
                );
              })}
            </div>
          </section>
        </main>
      ) : (
        <main className="narrow">
          {view === "quiz" && (
            <>
              <div className="row">
                <div className="kicker">{label(index)}</div>
                <button className="link" onClick={() => go("review")}>
                  {submitted ? "My forecasts" : "Review"} · {count}/24
                </button>
              </div>
              <div className="progress">
                {qs.map((item, i) => (
                  <button
                    key={i}
                    title={item.title}
                    aria-label={"Question " + (i + 1)}
                    onClick={() => at(i)}
                    className={
                      index === i
                        ? "here"
                        : answers[i] !== null
                          ? "answered"
                          : ""
                    }
                  />
                ))}
              </div>
              <article key={index}>
                <div className="meta">
                  Question {num(index + 1)} / 24 · {q.date}, 2027
                </div>
                <h2>{q.title}</h2>
                <p>{q.context}</p>
                <details className="source">
                  <summary>
                    <BookOpen />
                    Source & resolution rule
                    <Plus className="plus" />
                  </summary>
                  <p>
                    {q.rule}{" "}
                    {index >= 16 &&
                      index <= 19 &&
                      "If no comparable survey is published by year-end the question is void."}
                  </p>
                  <a target="_blank" rel="noreferrer" href={q.url}>
                    {q.name}
                  </a>
                </details>
                <div className="panel">
                  <div className="row">
                    <strong>Chance of Yes</strong>
                    <span className="value">
                      {value === null ? "—" : value + "%"}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    aria-label="Chance of Yes in percent"
                    disabled={submitted || closed}
                    value={value ?? 50}
                    onChange={(e) => choose(+e.target.value)}
                    onPointerUp={(e) => choose(+e.currentTarget.value)}
                    style={{
                      background:
                        "linear-gradient(90deg,var(--mint) " +
                        (value ?? 50) +
                        "%,#344353 0%)",
                    }}
                  />
                  <div className="scale">
                    <span>Impossible</span>
                    <span>Even odds</span>
                    <span>Certain</span>
                  </div>
                  {!submitted && !closed && (
                    <div className="quick">
                      {[5, 20, 35, 50, 65, 80, 95].map((n) => (
                        <button
                          key={n}
                          aria-pressed={value === n}
                          onClick={() => choose(n)}
                        >
                          {n}%
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </article>
              <div className="row">
                <button onClick={() => (index ? at(index - 1) : go("home"))}>
                  {index ? "Previous" : "Home"}
                </button>
                <button
                  className="primary"
                  disabled={!submitted && !closed && value === null}
                  onClick={() =>
                    editing || index === 23 ? go("review") : at(index + 1)
                  }
                >
                  {editing || index === 23
                    ? "Review forecasts"
                    : "Next question"}
                </button>
              </div>
              <p className="small">
                {!submitted && !closed && local
                  ? "Draft saved on this device. "
                  : ""}
                <button className="link" onClick={feedback}>
                  Give feedback on this question
                </button>
              </p>
            </>
          )}
          {view === "review" && (
            <>
              <div className="kicker">2027 · {count} of 24 answered</div>
              <h2>
                {submitted ? "Your locked forecasts" : "Review forecasts"}
              </h2>
              {!submitted && !closed && (
                <div className="panel">
                  {finished ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        save(receipt);
                      }}
                    >
                      <label>
                        Public alias
                        <input
                          required
                          minLength={2}
                          maxLength={24}
                          pattern="[a-zA-Z0-9_\-]+"
                          placeholder="e.g. Skylark42"
                          value={alias}
                          onChange={(e) => setAlias(e.target.value)}
                        />
                      </label>
                      <p>
                        Choose a nickname. Your alias and score will appear
                        publicly after closing. Your individual answers stay
                        private to you and the organisers. Submitting locks all
                        24 answers.
                      </p>
                      <button disabled={busy} className="primary">
                        <LockKeyhole />
                        {busy ? "Saving…" : "Lock and submit"}
                      </button>
                    </form>
                  ) : (
                    <button className="primary" onClick={openRound}>
                      Continue · {24 - count} remaining
                    </button>
                  )}
                </div>
              )}
              {submitted && (
                <button className="link" onClick={() => go("done")}>
                  My receipt
                </button>
              )}
              {qs.map((item, i) => (
                <button key={i} className="review" onClick={() => at(i, true)}>
                  <small>{num(i + 1)}</small>
                  <span>{item.title}</span>
                  <b>{answers[i] === null ? "Set" : answers[i] + "%"}</b>
                  {!submitted && !closed && <SquarePen />}
                </button>
              ))}
              <button className="outline" onClick={openRound}>
                {startLabel}
              </button>
            </>
          )}
          {view === "done" && (
            <>
              <div className="kicker">
                <Check />
                Saved on the server
              </div>
              <h2>Forecasts locked, {alias}.</h2>
              <p>
                Keep your private link to reopen your predictions and see your
                score on another device. Anyone with this link can read your
                answers.
              </p>
              <div className="actions">
                <button className="primary" onClick={() => copy(true)}>
                  <Copy />
                  {copied === "receipt" ? "Copied" : "Copy private link"}
                </button>
                <button className="outline" onClick={() => go("review")}>
                  See my 24 forecasts
                </button>
              </div>
              <div className="panel">
                <h3>How was the pilot?</h3>
                <p>
                  Tell us which questions made you think, what felt unclear or
                  what you would change.
                </p>
                <button className="outline" onClick={feedback}>
                  <MessageSquare />
                  Send feedback
                </button>
              </div>
              <h3>Your outlook</h3>
              <p>Average probability you assigned to Yes in each topic</p>
              {topics.map((t, i) => {
                const avg = Math.round(
                  answers
                    .slice(i * 4, i * 4 + 4)
                    .reduce<number>((a, v) => a + (v ?? 0), 0) / 4,
                );
                return (
                  <div className="chart" key={t}>
                    <span>{t}</span>
                    <div>
                      <div style={{ width: avg + "%" }} />
                    </div>
                    <b>{avg}%</b>
                  </div>
                );
              })}
              <div className="actions">
                <button className="outline" onClick={() => go("board")}>
                  Leaderboard
                </button>
                <button onClick={() => copy()}>
                  {copied === "invite" ? "Copied" : "Copy challenge invite"}
                </button>
              </div>
            </>
          )}
          {view === "method" && (
            <>
              <div className="kicker">Pilot · 2027</div>
              <h2>How it works</h2>
              <h3>Make an independent forecast</h3>
              <p>
                Give every event a probability from 0 to 100%. Use the research
                links if you like. Please make one entry per person, without
                consulting other forecasts or AI assistants. Drafts stay in this
                browser.
              </p>
              <h3>Lock your entry by January 15</h3>
              <p>
                Entries close at midnight UTC as January 16 begins. Submit under
                a public alias. Your private receipt opens the same answers on
                another device. Keep it safe. No email or account is required.
              </p>
              <h3>Score each prediction</h3>
              <p>
                We use the mean Brier score. Convert your percentage to a
                decimal, subtract the result (1 for Yes, 0 for No), then square
                the difference. Lower is better. A 70% forecast costs 0.09 if
                Yes and 0.49 if No.
              </p>
              <p>
                The Brier Index displays the same ranking on a higher-is-better
                scale. It equals 100 × (1 − √mean Brier score). Always answering
                50% gives an index of 50. It measures forecast quality, not
                percent correct.
              </p>
              <h3>Check the evidence</h3>
              <p>
                Dates are inclusive through 23:59 UTC in 2027. Organisers
                publish outcomes and evidence manually. Missing or materially
                changed measurements are void. Events that fail to occur by
                their deadlines resolve No. Every scored question has equal
                weight.
              </p>
              <h3>Compare results</h3>
              <p>
                After closing, we compare individuals, the median human forecast
                and a 50% baseline. Model entries require documented predictions
                frozen before closing. Twenty-four questions make this a pilot.
                Rankings and calibration are provisional.
              </p>
              <h3>Data and privacy</h3>
              <p>
                Organisers store your alias, predictions, receipt and submission
                time. Only aliases, scores and aggregate results are published.
                At least three entries are required to show question-level crowd
                estimates. Feedback is stored separately with the question
                number when relevant. Avoid personal details.
              </p>
              <button className="primary" onClick={openRound}>
                {startLabel}
              </button>
            </>
          )}
          {view === "board" && (
            <>
              <div className="kicker">2027 challenge</div>
              <h2>Leaderboard</h2>
              {board ? (
                <>
                  <p>
                    {board.n} locked {board.n === 1 ? "entry" : "entries"} ·{" "}
                    {stats.n} of 24 scored
                  </p>
                  {!board.closed ? (
                    <div className="panel">
                      <LockKeyhole />
                      <h3>Predictions are sealed</h3>
                      <p>
                        Entries close January 15, 2027 at 23:59 UTC. Rankings
                        appear as results are verified. Everyone competes on the
                        same questions.
                      </p>
                      <button className="primary" onClick={openRound}>
                        {startLabel}
                      </button>
                    </div>
                  ) : (
                    <>
                      <p>
                        Lower Brier scores are better. The index ranges from 0
                        to 100. Higher is better.
                      </p>
                      <div className="chart">
                        <b>Forecaster</b>
                        <b>Brier</b>
                        <b>Index</b>
                      </div>
                      {board.rows.map((r) => (
                        <div className="chart" key={r.type + r.alias}>
                          <span>
                            {r.alias}
                            <small>{r.type}</small>
                          </span>
                          <span>{r.brier?.toFixed(3) ?? "—"}</span>
                          <b>
                            {r.brier === null
                              ? "—"
                              : (100 * (1 - Math.sqrt(r.brier))).toFixed(1)}
                          </b>
                        </div>
                      ))}
                      {submitted && stats.n > 0 && (
                        <>
                          <h3>Your calibration</h3>
                          <p>
                            Mean estimate and observed Yes frequency in 20-point
                            bands. Small groups give noisy estimates.
                          </p>
                          {stats.bins.map((b, i) =>
                            b.count ? (
                              <p key={i}>
                                {Math.round(b.forecast * 100)}% predicted ·{" "}
                                {Math.round(b.actual * 100)}% observed · n ={" "}
                                {b.count}
                              </p>
                            ) : null,
                          )}
                        </>
                      )}
                      <h3>Question results</h3>
                      {qs.map((item, i) => (
                        <div className="result" key={i}>
                          {item.title}
                          <small>
                            {submitted ? "You " + answers[i] + "% · " : ""}
                            {board.crowd?.length
                              ? "Median " + board.crowd[i] + "% · "
                              : ""}
                            {outcomes[i + 1] ? (
                              <a href={outcomes[i + 1].source}>
                                {
                                  { "0": "No", "1": "Yes", void: "Void" }[
                                    outcomes[i + 1].value
                                  ]
                                }{" "}
                                · Source
                              </a>
                            ) : (
                              "Pending"
                            )}
                          </small>
                        </div>
                      ))}
                    </>
                  )}
                </>
              ) : !error ? (
                <p>Loading standings…</p>
              ) : (
                <button
                  onClick={() => {
                    setError("");
                    loadBoard();
                  }}
                >
                  Try again
                </button>
              )}
            </>
          )}
        </main>
      )}
      <footer className="shell">
        <span>ForkingPathfinder · 2027 pilot</span>
        <a target="_blank" rel="noreferrer" href={repo}>
          GitHub
        </a>
        <button onClick={() => copy()}>
          <Copy />
          {copied === "invite" ? "Copied" : "Share challenge"}
        </button>
      </footer>
      <dialog ref={dialog} aria-label="Pilot feedback">
        <div className="row">
          <div className="kicker">
            Pilot feedback {view === "quiz" ? "· Q" + (index + 1) : ""}
          </div>
          <button
            aria-label="Close feedback"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        {sent ? (
          <>
            <h3>Thank you. Feedback received.</h3>
            <button className="outline" onClick={() => dialog.current?.close()}>
              Done
            </button>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <label>
              What would you change?
              <textarea
                maxLength={1200}
                required
                placeholder="A confusing question, a missing topic, or something you liked…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>
            <p>
              Only the organisers can read this. Please leave out personal
              details.
            </p>
            {feedbackError && <p role="alert">{feedbackError}</p>}
            <button className="primary" disabled={busy || !message.trim()}>
              Send feedback
            </button>
          </form>
        )}
      </dialog>
    </>
  );
}
