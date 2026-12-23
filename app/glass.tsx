"use client";
import { useRef, useEffect } from "react";
const facets = [
  "0 0,36% 0,41% 41%,0 63%",
  "36% 0,78% 0,54% 56%,41% 41%",
  "78% 0,100% 0,100% 41%,54% 56%",
  "0 63%,41% 41%,35% 100%,0 100%",
  "41% 41%,54% 56%,74% 100%,35% 100%",
  "54% 56%,100% 41%,100% 100%,74% 100%",
];
export function Glass({ open, paused }: { open: boolean; paused: boolean }) {
  const root = useRef<HTMLDivElement>(null),
    previous = useRef(open);
  useEffect(() => {
    const host = root.current!.parentElement!;
    function move(e: PointerEvent) {
      const b = host.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width,
        y = (e.clientY - b.top) / b.height;
      host.style.setProperty("--cx", x * 100 + "%");
      host.style.setProperty("--cy", y * 100 + "%");
      host.style.setProperty("--rx", (0.5 - y) * 7 + "deg");
      host.style.setProperty("--ry", (x - 0.5) * 7 + "deg");
    }
    function clear() {
      host.style.setProperty("--rx", "0deg");
      host.style.setProperty("--ry", "0deg");
    }
    if (!paused) {
      host.addEventListener("pointermove", move);
      host.addEventListener("pointerleave", clear);
    }
    return () => {
      clear();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", clear);
    };
  }, [paused]);
  useEffect(() => {
    const el = root.current!;
    const changed = previous.current !== open;
    previous.current = open;
    if (!changed || paused) return;
    const effects = Array.from(el.children).map((facet, i) => {
      const x = [-1, -0.3, 1, -1, 0.2, 1][i],
        y = i < 3 ? -1 : 1;
      const poses = [
        { opacity: 0.72, transform: "none" },
        {
          opacity: 0.7,
          transform:
            "translate3d(" +
            x * 14 +
            "%," +
            y * 13 +
            "%,25px) rotateY(" +
            x * 24 +
            "deg)",
        },
        {
          opacity: 0,
          transform:
            "translate3d(" +
            x * 41 +
            "%," +
            y * 49 +
            "%,96px) rotateY(" +
            x * 68 +
            "deg) rotateZ(" +
            y * 29 +
            "deg)",
        },
      ];
      return facet.animate(open ? poses : poses.reverse(), {
        duration: 680,
        delay: (i % 3) * 49,
        easing: "cubic-bezier(.19,.7,.26,1)",
      });
    });
    return () => effects.forEach((a) => a.cancel());
  }, [open, paused]);
  return (
    <div aria-hidden="true" className="facets" ref={root}>
      {facets.map((f) => (
        <i key={f} style={{ clipPath: "polygon(" + f + ")" }} />
      ))}
    </div>
  );
}
