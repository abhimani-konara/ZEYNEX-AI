import {env} from "cloudflare:workers";
import {services,industries} from "../../data";
import {body,error,json,sameOrigin,str,uuid} from "../../../lib/api";
export const dynamic="force-dynamic";
export async function POST(request:Request){
 if(!sameOrigin(request))return error("Invalid request origin.",403);
 const v=await body(request);if(!v)return error("Invalid enquiry.");
 const id=uuid(v.id),name=str(v.name,90),email=str(v.email,150)?.toLowerCase(),company=str(v.company??"",100),phone=str(v.phone??"",32),budget=str(v.budget??"",50),area=str(v.area,80),industry=str(v.industry??"",100),challenge=str(v.challenge,900),preference=str(v.preference,12);
 if(!id||!name||!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||company===null||phone===null||budget===null||!area||![...services.map(s=>s.title),"Not sure yet"].includes(area)||industry===null||(industry&&!industries.some(s=>s[0]===industry))||!challenge||!preference||!["Email","Phone"].includes(preference)||(preference==="Phone"&&!phone)||v.consent!==true)return error("Please check the required fields and accept the privacy notice.");
 if(v.website)return error("Invalid enquiry.");
 const now=new Date(),iso=now.toISOString(),hour=new Date(now.getTime()-3600000).toISOString(),day=new Date(now.getTime()-86400000).toISOString();
 const ip=request.headers.get("cf-connecting-ip");
 const hash=ip?Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(ip+"|"+iso.slice(0,10)))),v=>v.toString(16).padStart(2,"0")).join(""):"";
 try{
  const db=env.DB;
  const result=await db.prepare(`INSERT OR IGNORE INTO leads (id,created_at,updated_at,name,email,company,phone,area,industry,challenge,budget,preference,consent_at,source_hash)
  SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?
  WHERE (SELECT count(*) FROM leads WHERE email=? AND created_at>=?)<8
  AND (?='' OR (SELECT count(*) FROM leads WHERE source_hash=? AND created_at>=?)<12)`).bind(id,iso,iso,name,email,company,phone,area,industry,challenge,budget,preference,iso,hash,email,day,hash,hash,hour).run();
  if(!result.meta.changes){
   const existing=await db.prepare("SELECT id FROM leads WHERE id=? AND email=?").bind(id,email).first();
   if(!existing)return error("Too many enquiries. Please try again later or contact us directly.",429);
  }
  return json({ok:true,reference:"ZX-"+id.slice(0,8).toUpperCase()},201);
 }catch(e){console.error("Enquiry database failure", e instanceof Error?e.name:"error");return error("We could not save your enquiry. Please try again or contact us directly.",503)}
}
