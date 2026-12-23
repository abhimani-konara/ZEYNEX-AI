"use client";
import {useEffect,useState} from "react";
import {stageLabels,type Project,type Update} from "../../lib/project-stages";
import styles from "../admin/admin.module.css";
import p from "./portal.module.css";
type Payload={registered:boolean;projects:Project[];updates:Update[];error?:string};
function date(v:string){return new Date(v).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Colombo"})}
export default function Portal({name,email,signOut}:{name:string;email:string;signOut:string}){
 const [data,setData]=useState<Payload|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false),[selected,setSelected]=useState<string|null>(null);
 async function load(){setBusy(true);setError("");try{const r=await fetch("/api/portal/",{cache:"no-store"});const d=await r.json() as Payload;if(!r.ok)throw Error(d.error||"Unable to load your portal.");setData(d);setSelected(prev=>d.projects.some(x=>x.id===prev)?prev:d.projects[0]?.id||null)}catch(e){setError(e instanceof Error?e.message:"Unable to load.")}finally{setBusy(false)}}
 useEffect(()=>{void load()},[]);
 async function register(){setBusy(true);setError("");try{const r=await fetch("/api/portal/",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});if(!r.ok){const d=await r.json() as {error?:string};throw Error(d.error||"Unable to register.")}await load()}catch(e){setError(e instanceof Error?e.message:"Unable to register.");setBusy(false)}}
 const project=data?.projects.find(x=>x.id===selected);
 const updates=data?.updates.filter(u=>u.project_id===selected)||[];
 return <div className={styles.dashboard}>
 <header className={styles.header}><a href="/"><img src="/brand.svg" width="190" height="64" alt="ZEYNEX AI"/></a><div><span>{name}</span><a href={signOut} target="_top">Sign out</a></div></header>
 <main className={styles.content}><div className={styles.title}><div><h1>Client workspace</h1><p>Welcome, {name}. Stay informed about your ZEYNEX AI projects.</p></div><button className={styles.secondary} disabled={busy} onClick={load}>Refresh</button></div>
 {error&&<p role="alert" className={p.error}>{error}</p>}
 {!data?(!error&&<p role="status">Loading workspace…</p>):!data.registered?<section className={p.empty}><h2>Create your client profile</h2><p>Use your verified account ({email}) to register your workspace. Our team will assign your projects after confirming your account.</p><button className={styles.primary} onClick={register} disabled={busy}>{busy?"Creating…":"Create client profile"}</button><p className={p.muted}>We store your name and email to associate your projects with your account. <a href="/privacy/">Privacy notice</a></p></section>:data.projects.length===0?<section className={p.empty}><h2>No projects assigned yet</h2><p>Your profile is ready. Contact our team to discuss your project or request access to an existing project.</p><a className={styles.primary} href="/contact/">Contact ZEYNEX AI</a></section>:<div className={p.layout}>
 <aside className={p.list}><h2>Your projects</h2>{data.projects.map(x=><button key={x.id} className={p.projectButton} aria-pressed={x.id===selected} onClick={()=>setSelected(x.id)}><strong>{x.title}</strong><span>{stageLabels[x.stage]} · {x.progress}%</span></button>)}</aside>
 {project&&<div className={p.detail}><section className={p.card}><div className={p.heading}><div><span className={p.kicker}>{stageLabels[project.stage]}</span><h2>{project.title}</h2></div><strong>{project.progress}%</strong></div><progress className={p.progress} max={100} value={project.progress} aria-label="Project progress"/><p>{project.summary||"No summary yet."}</p><div className={p.meta}><div><small>Target date</small><b>{project.due_date?date(project.due_date):"Not scheduled"}</b></div><div><small>Last updated</small><b>{date(project.updated_at)}</b></div></div></section>
 <section className={p.card}><h2>Project updates</h2>{updates.length?updates.map(u=><article key={u.id} className={p.update}><div><strong>{stageLabels[u.stage]} · {u.progress}%</strong><small>{date(u.created_at)}</small></div><p>{u.message}</p></article>):<p>No updates yet.</p>}</section><a className={styles.secondary} href="mailto:zeynexai@gmail.com">Contact project team</a></div>}
 </div>}
 </main></div>;
}
