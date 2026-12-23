"use client";
import {SectionHeading} from "./section-heading";
import { useState, useEffect, useRef, type CSSProperties } from "react";
import { industries } from "./data";
import { SymbolIcon } from "./world";

const tags = [
  "Hospitality",
  "Consulting",
  "Property",
  "Distribution",
  "Small business",
];
const slugs = ["hospitality", "consulting", "property", "distribution", "smes"];
const impact = [
  "One reservation record keeps every shift up to date.",
  "A shared checklist helps the team manage more cases.",
  "Agents can coordinate viewings across several properties.",
  "Branches can trace orders without calling the warehouse.",
  "A shared quote history lets new staff pick up a conversation.",
];
const N = 15;
const dots = Array.from({ length: N }, (_, i) => {
  const y = 1 - ((i + 0.5) * 2) / N,
    w = Math.sqrt(1 - y * y),
    theta = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(theta) * w, y, Math.sin(theta) * w];
});
function Sphere({
  paused,
  open,
}: {
  paused: boolean;
  open: (i: number) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const orbit = useRef({
    a: 1.4,
    b: -0.09,
    v: 0,
    held: false,
    x: 0,
    y: 0,
    startX: 0,
    startY: 0,
    drag: false,
    time: 0,
  });
  const [pulse, setPulse] = useState(0);
  useEffect(() => {
    const root = host.current!,
      o = orbit.current,
      tiles = Array.from(root.querySelectorAll<HTMLButtonElement>(".tile"));
    let frame = 0,
      visible = false,
      prev = 0;
    const project = () => {
      const size = root.clientWidth,
        radius = size * 0.395,
        tilt = o.b;
      const sa = Math.sin(o.a),
        ca = Math.cos(o.a),
        sb = Math.sin(tilt),
        cb = Math.cos(tilt);
      dots.forEach(([x, y, z], i) => {
        const X = x * ca - z * sa,
          Z = x * sa + z * ca,
          Y = y * cb - Z * sb,
          D = Z * cb + y * sb;
        const k = 1 / (1.18 - D * 0.34);
        const s = tiles[i].style;
        s.transform =
          "translate(-50%,-50%) translate3d(" +
          X * radius * k +
          "px," +
          Y * radius * k +
          "px,0) rotateY(" +
          X * 36 +
          "deg) rotateX(" +
          -Y * 24 +
          "deg) scale(" +
          k +
          ")";
        s.opacity = String(Math.min(1, Math.max(0.14, 0.66 + D * 0.77)));
        s.zIndex = String(Math.round(100 + D * 85));
        s.pointerEvents = D < -0.16 ? "none" : "auto";
      });
    };
    function loop(t: number) {
      if (!visible) return;
      const dt = Math.min(48, t - prev);
      prev = t;
      if (paused && !o.held) {
        frame = 0;
        return;
      }
      if (!o.held && !paused) {
        o.v *= Math.exp(-dt * 0.005);
        o.a +=
          (t - o.time > 1600 && !root.matches(":hover") ? 0.000138 : 0) * dt +
          o.v * dt;
      }
      project();
      frame = requestAnimationFrame(loop);
    }
    const renew = () => {
      if (!frame && visible) frame = requestAnimationFrame(loop);
    };
    const resize = new ResizeObserver(project);
    resize.observe(root);
    root.addEventListener("pointerdown", renew);
    const watch = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) {
        root.classList.add("lit");
        frame = requestAnimationFrame(loop);
      }
    });
    watch.observe(root);
    project();
    return () => {
      resize.disconnect();
      root.removeEventListener("pointerdown", renew);
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [paused]);
  function burst() {
    const root = host.current!;
    const o = orbit.current;
    if (paused) return;
    setPulse((p) => p + 1);
    o.v = 0.003;
    root.querySelectorAll<HTMLElement>(".tile img").forEach((el, i) => {
      const a = i * 2.4,
        r = root.clientWidth * 0.19;
      el.animate(
        [
          { transform: "none" },
          {
            transform:
              "translate(" +
              Math.cos(a) * r +
              "px," +
              Math.sin(a) * r +
              "px) rotateY(64deg) scale(.6)",
            opacity: 0.22,
            offset: 0.42,
          },
          { transform: "none" },
        ],
        {
          duration: 1080,
          delay: i * 12,
          easing: "cubic-bezier(.29,.76,.29,1)",
        },
      );
    });
  }
  return (
    <div
      className="sphere"
      ref={host}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        const o = orbit.current;
        o.held = true;
        o.drag = false;
        o.v = 0;
        o.startX = o.x = e.clientX;
        o.startY = o.y = e.clientY;
      }}
      onPointerMove={(e) => {
        const o = orbit.current;
        if (!o.held) return;
        if (Math.hypot(e.clientX - o.startX, e.clientY - o.startY) > 6) {
          if (!o.drag) e.currentTarget.setPointerCapture(e.pointerId);
          o.drag = true;
        }
        if (!o.drag) return;
        const dx = (e.clientX - o.x) * 0.007;
        o.v = Math.max(-0.005, Math.min(0.005, dx * 0.047));
        o.a += dx;
        o.b = Math.max(-0.76, Math.min(0.76, o.b + (e.clientY - o.y) * 0.005));
        o.x = e.clientX;
        o.y = e.clientY;
        o.time = performance.now();
      }}
      onPointerUp={() => {
        orbit.current.held = false;
      }}
      onPointerCancel={() => {
        orbit.current.held = false;
      }}
      onPointerLeave={() => {
        if (!orbit.current.drag) orbit.current.held = false;
      }}
    >
      <div className="latitude" />
      <div className="latitude second" />
      {dots.map((_, i) => (
        <button
          key={i}
          className="tile"
          title={industries[i % 5][0]}
          tabIndex={-1}
          aria-label={"View " + industries[i % 5][0]}
          onClick={() => {
            if (!orbit.current.drag) open(i % 5);
          }}
        >
          <img
            src={"/industries/" + i + ".webp"}
            alt=""
            draggable={false}
            loading="lazy"
            style={{ "--lag": (i % 7) * 0.086 + "s" } as CSSProperties}
          />
        </button>
      ))}
      <button
        className="nucleus"
        disabled={paused}
        title={paused ? "Motion paused" : "Burst and regroup"}
        aria-label="Burst and regroup the gallery"
        onClick={(e) => {
          if (e.detail === 0 || !orbit.current.drag) burst();
        }}
      >
        <img alt="" src="/symbol.svg" draggable={false} />
      </button>
      <div key={pulse} className="rays">
        {Array.from({ length: 32 }, (_, i) => (
          <i key={i} style={{ transform: "rotate(" + i * 11.25 + "deg)" }} />
        ))}
      </div>
    </div>
  );
}
export function Atlas({ paused, show }: { paused: boolean; show: () => void }) {
  const [selected, set] = useState<number | null>(null),
    [grid, mode] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    function route() {
      const i = slugs.indexOf(location.hash.slice(10));
      if (location.hash.startsWith("#industry-") && i >= 0) {
        set(i);
        document
          .getElementById("industries")
          ?.scrollIntoView({ behavior: "instant" });
      } else set(null);
    }
    route();
    window.addEventListener("hashchange", route);
    return () => window.removeEventListener("hashchange", route);
  }, []);
  useEffect(() => {
    if (selected === null) {
      modal.current?.close();
      return;
    }
    if (!modal.current?.open) modal.current?.showModal();
    modal.current?.scrollTo({ top: 0, behavior: "instant" });
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selected]);
  function open(i: number) {
    const h = "#industry-" + slugs[i];
    if (selected === null) history.pushState(null, "", h);
    else history.replaceState(null, "", h);
    set(i);
  }
  function close() {
    history.replaceState(null, "", "#industries");
    set(null);
  }
  return (
    <section id="industries" className="dark universe">
      <div className="wrap cosmos">
        <div className="catalog" data-reveal>
          <div className="tag">Industries</div>
          <SectionHeading>
            AI in your <em>world.</em>
          </SectionHeading>
          <p>
            Choose an industry to see how one customer request moves through a
            business.
          </p>
          <div className="index">
            {industries.map(([s], i) => (
              <button key={s} onClick={() => open(i)}>
                <img src={"/industries/" + i + ".webp"} loading="lazy" alt="" />
                {s}
                <SymbolIcon name="Plus" />
              </button>
            ))}
          </div>
          <button className="play smallPlay" onClick={show}>
            <span>
              <SymbolIcon name="Play" />
            </span>
            Watch a booking example
          </button>
        </div>
        <div className="space">
          {grid ? (
            <div className="flat">
              {industries.map(([s], i) => (
                <button key={s} onClick={() => open(i)}>
                  <img
                    loading="lazy"
                    alt=""
                    src={"/industries/" + i + ".webp"}
                  />
                  {tags[i]}
                </button>
              ))}
            </div>
          ) : (
            <Sphere paused={paused || selected !== null} open={open} />
          )}
          <div className="galleryFooter">
            <span>
              {grid
                ? "Select an image"
                : paused
                  ? "Drag to rotate"
                  : "Drag to rotate · Tap the logo"}
            </span>
            <button onClick={() => mode(!grid)}>
              {grid ? "Sphere view" : "Grid view"}
            </button>
          </div>
        </div>
      </div>
      <dialog
        className="sector"
        ref={modal}
        aria-labelledby="sectorTitle"
        onCancel={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") open(((selected ?? 0) + 1) % 5);
          if (e.key === "ArrowLeft") open(((selected ?? 0) + 4) % 5);
        }}
      >
        {selected !== null && (
          <div className="case">
            <button className="close" onClick={close} aria-label="Close">
              <SymbolIcon name="Close" />
            </button>
            <div className="photoCase" key={selected}>
              <img alt="" src={"/industries/" + selected + ".webp"} />
              <h3 id="sectorTitle">{industries[selected][0]}</h3>
            </div>
            <article className="demo dark">
              <div className="tag">Example workflow</div>
              <div className="result" key={selected} aria-live="polite">
                <h3>“{industries[selected][1]}”</h3>
                <ol>
                  {industries[selected].slice(2).map((s, i) => (
                    <li key={s}>
                      <b>{["AI assistant", "Automation", "Human review"][i]}</b>
                      <p>{s}</p>
                    </li>
                  ))}
                </ol>
                <div className="impact">{impact[selected]}</div>
              </div>
              <div className="move">
                <button onClick={() => open((selected + 4) % 5)}>
                  Previous
                </button>
                <button onClick={() => open((selected + 1) % 5)}>
                  Next industry
                </button>
              </div>
              <a
                href={
                  "/contact/?industry=" +
                  encodeURIComponent(industries[selected][0])
                }
                onClick={close}
              >
                Discuss a similar project
              </a>
            </article>
          </div>
        )}
      </dialog>
    </section>
  );
}
