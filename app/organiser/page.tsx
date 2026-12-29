"use client";
import { useEffect, useState } from "react";
import { questions, cutoff, edition } from "../../lib/round";
import { parseRun, type Report, type Snapshot } from "../../lib/model";
import "./desk.css";

function download(data: Snapshot) {
  const href = URL.createObjectURL(
    new Blob([JSON.stringify({ edition, questions, ...data }, null, 2)], {
      type: "application/json",
    }),
  );
  const link = document.createElement("a");
  link.href = href;
  link.download =
    "private-forecasts-" + new Date().toISOString().slice(0, 10) + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
function Forecasts({ report }: { report: Pick<Report, "answers" | "notes"> }) {
  return (
    <div>
      {report.answers.map((p, i) => (
        <div className="result" key={i}>
          <div className="row">
            <strong>
              {i + 1}. {questions[i].title}
            </strong>
            <b>{p}%</b>
          </div>
          {report.notes[i] && <p>{report.notes[i]}</p>}
        </div>
      ))}
    </div>
  );
}
function ImportPanel({ done }: { done: () => void }) {
  const [label, setLabel] = useState(""),
    [raw, setRaw] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [preview, setPreview] = useState<ReturnType<typeof parseRun>>();
  async function submit() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/organiser", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-FP-Action": "import",
        },
        body: JSON.stringify({ label, raw }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw Error(data.error || "Could not import.");
      done();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <h3>Import a model run</h3>
      <p>
        Use a fresh chat with browsing and tools off. Keep the first complete
        answer for each model. The same 36 predictions enter both rankings.
        Model answers stay out of the human median.
      </p>
      <a href="/models" target="_blank" rel="noreferrer">
        Open the 36-question prompt
      </a>
      {Date.now() >= Date.parse(cutoff) ? (
        <p>Entries are closed.</p>
      ) : (
        <div className="panel">
          <label>
            Public model label
            <input
              disabled={busy}
              maxLength={80}
              placeholder="Provider, model, version and reasoning setting"
              value={label}
              onChange={(e) => {
                setLabel(e.target.value);
                setPreview(undefined);
                setError("");
              }}
            />
          </label>
          <label>
            Full JSON response
            <textarea
              disabled={busy}
              value={raw}
              maxLength={55000}
              placeholder="Paste the entire response here"
              onChange={(e) => {
                setRaw(e.target.value);
                setPreview(undefined);
                setError("");
              }}
            />
          </label>
          {error && <p role="alert">{error}</p>}
          {!preview ? (
            <button
              className="primary"
              onClick={() => {
                try {
                  setPreview(parseRun(label, raw));
                  setError("");
                } catch (e) {
                  setError((e as Error).message);
                }
              }}
            >
              Check forecasts
            </button>
          ) : (
            <>
              <h3>{preview.alias} · 36 valid forecasts</h3>
              <p>
                Review the probabilities and reasons below. Saving locks this
                entry and records the import time in UTC.
              </p>
              <button className="primary" disabled={busy} onClick={submit}>
                {busy ? "Saving…" : "Save and lock model entry"}
              </button>
              <Forecasts report={preview} />
            </>
          )}
        </div>
      )}
    </>
  );
}
export default function Organiser() {
  const [data, setData] = useState<Snapshot>(),
    [code, setCode] = useState(0),
    [mode, setMode] = useState("Entries");
  const [selected, select] = useState(0),
    [question, setQuestion] = useState(0),
    [notice, setNotice] = useState("");
  async function load() {
    setCode(0);
    setData(undefined);
    select(0);
    try {
      const res = await fetch("/api/organiser", { cache: "no-store" });
      if (res.ok) setData((await res.json()) as Snapshot);
      setCode(res.status);
    } catch {
      setCode(500);
    }
  }
  useEffect(() => {
    if (location.hash === "#import") setMode("Import model");
    load();
  }, []);
  const current = data?.reports[selected];
  return (
    <main className="narrow desk">
      <div className="row">
        <a href="/">ForkingPathfinder</a>
        <span className="kicker">Owner access</span>
      </div>
      <h2>Forecast desk</h2>
      {!data ? (
        code === 401 || code === 403 ? (
          <div className="panel">
            <p>
              {code === 403
                ? "This ChatGPT account does not own the pilot. Switch to the site owner’s account."
                : "Sign in with the ChatGPT account that owns this pilot to see private entries and import model forecasts."}
            </p>
            <a
              className="primary"
              target="_top"
              href={
                code === 403
                  ? "/signout-with-chatgpt?return_to=%2Forganiser"
                  : "/signin-with-chatgpt?return_to=%2Forganiser"
              }
            >
              {code === 403 ? "Sign out" : "Sign in with ChatGPT"}
            </a>
          </div>
        ) : code ? (
          <button onClick={load}>Unable to load entries. Try again</button>
        ) : (
          <p>Checking access…</p>
        )
      ) : (
        <>
          <p>
            {data.reports.filter((r) => r.kind === "Human").length} human
            entries · {data.reports.filter((r) => r.kind === "Model").length}{" "}
            model entries · {data.feedback.length} feedback messages
          </p>
          <div className="actions">
            {["Entries", "By question", "Feedback", "Import model"].map((t) => (
              <button
                key={t}
                aria-pressed={t === mode}
                className="outline"
                onClick={() => {
                  setMode(t);
                  setNotice("");
                }}
              >
                {t}
              </button>
            ))}
          </div>
          {notice && <p role="status">{notice}</p>}
          {mode === "Import model" ? (
            <ImportPanel
              done={() => {
                setMode("Entries");
                setNotice("Model entry saved and locked.");
                load();
                window.scrollTo(0, 0);
              }}
            />
          ) : mode === "Feedback" ? (
            data.feedback.length ? (
              data.feedback.map((item, i) => (
                <div className="result" key={i}>
                  <small>
                    {item.question ? "Q" + item.question : "General"} ·{" "}
                    {item.created} UTC
                  </small>
                  <p>{item.message}</p>
                </div>
              ))
            ) : (
              <p>No feedback yet.</p>
            )
          ) : !data.reports.length ? (
            <div className="panel">
              No submissions yet. Browser drafts stay on the participant’s
              device.
            </div>
          ) : mode === "Entries" && current ? (
            <>
              <label>
                Forecaster
                <select
                  value={selected}
                  onChange={(e) => select(+e.target.value)}
                >
                  {data.reports.map((r, i) => (
                    <option key={i} value={i}>
                      {r.alias} · {r.kind} · {r.answers.length} forecasts
                    </option>
                  ))}
                </select>
              </label>
              <small>
                {current.created} UTC{" "}
                {current.protocol && " · " + current.protocol}
              </small>
              <Forecasts report={current} />
            </>
          ) : (
            <>
              <label>
                Question
                <select
                  value={question}
                  onChange={(e) => setQuestion(+e.target.value)}
                >
                  {questions.map((q, i) => (
                    <option key={i} value={i}>
                      {i + 1}. {q.title}
                    </option>
                  ))}
                </select>
              </label>
              <h3>{questions[question].title}</h3>
              {data.reports.map((r, i) => (
                <div className="result" key={i}>
                  <div className="row">
                    <span>
                      {r.alias} · {r.kind}
                    </span>
                    <b>
                      {r.answers[question] === undefined
                        ? "Skipped"
                        : r.answers[question] + "%"}
                    </b>
                  </div>
                  {r.notes[question] && <p>{r.notes[question]}</p>}
                </div>
              ))}
            </>
          )}
          <div className="actions">
            <button className="outline" onClick={load}>
              Refresh
            </button>
            <button className="outline" onClick={() => download(data)}>
              Download private JSON
            </button>
          </div>
          <small>
            Keep exports private. They include notes, feedback and all submitted
            probabilities. No receipt keys are exported.
          </small>
        </>
      )}
    </main>
  );
}
