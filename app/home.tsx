"use client";
import {EmbeddedHeading, SectionHeading} from "./section-heading";
import {Questions, Inspector, Compare} from "./insights";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Technology, Privacy, Projects } from "./explore";
import { WorldLinks } from "./world-links";
import { slugs } from "./advisor";
import { ProcessGraphic } from "./process-graphic";
import { useMotion } from "./navigation";
import type { Section } from "./routes";
import SiteHeader from "./site-header";
import SiteFooter from "./site-footer";
import { Journey } from "./journey";
import { Atlas } from "./atlas";
import { Glass } from "./glass";
import { SymbolIcon, Surface } from "./world";
import { services, steps, founders, industries } from "./data";

const email = "zeynexai@gmail.com";
type Panel = "arrival" | "booking" | "film" | "privacy" | "access" | "about" | null;

function Contact({
  sector,
  clear,
  pick,
}: {
  sector: string;
  clear: () => void;
  pick: (s: string) => void;
}) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const area = form.current!.elements.namedItem("area") as unknown as HTMLSelectElement;
    const challenge = form.current!.elements.namedItem(
      "challenge",
    ) as HTMLTextAreaElement;
    function pickService(e:Event){
      const slug=(e as CustomEvent).detail;
      if(slugs.includes(slug))area.value=services[slugs.indexOf(slug)].title;
    }
    window.addEventListener("journey-service",pickService);
    const slug = new URLSearchParams(location.search).get("service");
    if (slug && slugs.includes(slug))
      area.value = services[slugs.indexOf(slug)].title;
    function apply(data: { sector: string; topic: string; text: string }) {
      if (data.sector && industries.some((s) => s[0] === data.sector))
        pick(data.sector);
      if (!area.value) area.value = data.topic;
      if (!challenge.value.trim()) {
        challenge.value = data.text;
        challenge.setCustomValidity("");
      }
      setDraft("");
      setStatus("");
      form.current?.querySelector("input")?.focus();
    }
    function receive(e: Event) {
      apply((e as CustomEvent).detail);
    }
    try {
      const saved = sessionStorage.getItem("nexus-brief");
      if (saved) {
        sessionStorage.removeItem("nexus-brief");
        apply(JSON.parse(saved));
      }
    } catch {}
    window.addEventListener("nexus-brief", receive);
    return () => {window.removeEventListener("nexus-brief", receive);window.removeEventListener("journey-service",pickService)};
  }, [pick]);
  const [status, setStatus] = useState("");
  const [draft, setDraft] = useState("");
  const [sending,setSending]=useState(false);
  const requestId=useRef<string|null>(null);
  useEffect(() => {
    setDraft("");
    setStatus("");
  }, [sector]);
  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    if(sending)return;
    setSending(true);setDraft("");setStatus("Sending your enquiry…");
    const target=event.currentTarget;
    const id=requestId.current??crypto.randomUUID();requestId.current=id;
    const data={id,name:String(f.get("name")||""),email:String(f.get("email")||""),company:String(f.get("company")||""),phone:String(f.get("phone")||""),area:String(f.get("area")||""),industry:sector,challenge:String(f.get("challenge")||""),budget:String(f.get("budget")||""),preference:String(f.get("preference")||""),consent:f.get("consent")==="on",website:String(f.get("website")||"")};
    try{
      const response=await fetch("/api/enquiries/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
      const result=await response.json() as {error?:string;reference?:string};
      if(!response.ok)throw Error(result.error||"Unable to submit enquiry.");
      target.reset();requestId.current=null;
      const phone=target.elements.namedItem("phone") as HTMLInputElement;phone.required=false;
      setStatus("Thank you! Your enquiry has been received. Reference: "+result.reference+". Our team will be in touch.");
    }catch(error){
      setStatus(error instanceof Error?error.message:"Unable to submit enquiry. Please try again.");
      setDraft("Hello ZEYNEX AI,\n\n"+data.challenge+"\n\n"+data.name+"\n"+data.email);
    }finally{setSending(false)}

  }
  return (
    <section className="contact dark" id="contact">
      <div className="wrap block contactCols">
        <div data-reveal>
          <div className="tag">Contact</div>
          <SectionHeading>
            What could
            <br />
            work <em>better?</em>
          </SectionHeading>
          <p>
            Tell us which task takes up too much time. We’ll start by looking at
            how your team handles it today.
          </p>
          <a className="email" href={"mailto:" + email}>
            {email}
          </a>
          <div className="info">
            <a href="tel:+6587094246">+65 8709 4246</a>
            <span>Sri Lanka</span>
          </div>
        </div>
        <form
          ref={form}
          onSubmit={prepare}
          onChange={() => {
            requestId.current=null;
            setStatus("");
            setDraft("");
          }}
          data-reveal
        >
          <label>
            Your name
            <input
              name="name"
              autoComplete="name"
              required
              pattern=".*\S.*"
              maxLength={90}
              placeholder="Full name"
            />
          </label>
          <label>
            Work email
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={150}
              placeholder="you@company.com"
            />
          </label>
          <label>
            Company (optional)
            <input name="company" autoComplete="organization" maxLength={100} />
          </label>
          <label>
            Phone (optional)
            <input type="tel" name="phone" autoComplete="tel" maxLength={32} />
          </label>
          {sector && (
            <div className="sectorHint">
              {sector}
              <button
                type="button"
                aria-label="Remove industry"
                onClick={clear}
              >
                <SymbolIcon name="Close" />
              </button>
            </div>
          )}
          <label>
            What are you exploring?
            <span className="selectBox">
              <select name="area" defaultValue="" required>
                <option value="" disabled>
                  Select a service
                </option>
                {services.map((s) => (
                  <option key={s.title}>{s.title}</option>
                ))}
                <option>Not sure yet</option>
              </select>
            </span>
          </label>
          <label>
            What would you like to improve?
            <textarea
              name="challenge"
              required
              rows={3}
              maxLength={900}
              placeholder="We spend hours each week on…"
              onChange={(e) =>
                e.target.setCustomValidity(
                  e.target.value.trim()
                    ? ""
                    : "Tell us a little about the task.",
                )
              }
            />
          </label>
          <label>
            Budget (optional)
            <input
              name="budget"
              placeholder="Range and currency"
              maxLength={50}
            />
          </label>
          <label>
            Preferred reply
            <span className="selectBox">
              <select
                name="preference"
                onChange={(e) => {
                  const phone = e.currentTarget.form?.elements.namedItem(
                    "phone",
                  ) as HTMLInputElement;
                  phone.required = e.target.value === "Phone";
                }}
              >
                <option>Email</option>
                <option>Phone</option>
              </select>
            </span>
          </label>
          <label className="nxConsent">
            <input type="checkbox" name="consent" required />
            <span>
              I agree to ZEYNEX AI using these details to reply to my enquiry.{" "}
              <a href="/privacy/" target="_blank" rel="noopener">
                Privacy notice
              </a>
            </span>
          </label>
          <div className="visuallyHidden" aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
          <button className="button" type="submit" disabled={sending}>
            {sending?"Sending…":"Send enquiry"}
          </button>
          <div role="status" className="note">
            {status ||
              "Your enquiry is sent securely to ZEYNEX AI. We will use these details to contact you."}
          </div>
          {draft && (
            <div className="draft">
              <textarea
                readOnly
                aria-label="Enquiry draft"
                rows={5}
                value={draft}
                onFocus={(e) => e.target.select()}
              />
              <button
                className="under"
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(draft);
                    setStatus(
                      "Copied. Paste this draft into an email to " +
                        email +
                        ".",
                    );
                  } catch {
                    setStatus(
                      "Select the draft below and copy it to your email app.",
                    );
                  }
                }}
              >
                Copy draft
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}

export default function Home({
  section,
  portraits,
  embedded=false,
}: {
  section: Section;
  portraits: (string | null)[];
  embedded?: boolean;
}) {
  const { paused, toggle } = useMotion();
  const chapter=useRef<HTMLDivElement>(null);
  const [visible,setVisible]=useState(!embedded || section==="home");
  useEffect(()=>{
    if(!embedded || !chapter.current)return;
    const obs=new IntersectionObserver(([e])=>{
      const onScreen=e.isIntersecting && (section!=="home" || e.intersectionRatio>.15);
      setVisible(onScreen);
      if(!onScreen)chapter.current?.querySelectorAll("video").forEach(v=>v.pause());
    },{threshold:section==="home"?[0,.15]:0});
    obs.observe(chapter.current);
    return ()=>obs.disconnect();
  },[embedded,section]);
  const Content=embedded?"div":"main";
  const [service, expand] = useState<number | null>(null);
  const [sector, setSector] = useState("");
  useEffect(() => {
    if (section === "contact") {
      const key = new URLSearchParams(location.search).get("industry");
      if (key && industries.some(([value]) => value === key)) setSector(key);
    }
    if(section!=="contact")return;
    function select(e:Event){setSector((e as CustomEvent).detail)}
    window.addEventListener("journey-industry",select);
    return ()=>window.removeEventListener("journey-industry",select);
  }, [section]);
  const [step, selectStep] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [portraitFail, setPortraitFail] = useState<number[]>([]);
  useEffect(() => {
    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("seen");
            reveal.unobserve(entry.target);
          }
        }),
      { rootMargin: "0px 0px -3% 0px" },
    );
    const nodes = chapter.current?.querySelectorAll("[data-reveal]") ?? [];
    nodes.forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight)
        el.classList.add("pending");
      reveal.observe(el);
    });
    return () => {
      reveal.disconnect();
    };
  }, []);
  useEffect(() => {
    if (panel) {
      dialog.current?.showModal();
      document.body.style.overflow = "hidden";
    } else {
      dialog.current?.close();
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [panel]);
  const still = paused || !!panel || !visible;
  return (
    <EmbeddedHeading.Provider value={embedded && section!=="services"}>
    <div ref={chapter} id={embedded?"world-"+section:undefined} className={"page page-" + section + (embedded?" journeyChapter":"")} data-offscreen={embedded&&!visible}>
      {!embedded && <SiteHeader current={section} />}
      <Content className={embedded?"chapterContent":undefined} id={embedded?undefined:"content"} tabIndex={embedded?undefined:-1}>
        {section === "home" && (
          <>
            <Journey
              paused={still}
              toggle={toggle}
              show={() => setPanel("film")}
              suspendMusic={!!panel}
            />
          </>
        )}
        {section === "technology" && <Technology />}
        {section === "projects" && <Projects />}
        {section === "privacy" && <Privacy />}
        {section === "services" && (
          <>
            <section id="services" className="light services">
              <div className="wrap block">
                <div className="heading" data-reveal>
                  <div>
                    <div className="tag">Services</div>
                    <SectionHeading>
                      From enquiry
                      <br />
                      to <em>follow-up.</em>
                    </SectionHeading>
                  </div>
                  <p>
                    A booking change can mean searching an inbox, checking a
                    calendar and updating a reservation. We connect those steps
                    so your team can reply sooner.
                  </p>
                </div>
                <div className="serviceGrid" data-reveal>
                  {services.map((s, i) => (
                    <article
                      className={"card " + (service === i ? "expanded" : "")}
                      key={s.title}
                    >
                      <Glass open={service === i} paused={still} />
                      <Surface shape={i} paused={still} />
                      <h3>
                        <button
                          onClick={() => expand(service === i ? null : i)}
                          aria-expanded={service === i}
                          aria-controls={"service-" + i}
                        >
                          {s.title}
                          <span className="plus">
                            <SymbolIcon name="Plus" />
                          </span>
                        </button>
                      </h3>
                      <p>{s.description}</p>
                      <div
                        className="fold"
                        id={"service-" + i}
                        aria-hidden={service !== i}
                      >
                        <div>
                          <ul>
                            {s.items.map((it) => (
                              <li key={it}>{it}</li>
                            ))}
                          </ul>
                          <p>{s.example}</p>
                        </div>
                      </div>
                      <a
                        className="nxDetail"
                        href={"/services/" + slugs[i] + "/"}
                      >
                        Explore solution ↗
                      </a>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
        {section === "industries" && (
          <>
            <Atlas paused={still} show={() => setPanel("booking")} />
          </>
        )}
        {section === "approach" && (
          <>
            <section className="dark approach" id="approach">
              <div className="wrap block">
                <div className="process" data-reveal>
                  <div className="tag">Our approach</div>
                  <SectionHeading>
                    How we <em>build.</em>
                  </SectionHeading>
                  <div className="steps">
                    {steps.map(([title, copy, deliverable], i) => (
                      <article
                        key={title}
                        className={step === i ? "expanded" : ""}
                      >
                        <h3>
                          <button
                            aria-expanded={step === i}
                            aria-controls={"step-" + i}
                            onClick={() => selectStep(step === i ? -1 : i)}
                          >
                            {title}
                            <span className="plus">
                              <SymbolIcon name="Plus" />
                            </span>
                          </button>
                        </h3>
                        <div
                          id={"step-" + i}
                          className="fold"
                          aria-hidden={step !== i}
                        >
                          <div>
                            <p>{copy}</p>
                            <strong>{deliverable}</strong>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
                <ProcessGraphic step={step} pick={selectStep} paused={still} />
              </div>
            </section>
          </>
        )}
        {section === "about" && (
          <>
            <section className="light about" id="about">
              <div className="wrap block">
                <figure data-reveal>
                  <img
                    src="/studio.jpg"
                    alt="ZEYNEX AI logo above a reception desk"
                    width="1375"
                    height="908"
                    loading="lazy"
                  />
                  <figcaption>ZEYNEX AI reception concept</figcaption>
                </figure>
                <div data-reveal>
                  <div className="tag">About ZEYNEX AI</div>
                  <SectionHeading>
                    Built in
                    <br />
                    <em>Sri Lanka.</em>
                  </SectionHeading>
                  <p>
                    ZEYNEX AI is a Sri Lankan technology company. We build AI
                    assistants, automate everyday tasks and develop software for
                    businesses in Sri Lanka and abroad.
                  </p>
                  <p>
                    Before we build, we ask who makes each decision, which tools
                    they use and where a request can get stuck. That tells us
                    where a simple rule will work and where AI could help.
                  </p>
                  <button className="under" onClick={() => setPanel("about")}>
                    Our vision and principles
                  </button>
                </div>
              </div>
            </section>
          </>
        )}
        {section === "team" && (
          <>
            <section className="light team" id="team">
              <div className="wrap block">
                <div className="heading" data-reveal>
                  <div>
                    <div className="tag">Team</div>
                    <SectionHeading>
                      Meet the <em>founders.</em>
                    </SectionHeading>
                  </div>
                </div>
                <div className="teamGrid" data-reveal>
                  {founders.map(([name, title, initials, bio], i) => (
                    <article key={name}>
                      <div className="founderPortrait">
                        {portraits[i] && !portraitFail.includes(i) ? (
                          <img
                            width="96"
                            height="96"
                            src={portraits[i]!}
                            alt={name}
                            onError={() =>
                              setPortraitFail((prev) => [...prev, i])
                            }
                          />
                        ) : (
                          <span>{initials}</span>
                        )}
                      </div>
                      <div className="founderIdentity">
                        <h3>{name}</h3>
                        <div className="title">{title}</div>
                      </div>
                      <p>{bio}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
        {section === "contact" && (
          <>
            <div className="break dark" aria-hidden="true">
              <Surface shape={3} paused={still} />
            </div>
            <Contact
              pick={setSector}
              sector={sector}
              clear={() => setSector("")}
            />
          </>
        )}{" "}
        {section === "services" && <Questions />}
        {section === "technology" && <Inspector />}
        {section === "approach" && <Compare />}
        {(!embedded || section!=="home") && <WorldLinks current={section} />}
      </Content>
      {section !== "home" && (!embedded || section==="contact") && (
        <SiteFooter email={email} onAccessibility={()=>setPanel("access")} onReplay={embedded?()=>setPanel("arrival"):undefined}/>
      )}
      <dialog
        ref={dialog}
        aria-label={
          panel === "arrival" || panel === "film" || panel === "booking"
            ? "ZEYNEX AI showreel"
            : panel || "Company information"
        }
        className={panel === "arrival" || panel === "film" || panel === "booking" ? "film" : ""}
        onCancel={() => setPanel(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setPanel(null);
        }}
      >
        <div className="modal">
          <button
            className="close"
            aria-label="Close"
            onClick={() => setPanel(null)}
          >
            <SymbolIcon name="Close" />
          </button>
          {panel==="arrival" && <video controls playsInline autoPlay src="/transitions/arrival.mp4" aria-label="ZEYNEX AI cinematic arrival"/>}
          {(panel === "film" || panel === "booking") && (
            <>
              <video
                controls
                playsInline
                autoPlay
                src={
                  panel === "film" ? "/media/growth.mp4" : "/media/zeynex.mp4"
                }
                aria-label={
                  panel === "film"
                    ? "How a shop handles a collection request"
                    : "How a reservations team handles a booking change"
                }
              >
                <track kind="captions" srcLang="en" label="English"
                  src={panel === "film" ? "/media/growth.vtt" : "/media/zeynex.vtt"} />
              </video>
              <details>
                <summary>Read the showreel transcript</summary>
                <p>
                  {panel === "film" ? (
                    "Every great business starts with one customer. One message. One request. One opportunity to deliver. Introducing ZEYNEX AI. Intelligent assistants understand customer needs. Smart automation connects the right teams. Custom software brings everything together. Five industries. One intelligent solution. ZEYNEX AI. Where Intelligence Meets Innovation."
                  ) : (
                    <>
                      Can I arrive a day early? An AI assistant checks the hotel policy and prepares a reply. The request goes straight to reservations. Staff check availability and approve the change. The guest receives a clear answer, before their journey even begins. ZEYNEX AI. Where Intelligence Meets Innovation.</>
                  )}
                </p>
              </details>
            </>
          )}
          {panel === "about" && (
            <>
              <h2>Our vision</h2>
              <p>
                We want businesses around the world to have practical AI tools
                that their teams can use every day.
              </p>
              <h3>Our mission</h3>
              <p>
                We build reliable systems that simplify operations and help
                teams measure what changes.
              </p>
              <h3>Our principles</h3>
              <ul>
                <li>Agree on a business problem and a way to measure it.</li>
                <li>Test ideas on real tasks before rolling them out.</li>
                <li>Respect existing approval rules and tools.</li>
                <li>Plan for more people, locations and requests.</li>
                <li>Use staff feedback to improve the next release.</li>
              </ul>
              <p>
                Over time, we aim to turn needs shared across projects into
                products that grow with our customers.
              </p>
            </>
          )}
          {panel === "privacy" && (
            <>
              <h2>Privacy</h2>
              <p>
                The form prepares an email draft on your device. The site does
                not store your entries or send them to ZEYNEX AI. Your email app
                handles delivery when you choose to send.
              </p>
              <p>
                Include only the details we need to discuss your project. Please
                leave out customer records, passwords and confidential files.
              </p>
              <p>
                For privacy questions, contact{" "}
                <a href={"mailto:" + email}>{email}</a>.
              </p>
            </>
          )}
          {panel === "access" && (
            <>
              <h2>Accessibility</h2>
              <p>
                Use Tab to move between controls, Enter or Space to activate
                buttons, and Escape to close dialogs. The showreel has a text
                transcript. All service information is available without
                animation.
              </p>
              <button className="button" onClick={toggle}>
                {paused ? "Enable motion" : "Pause motion"}
              </button>
            </>
          )}
        </div>
      </dialog>
    </div>
    </EmbeddedHeading.Provider>
  );
}
