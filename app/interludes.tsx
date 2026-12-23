"use client";
import {useEffect,useRef,type CSSProperties,type ReactNode} from "react";
import {useMotion} from "./navigation";
import styles from "./interludes.module.css";

function clamp(n:number){return Math.min(1,Math.max(0,n))}

/** Track the viewport, without capturing the wheel or changing the scroll position. */
function useScrollScene(kind:"type"|"reel"){
  const ref=useRef<HTMLElement>(null);
  const {paused}=useMotion();
  useEffect(()=>{
    const root=ref.current;
    if(!root)return;
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const lowData=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData;
    let frame=0, seen=false;
    function update(){
      frame=0;
      if(!root)return;
      const reduce=paused||media.matches||lowData;
      root.dataset.still=reduce?"true":"false";
      if(reduce){root.style.removeProperty("--scene");root.style.removeProperty("--travel");return}
      const box=root.getBoundingClientRect(), vh=innerHeight;
      if(kind==="reel"){
        const stage=root.querySelector<HTMLElement>("[data-stage]");
        const track=root.querySelector<HTMLElement>("[data-track]");
        const mask=root.querySelector<HTMLElement>("[data-mask]");
        if(!stage||!track||!mask)return;
        const top=parseFloat(getComputedStyle(stage).top)||0;
        const p=clamp((top-box.top)/Math.max(1,box.height-stage.offsetHeight));
        root.style.setProperty("--scene",String(p));
        root.style.setProperty("--travel",(-Math.max(0,track.scrollWidth+2*(parseFloat(getComputedStyle(track).marginLeft)||0)-mask.clientWidth)*p)+"px");
      }else {
        const p=clamp((vh-box.top)/Math.max(1,vh*.88));
        root.style.setProperty("--scene",String(p));
      }
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(update)}
    const io=new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;schedule()},{rootMargin:"180px 0px"});
    io.observe(root);
    const resize=new ResizeObserver(schedule);resize.observe(root);
    const onScroll=()=>{if(seen)schedule()};
    window.addEventListener("scroll",onScroll,{passive:true});
    media.addEventListener("change",schedule);
    schedule();
    return ()=>{io.disconnect();resize.disconnect();window.removeEventListener("scroll",onScroll);media.removeEventListener("change",schedule);cancelAnimationFrame(frame)};
  },[kind,paused]);
  return ref;
}

function Letters({text,outline=false}:{text:string;outline?:boolean}){
  return <div className={styles.line+(outline?" "+styles.outline:"")} aria-hidden="true">
    {text.split(" ").map((word,j)=><span key={j} className={styles.word}>{Array.from(word).map((letter,i)=><span className={styles.glyph} key={i} style={{"--letter":j*0.055+i*.016} as CSSProperties}>{letter}</span>)}</span>)}
  </div>
}
export function MotionType({variant="intelligence"}:{variant?:"intelligence"|"direction"}){
  const ref=useScrollScene("type");
  const first=variant==="intelligence"?"INTELLIGENCE":"BUILD WITH";
  const second=variant==="intelligence"?"IN MOTION.":"PURPOSE.";
  return <section ref={ref} id={variant==="intelligence"?"intelligence-motion":"build-with-purpose"} className={styles.type+" "+(variant==="direction"?styles.direction:"")} aria-label={first+" "+second}>
    <div className={styles.typeInner}>
      <div className={styles.kicker}><span/> {variant==="intelligence"?"AI · AUTOMATION · SOFTWARE":"DISCOVER · DESIGN · IMPLEMENT · IMPROVE"}</div>
      <div className={styles.rows}>
        <Letters text={first} outline={variant==="direction"}/>
        <Letters text={second} outline={variant==="intelligence"}/>
      </div>
      <div className={styles.typeBottom}>
        <span>{variant==="intelligence"?"Where Intelligence Meets Innovation.":"Start with the business problem."}</span>
        <img src="/symbol.svg" alt="" width="130" height="52" loading="lazy"/>
      </div>
    </div>
  </section>
}
const shots=[
  {name:"Tourism & hospitality",caption:"Make the guest journey simpler",image:"/industries/10.webp"},
  {name:"Professional services",caption:"Connect people and information",image:"/industries/11.webp"},
  {name:"Real estate & property",caption:"Keep enquiries and records together",image:"/industries/7.webp"},
  {name:"Retail & distribution",caption:"Coordinate orders and stock",image:"/industries/8.webp"},
  {name:"Small & medium businesses",caption:"Build room for growth",image:"/industries/9.webp"}
];
export function IndustryReel(){
  const ref=useScrollScene("reel");
  return <section ref={ref} id="industry-reel" className={styles.reel} aria-labelledby="reel-title">
    <div data-stage className={styles.stage}>
      <div className={"wrap "+styles.reelHeader}>
        <h2 id="reel-title">Intelligence in <em>every frame.</em></h2>
        <p>Illustrative applications across five industries.</p>
      </div>
      <div data-mask className={styles.mask}>
        <div data-track className={styles.track}>
          {shots.map((shot,i)=><figure className={styles.shot} key={shot.name}>
            <div className={styles.picture}><img src={shot.image} alt="" loading="lazy" decoding="async"/><span className={styles.frameNumber} aria-hidden="true">{String(i+1).padStart(2,"0")}</span></div>
            <figcaption><h3>{shot.name}</h3><p>{shot.caption}</p></figcaption>
          </figure>)}
        </div>
      </div>
      <div className={"wrap "+styles.reelFoot}>
        <div className={styles.timeline} aria-hidden="true"><i/></div>
        <span>Explore the concept films below ↓</span>
      </div>
    </div>
  </section>
}
