"use client";
import { useEffect, useRef, useState } from "react";
import {
  BrainCircuit,
  Layers3,
  Cpu,
  Bot,
  Users,
  Globe2,
  ShieldCheck,
  Microscope,
  HeartHandshake,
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
import {
  questions as qs,
  topics,
  repo,
  cutoff,
  perTopic,
  core,
  edition,
} from "../lib/round";
import { score, outcomes } from "../lib/scoring";
import { Paths } from "./paths";

import { Outlook, type Comparisons } from "./outlook";
const icons = [
  BrainCircuit,
  Layers3,
  Cpu,
  Bot,
  Users,
  ShieldCheck,
  Microscope,
  Globe2,
  HeartHandshake,
];
const key = "fp-" + edition;
const emptyNotes = () => qs.map(() => "");
const num = (n: number) => String(n).padStart(2, "0");
const label = (i: number) => topics[Math.floor(i / perTopic)];
const blank = () => qs.map(() => null as number | null);
type View = "home" | "quiz" | "review" | "board" | "method" | "done";
type Board = {
  n: number;
  extended?: number;
  extra?: Board;
  closed: boolean;
  rows: { alias: string; type: string; brier: number | null }[];
  crowd?: number[];
};
async function api<
  T = {
    alias: string;
    answers: number[];
    notes: string[];
    experts: Comparisons;
  },
>(data?: object): Promise<T> {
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
  const [locked, setLocked] = useState(0),
    [extended, setExtended] = useState(false),
    [notes, setNotes] = useState(emptyNotes),
    [refs, setRefs] = useState<Comparisons>([]),
    [wide, setWide] = useState(false),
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
  const closed = !!board?.closed || Date.now() >= Date.parse(cutoff);
  const total = extended ? qs.length : core;
  const count = answers.slice(0, total).filter((x) => x !== null).length;
  const mainDone = answers.slice(0, core).every((x) => x !== null);
  const finished = count === total;
  const submitted = locked >= total;
  const readonly = index < locked || closed;
  const q = qs[index],
    value = answers[index];
  const ranking = wide && board?.closed ? board.extra : board;
  const rankSize = wide ? qs.length : core;
  const stats = score(answers.slice(0, rankSize) as number[]);
  const firstMissing = answers.findIndex((v, i) => i < total && v === null);
  function go(v: View) {
    setView(v);
    setMenu(false);
    setError("");
    setCopied("");
    window.scrollTo(0, 0);
  }
  function at(i: number, edit = false) {
    if (i >= core && !extended) setExtended(true);
    setIndex(i);
    setEditing(edit);
    go("quiz");
  }
  function openRound() {
    if (submitted || (closed && locked)) go("done");
    else if (closed) go("board");
    else if (finished) go("review");
    else at(firstMissing);
  }
  function addExtra() {
    setExtended(true);
    const next = answers.findIndex((v, i) => i >= core && v === null);
    if (next < 0) go("review");
    else at(next);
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
  async function save(id: string, restore = false, size = total) {
    setBusy(true);
    setError("");
    try {
      const data = await api(
        restore
          ? { action: "get", id }
          : {
              action: locked ? "extend" : "submit",
              edition,
              id,
              alias,
              answers: answers.slice(0, size),
              notes: notes.slice(0, size),
            },
      );
      const n = data.answers.length;
      setReceipt(id);
      setLocked(n);
      setAlias(data.alias);
      setRefs(data.experts);
      setAnswers((old) => [
        ...data.answers,
        ...(restore && id !== receipt ? blank() : old).slice(n),
      ]);
      setNotes((old) => [
        ...data.notes,
        ...(restore && id !== receipt ? emptyNotes() : old).slice(n),
      ]);
      setExtended(n > core);
      history.replaceState(null, "", location.pathname);
      go("done");
      loadBoard();
    } catch (e) {
      setError((e as Error).message);
      window.scrollTo(0, 0);
    } finally {
      setBusy(false);
    }
  }
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const linkId = location.hash.match(/^#receipt=([a-f0-9-]{36})$/)?.[1];
    let d;
    try {
      d = JSON.parse(localStorage.getItem(key) || "null");
    } catch {
      setLocal(false);
    }
    const ok =
      d?.answers?.length === qs.length &&
      d?.notes?.length === qs.length &&
      d?.id;
    const id = ok ? d.id : crypto.randomUUID();
    setReceipt(id);
    if (ok) {
      setAnswers(d.answers);
      setAlias(d.alias);
      setNotes(d.notes);
      setExtended(!!d.extended);
      setLocked(d.locked || 0);
    }
    setHydrated(true);
    if (linkId) save(linkId, true);
    else if (ok && d.locked) {
      setBusy(true);
      api({ action: "get", id })
        .then((data) => {
          setRefs(data.experts);
          setLocked(data.answers.length);
          setAnswers((old) => [
            ...data.answers,
            ...old.slice(data.answers.length),
          ]);
          setNotes((old) => [...data.notes, ...old.slice(data.notes.length)]);
          if (data.answers.length > core) setExtended(true);
        })
        .catch(() =>
          setError("Could not refresh your saved entry. Reload to retry."),
        )
        .finally(() => setBusy(false));
      loadBoard();
    }
  }, []);
  useEffect(() => {
    if (!receipt || !hydrated) return;
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          id: receipt,
          answers,
          notes,
          alias,
          locked,
          extended,
        }),
      );
    } catch {
      setLocal(false);
    }
  }, [hydrated, receipt, answers, notes, alias, locked, extended]);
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
      window.prompt(
        privateLink ? "Private link for your records" : "Share the challenge",
        link,
      );
    }
  }
  function choose(n: number | null) {
    if (readonly || busy) return;
    setAnswers((a) => a.map((v, i) => (i === index ? n : v)));
  }
  const startLabel =
    submitted || (closed && locked)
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
      {!!locked && <button onClick={() => go("done")}>My outlook</button>}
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
            aria-label="Share challenge"
            onClick={() => copy()}
          >
            <Copy />
            {copied === "invite" ? "Copied" : "Share"}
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
                How much will AI change the world in 2027? Make 24 predictions,
                then compare your outlook with leading researchers. Add 12 more
                if you like.
              </p>
              <div className="start">
                <button
                  className="primary"
                  disabled={busy || !hydrated}
                  onClick={openRound}
                >
                  {startLabel}
                </button>
                <span>
                  <Clock3 />
                  {extended ? "25–30 min" : "20 min"}
                </span>
                <span>
                  <ListChecks />
                  {count ? count + " / " + total : total + " questions"}
                </span>
              </div>
              <div className="deadline">
                Entries close 15 Jan 2027 at 23:59 UTC
              </div>
            </div>
            <div className="art">
              <Paths />
            </div>
          </section>
          {[0, 6].map((start) => (
            <section className="topics" key={start}>
              <div className="row">
                <h2>{start ? "Extended round" : "Main challenge"}</h2>
                <span className="meta">
                  {start
                    ? "3 topics · 4 questions each"
                    : "6 topics · 24 questions"}
                </span>
              </div>
              {start > 0 && (
                <p className="sub">
                  12 optional questions · Enter the extended leaderboard as
                  well.
                </p>
              )}
              <div className="grid">
                {topics.slice(start, start === 0 ? 6 : 9).map((t, j) => {
                  const i = start + j,
                    Icon = icons[i];
                  return (
                    <details key={t} name="topic">
                      <summary>
                        <Icon />
                        {t}
                        <Plus className="plus" />
                      </summary>
                      {qs.slice(i * 4, i * 4 + 4).map((item, k) => (
                        <button
                          key={k}
                          disabled={busy}
                          onClick={() => at(i * 4 + k)}
                        >
                          <small>{num(i * 4 + k + 1)}</small>
                          {item.title}
                        </button>
                      ))}
                    </details>
                  );
                })}
              </div>
            </section>
          ))}
        </main>
      ) : (
        <main className="narrow">
          {view === "quiz" && (
            <>
              <div className="row">
                <div className="kicker">{label(index)}</div>
                <button className="link" onClick={() => go("review")}>
                  Review · {count}/{total}
                </button>
              </div>
              <div className="progress">
                {qs.slice(0, total).map((item, i) => (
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
                  {index >= core ? "Optional" : "Question"} {num(index + 1)} /{" "}
                  {total} · {q.date}, 2027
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
                    {q.rule} Missing or incomparable measurements are void.
                    Delayed reports are accepted through 30 June 2028.
                  </p>
                  <a target="_blank" rel="noreferrer" href={q.url}>
                    {q.name}
                  </a>
                </details>
                <div className="panel">
                  <div className="row">
                    <strong>Chance of Yes</strong>
                    <span className="value">
                      {readonly ? (
                        value === null ? (
                          "—"
                        ) : (
                          value + "%"
                        )
                      ) : (
                        <>
                          <input
                            aria-label="Exact percentage"
                            type="number"
                            inputMode="numeric"
                            step="1"
                            min="0"
                            max="100"
                            placeholder="—"
                            value={value ?? ""}
                            onChange={(e) => {
                              const v = e.target.value;
                              if (v === "") choose(null);
                              else if (/^\d{1,3}$/.test(v) && Number(v) <= 100)
                                choose(Number(v));
                            }}
                          />{" "}
                          %
                        </>
                      )}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    aria-label="Chance of Yes in percent"
                    disabled={readonly}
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
                  {!readonly && (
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
                <details className="reason" open={!!notes[index]}>
                  <summary>
                    <SquarePen />
                    Your reasoning · optional
                    <Plus className="plus" />
                  </summary>
                  <textarea
                    aria-label="Your reasoning"
                    value={notes[index]}
                    maxLength={500}
                    disabled={readonly}
                    placeholder="What would change your mind?"
                    onChange={(e) => {
                      const v = e.target.value;
                      setNotes((old) =>
                        old.map((s, i) => (i === index ? v : s)),
                      );
                    }}
                  />
                  <small>
                    {notes[index].length}/500 · Saved with your entry. Avoid
                    personal details.
                  </small>
                </details>
              </article>
              <div className="row">
                <button onClick={() => (index ? at(index - 1) : go("home"))}>
                  {index ? "Previous" : "Home"}
                </button>
                <button
                  className="primary"
                  disabled={!readonly && value === null}
                  onClick={() =>
                    editing || index === total - 1
                      ? go("review")
                      : at(index + 1)
                  }
                >
                  {editing || index === total - 1
                    ? "Review forecasts"
                    : "Next question"}
                </button>
              </div>
              <p className="small">
                {!readonly && local ? "Draft saved on this device. " : ""}
                <button className="link" onClick={feedback}>
                  Give feedback on this question
                </button>
              </p>
            </>
          )}
          {view === "review" && (
            <>
              <div className="kicker">
                {count} of {total} answered
              </div>
              <h2>
                {submitted ? "Your locked forecasts" : "Review forecasts"}
              </h2>
              {!!locked && (
                <button className="link" onClick={() => go("done")}>
                  My outlook and private link
                </button>
              )}
              {!closed && !submitted && (
                <div className="panel">
                  {finished ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        save(receipt);
                      }}
                    >
                      {locked ? (
                        <h3>Extend your entry as {alias}</h3>
                      ) : (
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
                      )}
                      <p>
                        {locked
                          ? "Your first 24 answers stay locked. Submit the remaining 12 to join the extended leaderboard."
                          : extended
                            ? "You’ll enter both leaderboards. All 36 forecasts will lock."
                            : "Lock your first 24 answers now. You can still add 12 more before entries close."}{" "}
                        Only your alias and scores appear publicly. Organisers
                        and people with your private link can see the forecasts
                        and notes.
                      </p>
                      <button disabled={busy || !receipt} className="primary">
                        <LockKeyhole />
                        {busy
                          ? "Saving…"
                          : locked
                            ? "Submit extra 12"
                            : "Lock and submit"}
                      </button>
                    </form>
                  ) : (
                    <button className="primary" onClick={openRound}>
                      Continue · {total - count} remaining
                    </button>
                  )}
                  {!locked && mainDone && !extended && (
                    <button className="link switch" onClick={addExtra}>
                      Answer 12 optional questions first
                    </button>
                  )}
                  {extended && (
                    <button
                      disabled={busy}
                      className="link switch"
                      onClick={() => {
                        setExtended(false);
                        if (locked) go("done");
                      }}
                    >
                      {locked
                        ? "Return to my main entry"
                        : "Switch to the 24-question round"}
                    </button>
                  )}
                </div>
              )}
              {qs.slice(0, total).map((item, i) => (
                <div key={i}>
                  {i % 4 === 0 && <h3>{label(i)}</h3>}
                  <button className="review" onClick={() => at(i, true)}>
                    <small>{num(i + 1)}</small>
                    <span>
                      {item.title}
                      {notes[i] && <small>{notes[i]}</small>}
                    </span>
                    <b>
                      {answers[i] === null
                        ? closed
                          ? "—"
                          : "Set"
                        : answers[i] + "%"}
                    </b>
                    {i < locked ? <LockKeyhole /> : !closed && <SquarePen />}
                  </button>
                </div>
              ))}
              <button
                className="outline"
                onClick={() =>
                  finished && !submitted && !closed
                    ? window.scrollTo(0, 0)
                    : openRound()
                }
              >
                {finished && !submitted && !closed
                  ? "Back to submission"
                  : startLabel}
              </button>
            </>
          )}
          {view === "done" && !!locked && (
            <>
              <div className="kicker">
                <Check /> {locked} forecasts saved
              </div>
              <h2>Forecasts locked, {alias}.</h2>
              <p>
                Save your private link to see your answers and scores on another
                device. Anyone with this link can read your answers and notes
                {locked === core && !closed
                  ? " and add the optional round"
                  : ""}
                . Use Share for friends.
              </p>
              <div className="actions">
                <button className="primary" onClick={() => copy(true)}>
                  <LockKeyhole />
                  {copied === "receipt" ? "Copied" : "Copy private link"}
                </button>
                <button
                  className="outline"
                  onClick={() => {
                    setExtended(locked > core);
                    go("review");
                  }}
                >
                  See my {locked} forecasts
                </button>
              </div>
              {!closed && locked === core && (
                <div className="panel">
                  <h3>Go further</h3>
                  <p>
                    Add 12 forecasts about science, governments and AI welfare.
                    Your original answers stay locked.
                  </p>
                  <button className="outline" onClick={addExtra}>
                    {answers.slice(core).some((v) => v !== null)
                      ? "Resume extended round"
                      : "Add 12 questions"}
                  </button>
                </div>
              )}
              <div className="panel">
                <h3>Your scores</h3>
                {[core, ...(locked > core ? [qs.length] : [])].map((size) => {
                  const result = score(answers.slice(0, size) as number[]);
                  return (
                    <p key={size}>
                      {size === core ? "Main" : "Extended"} · {result.n} of{" "}
                      {size} scored ·{" "}
                      {result.brier === null
                        ? "Awaiting verified outcomes"
                        : "Brier " +
                          result.brier.toFixed(3) +
                          " · Index " +
                          result.index?.toFixed(1)}
                    </p>
                  );
                })}
                <button className="link" onClick={() => go("board")}>
                  Leaderboard
                </button>
              </div>
              <Outlook
                answers={answers.slice(0, locked) as number[]}
                refs={refs}
                peer={locked === core ? board?.crowd : board?.extra?.crowd}
                open={(i) => at(i, true)}
              />
              <div className="actions">
                <button className="primary" onClick={() => copy()}>
                  <Copy />
                  {copied === "invite" ? "Copied" : "Share challenge"}
                </button>
                <button onClick={feedback}>Send feedback</button>
              </div>
            </>
          )}
          {view === "method" && (
            <>
              <div className="kicker">Pilot · 2027</div>
              <h2>How it works</h2>
              <h3>Make an independent forecast</h3>
              <p>
                Enter a whole percentage from 0 to 100 for each question. The
                main round has 24 questions. Add all 12 optional questions to
                join the extended leaderboard as well. Use the sources for
                background. Some sources include predictions. We show
                comparisons after you lock each round. Make one entry per
                person, without consulting other forecasts or AI assistants.
              </p>
              <h3>Lock your entry by January 15</h3>
              <p>
                Entries close at midnight UTC as January 16 begins. Submit under
                a public alias. Your private receipt opens the same answers on
                another device. Keep it safe. No email or account is required.
              </p>
              <h3>Keep the links separate</h3>
              <p>
                Share copies a public invitation. Copy private link saves your
                personal receipt. Anyone with your receipt can read your notes
                and forecasts, and can add your extended round if it is still
                open. Save it before changing devices or clearing browser data.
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
                their deadlines resolve No. Each scored question has equal
                weight. Allow reporting delays through 30 June 2028. Events
                completed before entries close are void unless a specific rule
                defines a later measurement. The organiser links evidence for
                each decision.
              </p>
              <h3>Compare results</h3>
              <p>
                After closing, we compare individuals, the median human forecast
                and a 50% baseline. Model entries require documented predictions
                frozen before closing. Expert commentary stays separate from the
                rankings. Main scores use questions 1–24 and extended scores use
                1–36. Your six outlook themes summarise selected answers. The
                comparison with the crowd uses the same edition once at least
                three people enter. Rankings and calibration are provisional.
              </p>
              <h3>Data and privacy</h3>
              <p>
                Organisers store your alias, predictions, optional notes,
                receipt and submission time. Only aliases, scores and aggregate
                results are published. At least three entries are required to
                show question-level crowd estimates. Feedback is stored
                separately with the question number when relevant. Avoid
                personal details.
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
              <div className="tabs">
                {["Main · 24", "Extended · 36"].map((t, i) => (
                  <button
                    key={t}
                    aria-pressed={wide === !!i}
                    onClick={() => setWide(!!i)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {board && ranking ? (
                <>
                  <p>
                    {wide && !board.closed ? board.extended : ranking.n} locked{" "}
                    {(wide && !board.closed ? board.extended : ranking.n) === 1
                      ? "entry"
                      : "entries"}{" "}
                    · {stats.n} of {rankSize} scored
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
                      {ranking.rows.map((r) => (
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
                      {locked >= rankSize && stats.n > 0 && (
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
                      {qs.slice(0, rankSize).map((item, i) => (
                        <div className="result" key={i}>
                          {item.title}
                          <small>
                            {i < locked ? "You " + answers[i] + "% · " : ""}
                            {ranking.crowd?.length
                              ? "Median " + ranking.crowd[i] + "% · "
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
        <span>ForkingPathfinder · 2027</span>
        <button onClick={feedback}>
          <MessageSquare />
          Feedback
        </button>
        <a href="/organiser">Organiser</a>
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
