export const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
export const error=(message:string,status=400)=>json({error:message},status);
export function sameOrigin(request:Request){
 const origin=request.headers.get("origin");
 return !origin||origin===new URL(request.url).origin;
}
export async function body(request:Request,limit=12000):Promise<Record<string,unknown>|null>{
 if(!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")||!request.body)return null;
 const reader=request.body.getReader(),chunks:Uint8Array[]=[];let length=0;
 try{
  for(;;){const {done,value}=await reader.read();if(done)break;if(value){length+=value.length;if(length>limit){await reader.cancel();return null}chunks.push(value)}}
  const all=new Uint8Array(length);let offset=0;for(const c of chunks){all.set(c,offset);offset+=c.length}
  const v=JSON.parse(new TextDecoder().decode(all));return v&&typeof v==="object"&&!Array.isArray(v)?v:null;
 }catch{return null}finally{reader.releaseLock()}
}
export const str=(v:unknown,max:number)=>typeof v==="string"&&v.trim().length<=max?v.trim():null;
export const statuses=["new","contacted","in_progress","completed","closed"] as const;
export const uuid=(v:unknown)=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v)?v:null;
