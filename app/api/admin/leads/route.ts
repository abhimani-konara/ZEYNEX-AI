import {env} from "cloudflare:workers";
import {adminIdentity} from "../../../../lib/admin-access";
import {body,error,json,sameOrigin,str,statuses,uuid} from "../../../../lib/api";
export const dynamic="force-dynamic";
const columns="id,created_at,updated_at,name,email,company,phone,area,industry,challenge,budget,preference,status,notes";
export async function GET(request:Request){
 if(!await adminIdentity())return error("Admin access required.",403);
 try{
  const p=new URL(request.url).searchParams,query=(p.get("q")||"").trim().slice(0,100),status=p.get("status")||"all",page=Math.min(10000,Math.max(0,parseInt(p.get("page")||"0")||0));
  if(status!=="all"&&!statuses.includes(status as typeof statuses[number]))return error("Invalid status.");
  const like="%"+query.replace(/[\\%_]/g,m=>"\\"+m)+"%";
  const where=" WHERE (?='all' OR status=?) AND (?='' OR name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR company LIKE ? ESCAPE '\\' OR area LIKE ? ESCAPE '\\' OR id LIKE ? ESCAPE '\\')";
  const bindings=[status,status,query,like,like,like,like,like];
  const db=env.DB;
  const [rows,count,summary]=await db.batch([
    db.prepare("SELECT "+columns+" FROM leads"+where+" ORDER BY created_at DESC LIMIT 50 OFFSET ?").bind(...bindings,page*50),
    db.prepare("SELECT count(*) AS count FROM leads"+where).bind(...bindings),
    db.prepare("SELECT status,count(*) AS count FROM leads GROUP BY status")
  ]);
  return json({leads:rows.results,total:Number((count.results[0] as {count?:number}|undefined)?.count||0),summary:summary.results,page});
 }catch(e){console.error("Lead read failure",e instanceof Error?e.name:"error");return error("Unable to load enquiries.",503)}
}
export async function PATCH(request:Request){
 const user=await adminIdentity();
 if(!user)return error("Admin access required.",403);
 if(!sameOrigin(request))return error("Invalid request origin.",403);
 const v=await body(request);if(!v)return error("Invalid request.");
 const id=uuid(v.id),status=str(v.status,20),notes=str(v.notes,2000);
 if(!id||!status||!statuses.includes(status as typeof statuses[number])||notes===null)return error("Invalid lead update.");
 try{
  const result=await env.DB.prepare("UPDATE leads SET status=?,notes=?,updated_at=?,updated_by=? WHERE id=?").bind(status,notes,new Date().toISOString(),user.userId,id).run();
  return result.meta.changes?json({ok:true}):error("Enquiry not found.",404);
 }catch(e){console.error("Lead update failure",e instanceof Error?e.name:"error");return error("Unable to update enquiry.",503)}
}
