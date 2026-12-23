"use client";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ready, routeQuestion } from "./local-model";
import { answer, type Answer } from "./advisor";
import { services, industries } from "./data";

const suggestions = [
  "What do you offer?",
  "I run a hotel",
  "Automate follow-ups",
  "Meet the founders",
  "Request a consultation",
];
type Turn = { id: number; q: string; a: Answer };
export default function Agent({ paused }: { paused: boolean }) {
  const sequence = useRef(0);
  const [typing, type] = useState(false);
  const [count, show] = useState(0);
  const [question, ask] = useState("");
  const pane = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null),
    log = useRef<HTMLDivElement>(null);
  const [turns, set] = useState<Turn[]>([]),
    [warning, warn] = useState("");
  const limits = useRef<number[]>([]);
  const [available, enable] = useState(false),
    [busy, wait] = useState(false);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => {
    ready().then(enable);
    return () => pending.current?.abort();
  }, []);
  const path = usePathname();
  const context = useRef<{ sector?: number; service?: number }>({});
  const last = turns.at(-1)?.a;
  useEffect(() => {
    function open() {
      pane.current?.showModal();
      input.current?.focus();
    }
    window.addEventListener("ask-nexus", open);
    return () => window.removeEventListener("ask-nexus", open);
  }, []);
  useEffect(() => {
    pane.current?.close();
  }, [path]);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns]);
  useEffect(() => {
    if (!typing || !last) return;
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      type(false);
      return;
    }
    const start = performance.now();
    const duration = Math.min(2300, last.text.length * 15);
    let frame = 0;
    function tick(t: number) {
      const elapsed = t - start - 280;
      if (elapsed >= duration) {
        type(false);
        return;
      }
      show(Math.floor((Math.max(0, elapsed) / duration) * last!.text.length));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [typing, last, paused]);
  useEffect(() => {
    const panel = log.current;
    if (!panel) return;
    if (
      question ||
      panel.scrollHeight - panel.scrollTop - panel.clientHeight < 135
    )
      panel.scrollTop = panel.scrollHeight;
  }, [count, question, typing]);
  function clear() {
    type(false);
    ask("");
    pending.current?.abort();
    pending.current = null;
    wait(false);
    set([]);
    context.current = {};
    warn("");
    if (input.current) input.current.value = "";
    input.current?.focus();
  }
  async function respond(raw: string) {
    if (busy) return;
    const q = raw.trim();
    if (!q || q.length > 360) {
      warn("Enter a short question first.");
      return;
    }
    const now = Date.now();
    limits.current = limits.current.filter((t) => now - t < 30000);
    if (limits.current.length >= 15) {
      warn("Please wait a moment before asking again.");
      return;
    }
    limits.current.push(now);
    warn("");
    type(false);
    ask(q);
    if (input.current) input.current.value = "";
    let a = answer(q, context.current);
    if (
      available &&
      !a.source &&
      a.url === "/services/" &&
      !/^(hi|hey|hello)\b/i.test(q)
    ) {
      const controller = new AbortController();
      pending.current = controller;
      wait(true);
      const topic = await Promise.race([
        routeQuestion(q, controller.signal),
        new Promise<undefined>((resolve) =>
          setTimeout(() => resolve(undefined), 3200),
        ),
      ]);
      if (pending.current !== controller) return;
      controller.abort();
      pending.current = null;
      wait(false);
      if (topic) a = answer(topic, context.current);
    }
    if (a.sector != null) context.current.sector = a.sector;
    if (a.service != null) context.current.service = a.service;
    ask("");
    show(0);
    type(!paused && !matchMedia("(prefers-reduced-motion: reduce)").matches);
    const id = ++sequence.current;
    set((prev) => [...prev.slice(-9), { id, q, a }]);
    if (input.current) input.current.value = "";
  }
  function prepare() {
    const { service, sector } = context.current;
    const topic = service != null ? services[service].title : "Not sure yet";
    const draft = {
      topic,
      sector: sector != null ? industries[sector][0] : "",
      text:
        "I'd like a consultation" +
        (service != null ? " about " + topic : "") +
        (sector != null
          ? " for a business in " + industries[sector][0].toLowerCase()
          : "") +
        ". Could we discuss the workflow and next steps?",
    };
    pane.current?.close();
    if (path.replace(/\/$/, "") === "/services" || path.replace(/\/$/, "") === "/contact")
      window.dispatchEvent(new CustomEvent("nexus-brief", { detail: draft }));
    else {
      try {
        sessionStorage.setItem("nexus-brief", JSON.stringify(draft));
      } catch {}
    }
  }
  return (
    <dialog
      ref={pane}
      className="nexusPanel"
      aria-labelledby="nexusTitle"
      onClick={(e) => {
        if (
          e.target === pane.current &&
          e.clientX < pane.current.getBoundingClientRect().left
        )
          pane.current.close();
      }}
    >
      <div className="nxHead">
        <img src="/symbol.svg" width="44" height="40" alt="" />
        <div>
          <strong id="nexusTitle">Nexus</strong>
          <small>
            {available
              ? "AI agent · On-device"
              : "Enquiry guide · Local search"}
          </small>
        </div>
        <button onClick={clear} type="button">
          Reset
        </button>
        <button
          onClick={() => pane.current?.close()}
          type="button"
          aria-label="Close assistant"
        >
          ×
        </button>
      </div>
      <div className="nxLog" ref={log}>
        {!turns.length && !busy && (
          <div className="nxHello">
            <div className="nxOrbit">
              <img src="/symbol.svg" alt="" />
            </div>
            <h2>
              What could your team do <em>faster?</em>
            </h2>
            <p>
              Describe a task. I’ll match it to a ZEYNEX service and help you
              prepare an enquiry.
            </p>
          </div>
        )}
        <div role="log" aria-live="polite">
          {turns.map(({ id, q, a }, i) => (
            <div key={id} className="nxTurn">
              <div>{q}</div>
              {typing && i === turns.length - 1 ? (
                <>
                  <span className="nxAccessible">{a.text}</span>
                  <p aria-hidden="true" className="nxTyping">
                    {count ? a.text.slice(0, count) : <Dots />}
                  </p>
                </>
              ) : (
                <p>{a.text}</p>
              )}
              {(!typing || i !== turns.length - 1) && a.source && (
                <small>{a.source}</small>
              )}
              {!typing && !busy && i === turns.length - 1 && (
                <div className="nxLinks">
                  {a.url !== "/contact/" && (
                    <a
                      href={a.url}
                      data-direct
                      onClick={() => pane.current?.close()}
                    >
                      {a.label} ↗
                    </a>
                  )}
                  <a
                    href="/contact/"
                    data-direct
                    onClick={(e) => {
                      if (path.replace(/\/$/, "") === "/contact")
                        e.preventDefault();
                      prepare();
                    }}
                  >
                    Prepare enquiry ↗
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
        {busy && (
          <div className="nxTurn">
            <div>{question}</div>
            <p>
              <Dots />
            </p>
          </div>
        )}
        {typing && (
          <button type="button" className="nxSkip" onClick={() => type(false)}>
            Show full reply
          </button>
        )}
        <div className="nxChoices" hidden={typing || busy}>
          {(last?.service != null
            ? [
                "How does it work?",
                "What does it cost?",
                "Request a consultation",
              ]
            : suggestions
          ).map((s) => (
            <button key={s} onClick={() => respond(s)}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="nxBottom">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            respond(input.current?.value || "");
          }}
        >
          <input
            ref={input}
            readOnly={busy}
            placeholder="Type your question…"
            aria-label="Question for Nexus"
            maxLength={360}
            autoComplete="off"
            required
          />
          <button disabled={busy} aria-label="Send question" type="submit">
            ↑
          </button>
        </form>
        <small role="status">
          {busy
            ? "Matching your question…"
            : warning ||
              (available
                ? "On-device AI helps select verified information. Keep private details out of chat."
                : "Local search without generative AI. Keep private details out of chat.")}
        </small>
      </div>
    </dialog>
  );
}

function Dots() {
  return (
    <span className="nxDots" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}
