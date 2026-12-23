"use client";
import styles from "./site-footer.module.css";
import { whatsappUrl } from "./whatsapp";
import { services } from "./data";
import { slugs } from "./advisor";
import { names, pathFor, type Section } from "./routes";

const company:Section[]=["about","approach","team","projects","technology","industries"];
export default function SiteFooter({email,onAccessibility,onReplay}:{email:string;onAccessibility:()=>void;onReplay?:()=>void}){
  return <footer id="site-footer" className={"dark "+styles.footer} aria-label="ZEYNEX AI footer">
    <div className="wrap">
      <div className={styles.grid}>
        <div className={styles.brand}>
          <a href="/" aria-label="ZEYNEX AI home" className={styles.logo}>
            <img src="/brand.svg" alt="ZEYNEX AI" width="360" height="120"/>
          </a>
          <p className={styles.tagline}>Where Intelligence Meets Innovation.</p>
          <p className={styles.description}>AI, intelligent automation and custom software solutions for smarter businesses.</p>
          <div className={styles.reach}><span className={styles.globe} aria-hidden="true">◎</span><span>Based in Sri Lanka.<br/>Serving local and international businesses.</span></div>
        </div>
        <div className={styles.group}>
          <h2>Solutions</h2>
          <ul>
            {services.map((service,i)=><li key={slugs[i]}><a href={"/services/"+slugs[i]+"/"}>{service.title}</a></li>)}
            <li><a href="/technology/">Technology &amp; AI</a></li>
            <li><a href="/industries/">Industry applications</a></li>
          </ul>
        </div>
        <div className={styles.group}>
          <h2>Company</h2>
          <ul>
            {company.filter(k=>k!=="technology"&&k!=="industries").map(k=><li key={k}><a href={pathFor(k)}>{k==="about"?"About ZEYNEX AI":k==="approach"?"Our approach":k==="team"?"Meet the founders":names[k]}</a></li>)}
            <li><a href="/contact/">Contact</a></li>
          </ul>
        </div>
        <div className={styles.group+" "+styles.contact}>
          <h2>Get in touch</h2>
          <a className={styles.contactLink} href={"mailto:"+email}>{email}</a>
          <a className={styles.contactLink} href="tel:+6587094246">+65 8709 4246</a>
          <a className={styles.contactLink} href={whatsappUrl} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
          <p>Tell us about your next project or an everyday workflow you want to improve.</p>
          <a className={styles.cta} href="/contact/">Discuss your project</a>
        </div>
      </div>
      <div className={styles.bottom}>
        <span>© 2026 ZEYNEX AI. All rights reserved.</span>
        <div className={styles.utilities}>
          <a href="/privacy/">Privacy</a>
          <a href="/portal/">Client portal</a>
          <a href="/admin/">Staff login</a>
          <button type="button" onClick={onAccessibility}>Accessibility</button>
          {onReplay && <button type="button" onClick={onReplay}>Replay intro</button>}
          <a href="/">Home</a>
        </div>
      </div>
    </div>
  </footer>
}
