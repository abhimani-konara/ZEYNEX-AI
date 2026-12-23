import { names, pages, pathFor, type Section } from "./routes";
const trail: Section[] = pages.filter((p) => p !== "privacy");
export function WorldLinks({ current }: { current: Section }) {
  const n = trail.indexOf(current);
  if (n < 1) return null;
  const previous = trail[n - 1],
    next = trail[(n + 1) % trail.length];
  return (
    <div
      className="worldDock"
      role="navigation"
      aria-label="Explore ZEYNEX in order"
    >
      <div className="wrap">
        <a rel="prev" href={pathFor(previous)}>
          <span aria-hidden="true">←</span>
          <div>
            <small>Previous</small>
            {names[previous]}
          </div>
        </a>
        <div
          className="worldTrack"
          aria-label={"Page " + (n + 1) + " of " + trail.length}
        >
          {trail.map((s, i) => (
            <i key={s} className={i === n ? "here" : ""} />
          ))}
        </div>
        <a rel="next" href={pathFor(next)}>
          <div>
            <small>{next === "home" ? "Return to" : "Next"}</small>
            {names[next]}
          </div>
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  );
}
