"use client";
import {useEffect,useState} from "react";
import styles from "./admin.module.css";
type Status="new"|"contacted"|"in_progress"|"completed"|"closed";
type Lead={id:string;created_at:string;updated_at:string;name:string;email:string;company:string;phone:string;area:string;industry:string;challenge:string;budget:string;preference:string;status:Status;notes:string};
const statusNames:Record<Status,string>={new:"New",contacted:"Contacted",in_progress:"In progress",completed:"Completed",closed:"Closed"};
const statuses=Object.keys(statusNames) as Status[];
const date=(s:string)=>new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Colombo"}).format(new Date(s));
const ref=(id:string)=>"ZX-"+id.slice(0,8).toUpperCase();
export default function Dashboard({displayName,signOut}:{displayName:string;signOut:string}){
 const [leads,setLeads]=useState<Lead[]>([]),[summary,setSummary]=useState<Partial<Record<Status,number>>>({}),[total,setTotal]=useState(0);
 const [filter,setFilter]=useState<Status|"all">("all"),[search,setSearch]=useState(""),[q,setQ]=useState(""),[page,setPage]=useState(0),[revision,refresh]=useState(0);
 const [selected,setSelected]=useState<Lead|null>(null),[status,setStatus]=useState<Status>("new"),[notes,setNotes]=useState(""),[busy,setBusy]=useState(true),[saving,setSaving]=useState(false),[notice,setNotice]=useState(""),[failure,setFailure]=useState("");
 useEffect(()=>{const timer=setTimeout(()=>{setQ(search.trim());setPage(0)},250);return()=>clearTimeout(timer)},[search]);
 useEffect(()=>{
  const controller=new AbortController();setBusy(true);setFailure("");
  fetch("/api/admin/leads/?"+new URLSearchParams({q,status:filter,page:String(page)}),{cache:"no-store",signal:controller.signal}).then(async r=>{const data=await r.json() as {error?:string;leads:Lead[];total:number;summary:{status:Status;count:number}[]};if(!r.ok)throw Error(data.error||"Unable to load leads");return data}).then(data=>{
   setLeads(data.leads);setTotal(data.total);setSummary(Object.fromEntries(data.summary.map((x:{status:Status;count:number})=>[x.status,x.count])));setBusy(false);
  }).catch(e=>{if(e.name!=="AbortError"){setFailure(e.message);setBusy(false)}});
  return()=>controller.abort();
 },[q,filter,page,revision]);
 function select(lead:Lead){setSelected(lead);setStatus(lead.status);setNotes(lead.notes);setNotice("")}
 async function save(){
  if(!selected||saving)return;
  setSaving(true);setNotice("");
  try{
   const r=await fetch("/api/admin/leads/",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:selected.id,status,notes})});
   const data=await r.json() as {error?:string};if(!r.ok)throw Error(data.error||"Could not save changes");
   setSelected({...selected,status,notes});setNotice("Changes saved.");refresh(v=>v+1);
  }catch(e){setNotice(e instanceof Error?e.message:"Unable to save changes.")}
  finally{setSaving(false)}
 }
 const counts=Object.values(summary).reduce((sum,x)=>sum+(x||0),0);
 const phone=selected?.phone.replace(/[\s().-]/g,"")||"";
 return <div className={styles.dashboard}>
  <header className={styles.header}><a href="/"><img src="/brand.svg" width="190" height="64" alt="ZEYNEX AI"/></a><div><span>{displayName}</span><a href={signOut} target="_top">Sign out</a></div></header>
  <main className={styles.content}><nav style={{display:"flex",gap:20,marginBottom:24}}><a aria-current="page" href="/admin/">Enquiries</a><a href="/admin/projects/">Projects &amp; clients</a></nav>
   <div className={styles.title}><div><h1>Enquiries</h1><p>Manage incoming business leads and customer follow-ups.</p></div><button className={styles.secondary} onClick={()=>refresh(v=>v+1)}>Refresh</button></div>
   <div className={styles.metrics}>{[["all","Total leads",counts],...statuses.map(s=>[s,statusNames[s],summary[s]||0])].map(([s,label,value])=><button key={s} type="button" aria-pressed={filter===s} className={styles.metric} onClick={()=>{setFilter(s as Status|"all");setPage(0)}}><span>{label}</span><strong>{value}</strong></button>)}</div>
   <section className={styles.panel}>
    <div className={styles.filters}><label><span>Search leads</span><input placeholder="Name, email, company or service" value={search} onChange={e=>setSearch(e.target.value)} maxLength={100}/></label><label><span>Status</span><select value={filter} onChange={e=>{setFilter(e.target.value as Status|"all");setPage(0)}}><option value="all">All statuses</option>{statuses.map(s=><option key={s} value={s}>{statusNames[s]}</option>)}</select></label></div>
    {failure?<p role="alert" className={styles.error}>{failure}</p>:busy?<p role="status" className={styles.empty}>Loading enquiries…</p>:leads.length===0?<div className={styles.empty}><h2>{q||filter!=="all"?"No matching enquiries":"No enquiries yet"}</h2><p>{q||filter!=="all"?"Change the search or filter.":"New submissions from the website contact form will appear here."}</p></div>:<div className={styles.tableWrap}><table><thead><tr><th>Reference</th><th>Client</th><th>Service</th><th>Received (SL)</th><th>Status</th><th></th></tr></thead><tbody>{leads.map(l=><tr key={l.id}><td>{ref(l.id)}</td><td><strong>{l.name}</strong><small>{l.company||l.email}</small></td><td>{l.area}</td><td>{date(l.created_at)}</td><td><span className={styles.badge} data-status={l.status}>{statusNames[l.status]}</span></td><td><button className={styles.secondary} onClick={()=>select(l)}>View</button></td></tr>)}</tbody></table></div>}
    <div className={styles.pagination}><span>{total} result{total===1?"":"s"}</span><div><button className={styles.secondary} disabled={page===0||busy} onClick={()=>setPage(p=>p-1)}>Previous</button><button className={styles.secondary} disabled={busy||(page+1)*50>=total} onClick={()=>setPage(p=>p+1)}>Next</button></div></div>
   </section>
  </main>
  {selected&&<div className={styles.overlay} onClick={e=>{if(e.target===e.currentTarget&&!saving)setSelected(null)}}><section className={styles.drawer} role="dialog" aria-modal="true" aria-label="Enquiry details">
    <div className={styles.drawerHead}><div><small>{ref(selected.id)}</small><h2>{selected.name}</h2></div><button onClick={()=>setSelected(null)} className={styles.secondary} disabled={saving}>Close</button></div>
    <dl className={styles.details}>{[["Email",selected.email],["Phone",selected.phone],["Company",selected.company],["Service",selected.area],["Industry",selected.industry],["Budget",selected.budget],["Preferred reply",selected.preference],["Received",date(selected.created_at)]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v||"Not provided"}</dd></div>)}</dl>
    <h3>Project enquiry</h3><p className={styles.challenge}>{selected.challenge}</p>
    <div className={styles.actions}><a className={styles.secondary} href={"mailto:"+selected.email+"?subject="+encodeURIComponent("ZEYNEX AI enquiry "+ref(selected.id))}>Reply by email</a>{/^\+[1-9]\d{6,14}$/.test(phone)&&<a className={styles.secondary} target="_blank" rel="noopener noreferrer" href={"https://wa.me/"+phone.slice(1)}>WhatsApp</a>}</div>
    <label className={styles.field}>Lead status<select value={status} onChange={e=>setStatus(e.target.value as Status)}>{statuses.map(s=><option key={s} value={s}>{statusNames[s]}</option>)}</select></label>
    <label className={styles.field}>Internal notes<textarea rows={5} maxLength={2000} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Add follow-up notes"/></label>
    <button disabled={saving} className={styles.primary} onClick={save}>{saving?"Saving…":"Save changes"}</button><p className={styles.notice} role="status">{notice}</p>
  </section></div>}
 </div>;
}
