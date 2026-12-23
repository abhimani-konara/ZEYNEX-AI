import {getChatGPTUser,chatGPTSignInPath,chatGPTSignOutPath} from "../chatgpt-auth";
import {adminIdentity} from "../../lib/admin-access";
import Dashboard from "./dashboard";
import styles from "./admin.module.css";
export const dynamic="force-dynamic";
export const metadata={title:"ZEYNEX AI • Admin",robots:{index:false,follow:false}};
export default async function AdminPage(){
 const identity=await getChatGPTUser();
 const user=identity?await adminIdentity():null;
 if(!user){
  return <main className={styles.login}><div className={styles.loginCard}>
   <a href="/"><img src="/brand.svg" alt="ZEYNEX AI" width="220" height="73"/></a>
   <h1>{identity?"Access restricted":"Staff sign in"}</h1>
   <p>{identity?"Your signed-in account is not authorized to manage ZEYNEX AI enquiries.":"Sign in with the authorized company owner account to view and manage enquiries."}</p>
   <a className={styles.primary} href={identity?chatGPTSignOutPath("/admin/"):chatGPTSignInPath("/admin/")} target="_top">{identity?"Sign out and switch account":"Sign in with ChatGPT"}</a>
   <a className={styles.back} href="/">Return to website</a>
  </div></main>;
 }
 return <Dashboard displayName={user.displayName} signOut={chatGPTSignOutPath("/admin/")}/>;
}
