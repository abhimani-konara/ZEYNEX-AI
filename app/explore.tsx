"use client";
import {SectionHeading} from "./section-heading";
import {Booking} from "./insights";
import { useState } from "react";
import { WorldLinks } from "./world-links";
import SiteHeader from "./site-header";
import { useMotion } from "./navigation";
import { Surface } from "./world";
import { services } from "./data";
import { slugs } from "./advisor";
const phases = [
  [
    "Enquiry",
    "A guest emails a request to arrive a day earlier. The booking reference connects the message to a reservation.",
  ],
  [
    "AI assistant",
    "The assistant identifies the requested change and finds the relevant section of the hotel’s policy.",
  ],
  [
    "Automation",
    "A workflow routes the request to the right property and schedules a follow-up if it stays open.",
  ],
  [
    "Staff review",
    "The reservations team sees the proposed reply beside live availability and approves or revises it.",
  ],
  [
    "Outcome",
    "The guest gets a confirmed answer. The team can track time to first reply and review any corrections.",
  ],
];
export function Technology() {
  const [choice, pick] = useState(0);
  return (
    <section className="nxFeature dark">
      <div className="wrap block">
        <div>
          <div className="tag">Technology · Example workflow</div>
          <SectionHeading>
            One request.
            <br />
            <em>Five steps.</em>
          </SectionHeading>
          <div className="nxSteps">
            {phases.map(([name], i) => (
              <button
                key={name}
                aria-pressed={i === choice}
                onClick={() => pick(i)}
              >
                0{i + 1} &nbsp; {name}
              </button>
            ))}
          </div>
          <p aria-live="polite">{phases[choice][1]}</p>
          <a className="under" href="/services/">
            Explore services ↗
          </a>
        </div>
        <button
          className="nxCore"
          aria-label="Show next workflow step"
          onClick={() => pick((choice + 1) % 5)}
        >
          <img alt="" src="/symbol.svg" />
          {Array.from({ length: 19 }, (_, n) => (
            <i
              key={n}
              style={{
                transform:
                  "rotateY(" +
                  (n * 9.5 + choice * 34) +
                  "deg) rotateX(" +
                  (choice * 9 - 20) +
                  "deg)",
              }}
            />
          ))}
          <span>{phases[choice][0]}</span>
        </button>
      </div>
    </section>
  );
}
export function Projects() {
  const [i, select] = useState(0);
  const films = [
    [
      "Retail",
      "An order enquiry",
      "An order moves from a customer message to a stock check and a staff reply.",
      "growth",
    ],
    [
      "Hospitality",
      "A change of plans",
      "A reservations team checks policy and availability before approving a guest’s request.",
      "zeynex",
    ],
    [
      "Nexus",
      "Inside the gateway",
      "An architectural study of a conceptual technology pavilion in changing light.",
      "pavilion",
    ],
  ];
  const [name, title, body, src] = films[i];
  return (
    <section className="nxFeature dark">
      <div className="wrap block">
        <div>
          <div className="tag">Projects · Concept films</div>
          <SectionHeading>
            Ideas in <em>motion.</em>
          </SectionHeading>
          <div className="nxSteps">
            {films.map(([n], j) => (
              <button key={n} aria-pressed={i === j} onClick={() => select(j)}>
                {n}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <h2>{title}</h2>
            <p>{body}</p>
          </div>
          <a className="under" href="/contact/">
            Discuss a project ↗
          </a>
        </div>
        <figure>
          <video
            key={src}
            controls
            playsInline
            preload="metadata"
            aria-label={name + " concept film"}
            src={(i === 2 ? "/transitions/" : "/media/") + src + ".mp4"}
          >
            <track kind="captions" srcLang="en" label="English"
              src={(i === 2 ? "/transitions/" : "/media/") + src + ".vtt"} />
          </video>
          <figcaption>Illustrative concept · {name}</figcaption>
        </figure>
      </div>
    </section>
  );
}
export function Privacy() {
  return (
    <section className="nxFeature dark">
      <div className="wrap block">
        <div>
          <div className="tag">ZEYNEX AI</div>
          <SectionHeading>
            Your <em>privacy.</em>
          </SectionHeading>
        </div>
        <div>
          <h2>Enquiries</h2>
          <p>
            Your submitted details are stored in our enquiry database and accessible only to authorized staff for responding to and managing your enquiry. Spam prevention uses limited request information. Avoid confidential information. Contact us to request access, correction or removal of your submitted details.
          </p>
          <h2>Client workspace</h2>
          <p>When you create a client profile, we store your verified account identifier, name and email to assign and manage your projects. Project details and updates are visible to the assigned client account and authorized staff. Contact us to request corrections or removal of your profile.</p>
          <h2>Nexus</h2>
          <p>
            The guide matches questions in this tab. Reset clears its
            conversation. Preparing an enquiry transfers only a suggested
            service, industry and editable template to the form. The chat
            transcript stays out of the draft.
          </p>
          <h2>Browser storage</h2>
          <p>
            Motion
            settings and a pending consultation template use tab storage. Clear
            site data to remove these preferences. Hosting and sign-in are
            managed by the site provider.
          </p>
          <a href="mailto:zeynexai@gmail.com" className="under">
            zeynexai@gmail.com
          </a>
        </div>
      </div>
    </section>
  );
}
export function Detail({ id }: { id: number }) {
  const s = services[id],
    { paused } = useMotion();
  return (
    <div className="page page-detail">
      <SiteHeader current="services" />
      <main id="content" tabIndex={-1}>
        <section className="nxFeature dark">
          <div className="wrap block">
            <div>
              <a className="tag" href="/services/">
                ← Services / 0{id + 1}
              </a>
              <SectionHeading>{s.title}</SectionHeading>
              <p>{s.description}</p>
              <ul>
                {s.items.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <a className="button" href={"/contact/?service=" + slugs[id]}>
                Discuss this solution
              </a>
            </div>
            <div className="nxStudy">
              <Surface shape={id} paused={paused} />
              <h2>
                {
                  [
                    "Questions across inboxes",
                    "Missed handovers",
                    "Scattered records",
                  ][id]
                }
              </h2>
              <p>{s.example}</p>
              <p>
                {
                  [
                    "A knowledge search connects approved documents to the draft so reviewers can check its basis.",
                    "Routing rules and scheduled alerts can reduce the need to chase updates manually.",
                    "API connections and access controls can keep the relevant records together for each role.",
                  ][id]
                }
              </p>
            </div>
          </div>
        </section>
        {id === 1 && <Booking />}
        <WorldLinks current="services" />
      </main>
    </div>
  );
}
