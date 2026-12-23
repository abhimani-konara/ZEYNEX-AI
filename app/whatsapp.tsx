import styles from "./whatsapp.module.css";

export const whatsappUrl = "https://wa.me/6587094246?text=" + encodeURIComponent("Hello ZEYNEX AI! I'd like to learn more about your services.");

export default function WhatsApp({home=false}:{home?:boolean}){
  return <a href={whatsappUrl}
    className={styles.button+" "+(home?styles.home:styles.floating)}
    target="_blank" rel="noopener noreferrer"
    aria-label="Chat with ZEYNEX AI on WhatsApp" title="Chat on WhatsApp">
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M16 3.2A12.7 12.7 0 0 0 5 22.3L3.4 28.8l6.7-1.6A12.7 12.7 0 1 0 16 3.2Zm0 2.5a10.2 10.2 0 1 1-5.5 18.8l-.4-.2-3.2.8.8-3.1-.3-.5A10.2 10.2 0 0 1 16 5.7Z" fill="currentColor" stroke="none"/>
      <path d="M12.6 10.1c-.3-.7-.6-.7-.9-.7h-.8c-.3 0-.7.1-1 .5-.4.4-1.3 1.3-1.3 3.1s1.4 3.6 1.6 3.9c.2.3 2.7 4.2 6.6 5.6 3.2 1.2 3.9.6 4.6.6s2.2-.9 2.5-1.8c.3-.9.3-1.6.2-1.8-.1-.1-.4-.3-.8-.5l-2.6-1.3c-.4-.1-.7-.2-.9.2l-1.2 1.4c-.2.3-.5.3-.9.1-.4-.2-1.5-.6-2.9-1.8-1.1-1-1.8-2.2-2-2.6-.2-.4 0-.6.2-.8l.6-.7c.2-.2.3-.4.4-.6.1-.3 0-.5-.1-.7Z" fill="currentColor" stroke="none"/>
    </svg>
  </a>;
}
