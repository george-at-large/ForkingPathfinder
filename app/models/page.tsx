"use client";
import { useState } from "react";
import { prompt } from "../../lib/model";
export default function ModelPrompt() {
  const [copied, setCopied] = useState(false);
  return (
    <main className="narrow">
      <a href="/">ForkingPathfinder</a>
      <h2>Forecast with a model</h2>
      <p>
        Start a new chat for each model with web access and tools off. Paste the
        entire prompt. Keep the model name, version and settings alongside the
        JSON it returns.
      </p>
      <div className="actions">
        <button
          className="primary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(prompt);
              setCopied(true);
            } catch {
              document.querySelector("textarea")?.select();
            }
          }}
        >
          {copied ? "Prompt copied" : "Copy full prompt"}
        </button>
        <a href="/model-prompt.txt" download>
          Download text
        </a>
        <a href="/organiser#import">Import a result</a>
      </div>
      <textarea
        aria-label="Full model prompt"
        readOnly
        value={prompt}
        style={{ height: "55vh", font: "1rem/1.5 monospace" }}
      />
    </main>
  );
}
