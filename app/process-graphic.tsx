"use client";
import { steps } from "./data";
const example = [
  [
    "A guest wants to arrive earlier.",
    "The hotel team shows us how they check changes across email and the booking calendar.",
  ],
  [
    "Where does the delay start?",
    "A receptionist copies the same booking details twice and waits for a manager to confirm availability.",
  ],
  [
    "A reply the team can review.",
    "We sketch a screen that shows the original booking, an available date and an AI draft together.",
  ],
  [
    "The tools work together.",
    "The assistant reads the policy. The calendar checks the date. A staff member approves the change.",
  ],
  [
    "Does the new process help?",
    "We compare response times, review corrections with staff and adjust the steps that still take too long.",
  ],
];
const icons = [
  <path
    key="discover"
    d="M20 20l-4.8-4.8M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z"
  />,
  <path key="analyse" d="M3 20h18M6 16v-5m6 5V4m6 12V8" />,
  <path
    key="design"
    d="m3 16 12-12a2.8 2.8 0 0 1 4 4L7 20l-5 1 1-5ZM13 6l4 4M12 21h9"
  />,
  <path key="implement" d="M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16" />,
  <path key="improve" d="M4 12a8 8 0 1 0 2-5l-2 3M4 4v6h6m-1 2 2 2 4-4" />,
];
export function ProcessGraphic({
  step,
  pick,
  paused,
}: {
  step: number;
  pick: (s: number) => void;
  paused: boolean;
}) {
  const active = step < 0 ? 0 : step;
  return (
    <div className="blueprint" aria-label="Example of a hotel project">
      <div className="ribbonStage">
        <svg aria-hidden="true" viewBox="0 0 640 360" className="signal">
          <defs>
            <linearGradient id="threads" x1="0" x2="1">
              <stop stopColor="#175aff" stopOpacity="0" />
              <stop offset=".19" stopColor="#1b5cfb" />
              <stop offset=".48" stopColor="#68f7ff" />
              <stop offset=".8" stopColor="#258cff" />
              <stop offset="1" stopColor="#326ef5" stopOpacity="0" />
            </linearGradient>
          </defs>
          {Array.from({ length: 52 }, (_, n) => {
            const k = n / 51;
            const d =
              "M-10 " +
              (197 - 58 * k) +
              " C 87 " +
              (190 - 145 * k) +
              " 129 " +
              (35 + 235 * k) +
              " 241 " +
              (105 + 99 * k) +
              " S 381 " +
              (325 - 187 * k) +
              " 474 " +
              (183 - 65 * k) +
              " S 604 " +
              (45 + 205 * k) +
              " 650 " +
              (198 - 60 * k);
            return (
              <path
                key={n}
                d={d}
                stroke="url(#threads)"
                opacity={n % 9 === 0 ? 0.84 : 0.36}
                strokeWidth={n % 9 === 0 ? 1.3 : 0.66}
                className={n % 9 === 0 && !paused ? "current" : ""}
              />
            );
          })}
          {[122, 147, 174].map((r, i) => (
            <circle
              key={i}
              cx={320}
              cy={177}
              r={r}
              stroke="#408eff"
              strokeOpacity=".32"
              strokeWidth="1"
              strokeDasharray={i === 1 ? "2 6" : undefined}
            />
          ))}
        </svg>
        <div className="flowCore">
          <img alt="ZEYNEX AI" src="/symbol.svg" />
        </div>
        {steps.map(([title], i) => {
          const a = ((i * 72 - 90) * Math.PI) / 180;
          return (
            <button
              key={title}
              type="button"
              aria-label={"Show " + title + " example"}
              title={title}
              aria-pressed={active === i}
              onClick={() => pick(i)}
              style={{
                left: 50 + 23 * Math.cos(a) + "%",
                top: 49.17 + 40 * Math.sin(a) + "%",
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {icons[i]}
              </svg>
            </button>
          );
        })}
      </div>
      <div className="projectExample" aria-live="polite">
        <div key={active}>
          <small>Hotel booking · {steps[active][0]}</small>
          <h3>{example[active][0]}</h3>
          <p>{example[active][1]}</p>
        </div>
      </div>
    </div>
  );
}
