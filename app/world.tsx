"use client";
import { useEffect, useRef } from "react";
import { wire } from "./kinetics";
export function SymbolIcon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {name === "Pause" ? (
        <path strokeWidth="3" d="M8 5v14m8-14v14" />
      ) : name === "Play" ? (
        <path
          stroke="none"
          fill="currentColor"
          d="M6 3.9c0-.9.8-1.3 1.6-.9L21 11c.8.5.8 1.5 0 2L7.6 21c-.8.4-1.6 0-1.6-.9Z"
        />
      ) : name === "Close" ? (
        <path d="M5 5l14 14M19 5 5 19" />
      ) : name === "Mouse" ? (
        <>
          <rect x="5" y="2" width="14" height="20" rx="7" />
          <path className="wheel" d="M12 6v4" />
        </>
      ) : (
        <path d="M12 4v16M4 12h16" />
      )}
    </svg>
  );
}
export function Surface({ shape, paused }: { shape: number; paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => wire(ref.current!, shape, paused), [shape, paused]);
  return (
    <canvas
      aria-hidden="true"
      className={shape === 3 ? "ribbon" : "model"}
      ref={ref}
      width={shape === 3 ? 1680 : 295}
      height={shape === 3 ? 280 : 265}
    />
  );
}
