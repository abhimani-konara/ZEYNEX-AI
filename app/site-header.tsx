"use client";
import { useEffect, useRef, useState } from "react";

import { names, pages, pathFor, type Section } from "./routes";
const links = pages
  .filter((p) => p !== "privacy")
  .map((p) => [names[p], p] as const);
export default function SiteHeader({ current }: { current: Section }) {
  const [open, setOpen] = useState(false),
    solid = current !== "home";
  const ref = useRef<HTMLElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function close(e: KeyboardEvent) {
      if (e.key === "Escape" && ref.current?.contains(document.activeElement)) {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    function outside(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header
        ref={ref}
        className={"header" + (open ? " opened" : "") + (solid ? " solid" : "")}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <div className="bar wrap">
          <a
            className="logo"
            href="/"
            onClick={() => setOpen(false)}
            aria-label="ZEYNEX AI home"
          >
            <img width="360" height="120" src="/brand.svg" alt="ZEYNEX AI" />
          </a>
          <button
            ref={trigger}
            className="hamburger"
            aria-controls="nav"
            aria-expanded={open}
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
          <nav id="nav" aria-label="Main">
            {links.map(([label, id]) => (
              <a
                key={id}
                href={pathFor(id)}
                aria-current={current === id ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            className="talk nexusAsk"
            aria-haspopup="dialog"
            onClick={() => {
              setOpen(false);
              window.dispatchEvent(new Event("ask-nexus"));
            }}
          >
            <img src="/symbol.svg" alt="" width="24" height="22" /> Ask Nexus
          </button>
        </div>
      </header>
    </>
  );
}
