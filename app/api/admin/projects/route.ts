import {env} from "cloudflare:workers";
import {adminIdentity} from "../../../../lib/admin-access";
import {body,error,json,sameOrigin,str,uuid} from "../../../../lib/api";
import {stages,type Stage} from "../../../../lib/project-stages";
export const dynamic="force-dynamic";
export async function GET(){
 if(!await adminIdentity())return error("Admin access required.",403);
 try{
 const [clients,projects,updates]=await env.DB.batch([
  env.DB.prepare("SELECT id,name,email,created_at FROM clients ORDER BY created_at DESC LIMIT 500"),
  env.DB.prepare("SELECT p.*,c.name AS client_name,c.email AS client_email FROM projects p JOIN clients c ON c.id=p.client_id ORDER BY p.updated_at DESC LIMIT 500"),
  env.DB.prepare("SELECT id,project_id,message,stage,progress,created_at FROM project_updates ORDER BY created_at DESC LIMIT 1000")
 ]);
 return json({clients:clients.results,projects:projects.results,updates:updates.results});
 }catch{return error("Unable to load projects.",503)}
}
function validate(v:Record<string,unknown>){
 const title=str(v.title,100),summary=str(v.summary,1000),stage=str(v.stage,20),progress=v.progress,due=str(v.due_date,10),message=str(v.message,1200);
 if(!title||summary===null||!stage||!stages.includes(stage as Stage)||typeof progress!=="number"||!Number.isInteger(progress)||progress<0||progress>100||due===null||(due&&(!/^\d{4}-\d{2}-\d{2}$/.test(due)||Number.isNaN(Date.parse(due))))||message===null)return null;
 if(stage==="deployed"&&progress!==100)return null;
 return {title,summary,stage,progress,due,message};
}
export async function POST(request:Request){
 if(!await adminIdentity())return error("Admin access required.",403);
 if(!sameOrigin(request))return error("Invalid origin.",403);
 const v=await body(request),data=v&&validate(v),clientId=v&&str(v.client_id,200),id=v&&uuid(v.id);
 if(!data||!clientId||!id)return error("Invalid project. Select a registered client and complete the fields.");
 try{
 const client=await env.DB.prepare("SELECT id FROM clients WHERE id=?").bind(clientId).first();
 if(!client)return error("Client not registered.",404);
 const now=new Date().toISOString();
 await env.DB.batch([
  env.DB.prepare("INSERT INTO projects (id,client_id,title,summary,stage,progress,due_date,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)").bind(id,clientId,data.title,data.summary,data.stage,data.progress,data.due,now,now),
  env.DB.prepare("INSERT INTO project_updates (id,project_id,message,stage,progress,created_at) VALUES (?,?,?,?,?,?)").bind(crypto.randomUUID(),id,data.message||"Project created.",data.stage,data.progress,now)
 ]);
 return json({ok:true},201);
 }catch{return error("Unable to create project. Refresh before retrying.",503)}
}
export async function PATCH(request:Request){
 if(!await adminIdentity())return error("Admin access required.",403);
 if(!sameOrigin(request))return error("Invalid origin.",403);
 const v=await body(request),data=v&&validate(v),id=v&&uuid(v.id);
 if(!data||!id||!data.message)return error("Enter a client-visible progress update.");
 try{
 const exists=await env.DB.prepare("SELECT id FROM projects WHERE id=?").bind(id).first();
 if(!exists)return error("Project not found.",404);
 const now=new Date().toISOString();
 await env.DB.batch([
  env.DB.prepare("UPDATE projects SET title=?,summary=?,stage=?,progress=?,due_date=?,updated_at=? WHERE id=?").bind(data.title,data.summary,data.stage,data.progress,data.due,now,id),
  env.DB.prepare("INSERT INTO project_updates (id,project_id,message,stage,progress,created_at) VALUES (?,?,?,?,?,?)").bind(crypto.randomUUID(),id,data.message,data.stage,data.progress,now)
 ]);
 return json({ok:true});
 }catch{return error("Unable to save update. Refresh before retrying.",503)}
}
