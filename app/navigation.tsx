"use client";
import { useRouter, usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type MouseEvent,
} from "react";
import { names, pages, pathFor, type Section } from "./routes";

import { slugs } from "./advisor";
import Agent from "./agent";
import WhatsApp from "./whatsapp";
const Motion = createContext({ paused: false, toggle: () => {} });
export const useMotion = () => useContext(Motion);
type Hop = { sound: boolean; destination: Section; id: number };
function normal(path: string) {
  return path.replace(/\/$/, "") || "/";
}
function cutMotion() {
  return (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !!(navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData
  );
}
function Curtain({ hop, onFinish }: { hop: Hop; onFinish: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [out, fade] = useState(false);
  const speed = 1.25;
  useEffect(() => {
    const curtain = dialog.current!,
      film = vid.current;
    curtain.showModal();
    const finish = () => fade(true);
    const timer = window.setTimeout(finish, 7200);
    let late = 0;
    if (film) {
      film.defaultPlaybackRate = speed;
      film.playbackRate = speed;
      late = window.setTimeout(() => {
        if (film.readyState < 2) finish();
      }, 2100);
      film.play().catch(() => {
        if (!film.isConnected || !film.paused) return;
        if (film.muted) return finish();
        film.muted = true;
        film.play().catch(finish);
      });
    }
    return () => {
      clearTimeout(timer);
      clearTimeout(late);
      curtain.close();
    };
  }, [hop, speed]);
  useEffect(() => {
    if (!out) return;
    const t = window.setTimeout(onFinish, 220);
    return () => clearTimeout(t);
  }, [out, onFinish]);
  return (
    <dialog
      ref={dialog}
      className={"curtain" + (out ? " leaving" : "")}
      aria-label={"Opening " + names[hop.destination]}
      onCancel={(e) => {
        e.preventDefault();
        onFinish();
      }}
    >
      <video
        ref={vid}
        aria-hidden="true"
        muted={!hop.sound}
        playsInline
        preload="auto"
        src="/transitions/arrival.mp4"
        onPlaying={(e) => e.currentTarget.classList.add("projected")}
        onError={() => fade(true)}
        onEnded={() => fade(true)}
      />
      <div className="cover"></div>
      <div className="travelBar">
        <span>{names[hop.destination]}</span>
        <button type="button" onClick={onFinish}>
          Skip intro
        </button>
      </div>
    </dialog>
  );
}
export default function Navigation({ children }: { children: ReactNode }) {
  const router = useRouter(),
    pathname = usePathname();
  const [paused, setPaused] = useState(false);
  const finishing = useRef(false);
  const [hop,show] = useState<Hop|null>(null);
  useEffect(()=>{
    const cancel=()=>show(null);
    window.addEventListener("popstate",cancel);
    return ()=>window.removeEventListener("popstate",cancel)
  },[]);
  function done(){show(null)}
  useEffect(() => {
    const system = matchMedia("(prefers-reduced-motion: reduce)");
    function refresh() {
      let off = false;
      try {
        off = sessionStorage.getItem("zeynex-still") === "yes";
      } catch {}
      setPaused(off || system.matches);
    }
    refresh();
    system.addEventListener("change", refresh);
    return () => {
      system.removeEventListener("change", refresh);

    };
  }, [router, pathname]);
  function toggle() {
    try {
      sessionStorage.setItem("zeynex-still", paused ? "no" : "yes");
    } catch {}
    setPaused(!paused);
  }
  function go(e: MouseEvent<HTMLDivElement>) {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      e.shiftKey
    )
      return;
    const a = (e.target as HTMLElement).closest("a");
    if (
      !a ||
      a.target ||
      a.origin !== location.origin ||
      a.hasAttribute("download") ||
      a.hash
    )
      return;
    const detail = slugs.some(
      (slug) => normal(a.pathname) === "/services/" + slug,
    );
    const dest = detail
      ? "services"
      : pages.find((x) => normal(pathFor(x)) === normal(a.pathname));
    if (!dest) return;
    if(!detail && dest!=="privacy"){
      e.preventDefault();
      if(hop)return;
      if(dest==="home"){
        if(pathname==="/") window.scrollTo({top:0,behavior:"instant"});
        else router.push("/");
        return;
      }
      const query = new URL(a.href).searchParams;
      const id="world-"+dest;
      const isJourney=normal(pathname)==="/services";
      if(isJourney && document.getElementById(id)){
        if(dest==="contact"){
          const service=query.get("service"), industry=query.get("industry");
          if(service)window.dispatchEvent(new CustomEvent("journey-service",{detail:service}));
          if(industry)window.dispatchEvent(new CustomEvent("journey-industry",{detail:industry}));
        }
        const hash="#"+id;
        if(location.hash!==hash)history.pushState(null,"","/services/"+hash);
        document.getElementById(id)?.scrollIntoView({behavior:paused||cutMotion()?"instant":"smooth"});
      }else{
        const url="/services/"+a.search+"#"+id;
        if(pathname==="/" && !paused && !cutMotion()){
          const film=document.querySelector<HTMLVideoElement>("#home video");
          const music=document.querySelector<HTMLAudioElement>("#home-soundtrack");
          const sound=music?.dataset.sound==="on";
          music?.pause();
          film?.pause();
          show({destination:dest,id:performance.now(),sound});
        }
        router.push(url,{scroll:false});
      }
      return;
    }
    e.preventDefault();
    if (finishing.current) return;
    if (
      normal(a.pathname) === normal(location.pathname) &&
      location.search === a.search
    ) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    const url = a.pathname + a.search;
    finishing.current = true;
    requestAnimationFrame(() => {
      router.push(url, { scroll: false });
      finishing.current = false;
    });
  }
  useEffect(() => {
    if(pathname==="/" && /^#world-(services|technology|industries|projects|approach|about|team|contact)$/.test(location.hash)){
      router.replace("/services/"+location.hash);
      return;
    }
    if(normal(pathname)==="/services" && location.hash){
      let id=location.hash.slice(1);
      if(pages.some(p=>p===id && p!=="privacy"))id="world-"+id;
      const el=document.getElementById(id);
      if(el){requestAnimationFrame(()=>el.scrollIntoView({behavior:"instant"}));return;}
      if(id.startsWith("industry-"))return;
    }
    if(!location.hash)window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return (
    <Motion.Provider value={{ paused, toggle }}>
      <div className={paused ? "paused" : "motion"} onClick={go}>
        {children}
        {!pathname.startsWith("/admin") && !pathname.startsWith("/portal") && <Agent paused={paused} />}
        {pathname!=="/" && !pathname.startsWith("/admin") && !pathname.startsWith("/portal") && <WhatsApp/>}
        {hop && <Curtain key={hop.id} hop={hop} onFinish={done}/>}
      </div>
    </Motion.Provider>
  );
}
