"use client";
import {Fragment, useEffect, useRef, useState} from "react";
import Home from "./home";
import {MotionType,IndustryReel} from "./interludes";
import {pages,type Section} from "./routes";
import SiteHeader from "./site-header";
import { useMotion } from "./navigation";
export const chapters=pages.filter(x=>x!=="privacy" && x!=="home");
export default function Vertical({portraits}:{portraits:(string|null)[]}){
  const [current,setCurrent]=useState<Section>("services");
  const bar=useRef<HTMLDivElement>(null);
  const {paused}=useMotion();
  useEffect(()=>{
    let frame=0;
    function update(){
      frame=0;
      let at:Section="services";
      for(const key of chapters){
        const el=document.getElementById("world-"+key);
        if(el && el.getBoundingClientRect().top<=Math.min(220,innerHeight*.32))at=key;
      }
      setCurrent(at);
      const max=document.documentElement.scrollHeight-innerHeight;
      if(bar.current)bar.current.style.transform="scaleX("+(max?scrollY/max:0)+")";
    }
    function scroll(){if(!frame)frame=requestAnimationFrame(update)}
    const resize=new ResizeObserver(scroll);
    resize.observe(document.documentElement);
    window.addEventListener("scroll",scroll,{passive:true});
    update();
    return ()=>{resize.disconnect();cancelAnimationFrame(frame);window.removeEventListener("scroll",scroll)};
  },[]);
  return <div className={"verticalJourney"+(paused?" still":"")}>
    <SiteHeader current={current}/>
    <div className="journeyProgress" ref={bar} aria-hidden="true"/>
    <main id="content" tabIndex={-1}>
      {chapters.map(key=><Fragment key={key}>
        <Home section={key} portraits={portraits} embedded />
        {key==="services" && <MotionType/>}
        {key==="industries" && <IndustryReel/>}
        {key==="approach" && <MotionType variant="direction"/>}
      </Fragment>)}
    </main>
  </div>
}
