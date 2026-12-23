import {getChatGPTUser} from "../app/chatgpt-auth";
import {env} from "cloudflare:workers";

const productionAllowedEmailHashes=new Set([
 "62f7f1a947161be31012a28828fd46e73eb837441798bc8a16f5e2ad076012ad"
]);
const localAllowedEmailHashes=new Set([
 "b47f9bf8df21e327ecbece4fdbdbd4c50b261da75f12166b706d6b4c200f34a0"
]);
export async function adminIdentity(){
 const user=await getChatGPTUser();
 if(!user)return null;
 const data=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(user.email.trim().toLowerCase()));
 const hash=Array.from(new Uint8Array(data),b=>b.toString(16).padStart(2,"0")).join("");
 const allowed=productionAllowedEmailHashes.has(hash) ||
   (import.meta.env.DEV && (localAllowedEmailHashes.has(hash) || await isConfiguredDevAdmin(hash)));
 return allowed?user:null;
}

async function isConfiguredDevAdmin(hash:string){
 const configured=(env.ZEYNEX_DEV_ADMIN_EMAIL_HASHES||"")
  .split(",").map(value=>value.trim().toLowerCase()).filter(Boolean);
 return configured.includes(hash);
}
