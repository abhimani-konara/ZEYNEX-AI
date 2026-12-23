import {getChatGPTUser,chatGPTSignInPath,chatGPTSignOutPath} from "../../chatgpt-auth";
import {adminIdentity} from "../../../lib/admin-access";
import Manager from "./manager";
import styles from "../admin.module.css";
export const dynamic="force-dynamic";
export const metadata={title:"ZEYNEX AI • Project Management",robots:{index:false,follow:false}};
export default async function ProjectAdmin(){
 const identity=await getChatGPTUser();const user=identity&&await adminIdentity();
 if(!user)return <main className={styles.login}><div className={styles.loginCard}><a href="/"><img src="/brand.svg" width="220" height="73" alt="ZEYNEX AI"/></a><h1>{identity?"Access restricted":"Staff sign in"}</h1><p>Only authorized ZEYNEX AI staff may manage client projects.</p><a className={styles.primary} href={identity?chatGPTSignOutPath("/admin/projects/"):chatGPTSignInPath("/admin/projects/")} target="_top">{identity?"Switch account":"Sign in with ChatGPT"}</a><a href="/" className={styles.back}>Return to website</a></div></main>;
 return <Manager name={user.displayName} signOut={chatGPTSignOutPath("/admin/projects/")}/>;
}
