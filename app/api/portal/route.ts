import {env} from "cloudflare:workers";
import {getChatGPTUser} from "../../chatgpt-auth";
import {error,json,sameOrigin} from "../../../lib/api";
export const dynamic="force-dynamic";
export async function GET(){
 const user=await getChatGPTUser();if(!user)return error("Sign in required.",401);
 try{
  const client=await env.DB.prepare("SELECT name,email FROM clients WHERE id=?").bind(user.userId).first();
  if(!client)return json({registered:false,projects:[],updates:[]});
  const [projects,updates]=await env.DB.batch([
   env.DB.prepare("SELECT id,title,summary,stage,progress,due_date,created_at,updated_at FROM projects WHERE client_id=? ORDER BY updated_at DESC LIMIT 100").bind(user.userId),
   env.DB.prepare("SELECT u.id,u.project_id,u.message,u.stage,u.progress,u.created_at FROM project_updates u JOIN projects p ON p.id=u.project_id WHERE p.client_id=? ORDER BY u.created_at DESC LIMIT 500").bind(user.userId)
  ]);
  return json({registered:true,projects:projects.results,updates:updates.results});
 }catch{return error("Unable to load your projects.",503)}
}
export async function POST(request:Request){
 const user=await getChatGPTUser();if(!user)return error("Sign in required.",401);
 if(!sameOrigin(request))return error("Invalid origin.",403);
 try{
  await env.DB.prepare("INSERT INTO clients (id,email,name,created_at) VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET email=excluded.email,name=excluded.name").bind(user.userId,user.email.trim().toLowerCase(),user.displayName.slice(0,150),new Date().toISOString()).run();
  return json({ok:true},201);
 }catch{return error("Unable to create your profile.",503)}
}
