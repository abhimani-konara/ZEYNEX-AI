import {getChatGPTUser,chatGPTSignInPath,chatGPTSignOutPath} from "../chatgpt-auth";
import Portal from "./portal";
import styles from "../admin/admin.module.css";
export const dynamic="force-dynamic";
export const metadata={title:"ZEYNEX AI • Client Portal",robots:{index:false,follow:false}};
export default async function PortalPage(){
 const user=await getChatGPTUser();
 if(!user)return <main className={styles.login}><div className={styles.loginCard}><a href="/"><img src="/brand.svg" width="220" height="73" alt="ZEYNEX AI"/></a><h1>Client portal</h1><p>Sign in or create your client profile to keep up with project progress, updates and milestones.</p><a className={styles.primary} target="_top" href={chatGPTSignInPath("/portal/")}>Continue with ChatGPT</a><a className={styles.back} href="/">Return to website</a></div></main>;
 return <Portal name={user.displayName} email={user.email} signOut={chatGPTSignOutPath("/portal/")}/>;
}
