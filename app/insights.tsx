"use client";
import {useEffect, useState, type ReactNode} from "react";
import s from "./insights.module.css";

function Panel({id,label,title,description,children,link}:{id:string;label:string;title:string;description:string;children:ReactNode;link?:ReactNode}) {
  return <div role="region" id={id} aria-labelledby={id+"-title"} className={s.panel}>
    <div className={"wrap "+s.layout}>
      <div>
        <div className={s.label}>{label}</div>
        <h2 id={id+"-title"}>{title}</h2>
        <p>{description}</p>
        {link}
      </div>
      <div className={s.content}>{children}</div>
    </div>
  </div>
}

const questions=[
  ["Which service should I start with?", "If staff spend time finding answers, start with an AI assistant. If requests get lost between teams, try automation. If people need a shared place to manage work, consider custom software."],
  ["Can we keep the tools we already use?", "Start by listing the tools involved in one task. We can check whether their APIs and access permissions allow them to share the information your team needs."],
  ["Who approves an AI draft?", "Your team sets the approval rules. In the booking example, a member of the reservations team checks availability and approves the reply before it goes to the guest."],
  ["What should I include in an enquiry?", "Describe one recurring task, who handles it, and what slows it down. A fictional example is enough. Leave out customer details, passwords and confidential files."]
];
export function Questions(){
  const [open,set]=useState(-1);
  return <Panel id="faq" label="Services / FAQ" title="Before you start" description="A few answers to help you decide where AI, automation or custom software could help your team." link={<a href="/contact/">Discuss a task ↗</a>}>
    {questions.map(([q,a],i)=><div key={q} className={s.faq}>
      <h3><button aria-expanded={i===open} aria-controls={"answer-"+i} onClick={()=>set(i===open?-1:i)}>{q}<span aria-hidden="true">+</span></button></h3>
      <div id={"answer-"+i} aria-hidden={i!==open} className={s.answer}><div><p>{a}</p></div></div>
    </div>)}
  </Panel>
}

const layers=[
  ["Approved sources","Which records can the assistant read?","For an arrival change, it needs the booking and the hotel’s current policy. Limit access to the relevant property and flag missing records."],
  ["AI models and rules","What can the assistant decide?","It can identify a date change and draft a reply. If the date is unclear, ask the guest to clarify it before checking availability."],
  ["Software and APIs","How do the tools stay in sync?","Use the reservation reference to look up the right room. Check availability again before saving a change so an old result cannot overwrite a newer booking."],
  ["Automation and review","When does a person step in?","Route the draft to the reservations team. Keep the reply on hold until a staff member checks the dates and approves it."],
  ["Business outcomes","Did the workflow help?","Compare time to first reply and the number of corrections before and after a pilot. Review delays with staff before expanding the workflow."]
];
export function Inspector(){
  const [index,pick]=useState(0);
  return <Panel id="architecture" label="Technology / Architecture" title="Behind a booking change" description="Select a layer to see how a hotel could connect its records, staff and guest replies." link={<a href="/services/automation/#booking-demo">Try the booking demo ↗</a>}>
    <div className={s.stack} role="group" aria-label="Architecture layers">
      {layers.map(([name],i)=><button key={name} aria-pressed={index===i} onClick={()=>pick(i)}><small>0{i+1}</small>{name}<span aria-hidden="true">{index===i?"●":"○"}</span></button>)}
    </div>
    <div aria-live="polite" className={s.note}><h3>{layers[index][1]}</h3><p>{layers[index][2]}</p></div>
  </Panel>
}

const stages=["Capture","Assign","Review","Follow up"];
const details=[
  ["Request received","A guest wants to arrive on 11 June instead of 12 June. The booking reference links the message to the reservation."],
  ["Reservations team assigned","The team gets the proposed date, room type and hotel policy in one request. The original arrival date stays in place."],
  ["Your approval is required","In this example, the room is available for the extra night and the guest has accepted the rate. Check the proposed reply below."],
  ["Change approved","The sample booking now starts on 11 June. The team can follow up using the approved reply. No real booking or message was created."]
];
export function Booking(){
  const [step,go]=useState(0);
  useEffect(()=>{if(location.hash!=="#booking-demo") return; const id=requestAnimationFrame(()=>document.getElementById("booking-demo")?.scrollIntoView({behavior:"instant"}));return ()=>cancelAnimationFrame(id)},[]);
  return <Panel id="booking-demo" label="Interactive demo / Hotel" title="Handle a booking change" description="Take the role of a reservations agent. This simulation uses a fictional booking and sends no messages.">
    <ol className={s.steps}>{stages.map((label,i)=><li key={label} aria-current={step===i?"step":undefined} data-reached={i<=step}>0{i+1}<br/>{label}</li>)}</ol>
    <div className={s.note} aria-live="polite" aria-atomic="true">
      <div className={s.label}>Demo · BK-041 &nbsp; / &nbsp; Step {step+1} of 4</div>
      <h3>{details[step][0]}</h3><p>{details[step][1]}</p>
      {step>=2&&<blockquote>“We’ve moved your arrival to 11 June. Your departure date stays the same.”</blockquote>}
    </div>
    <div className={s.controls}><button onClick={()=>go(step===3?0:step+1)}>{["Assign request →","Review change →","Approve reply →","Try again ↻"][step]}</button>
    {step>0&&step<3&&<button onClick={()=>go(0)}>Reset</button>}</div>
  </Panel>
}
const examples=[
  ["Request","A guest emails the front desk.","The message links to the booking."],
  ["Assignment","Staff forward the email and wait.","The right team receives a task."],
  ["Review","An agent switches between tools.","An agent checks the room and draft together."],
  ["Follow-up","Someone has to remember to check back.","An open request triggers a reminder."]
];
export function Compare(){
  const [cut,move]=useState(0);
  return <Panel id="compare" label="Illustrative comparison" title="Same request, two workflows" description="Drag the slider or use the arrow keys to compare the two workflows at each of four steps." link={<a href="/services/automation/#booking-demo">Walk through the steps ↗</a>}>
    <div className={s.ends}>{examples.map(([name],i)=><button key={name} aria-pressed={cut===i} onClick={()=>move(i)}>{name}</button>)}</div>
    <input className={s.range} type="range" min="0" max="3" step="1" aria-label="Workflow step" aria-valuetext={examples[cut][0]} value={cut} onChange={e=>move(Number(e.target.value))}/>
    <div className={s.compare} aria-live="polite">
      {[1,2].map(k=><div key={k} className={s.sheet}>
        <small>{k===1?"Manual workflow":"Connected workflow"}</small>
        <p>{examples[cut][k]}</p>
      </div>)}
    </div>
  </Panel>
}
