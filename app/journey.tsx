"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SymbolIcon } from "./world";
import WhatsApp from "./whatsapp";

const message = {
  a: "Intelligent Solutions.",
  b: "Smarter Businesses.",
  body: "We build AI assistants, automate routine work and connect the software your business relies on.",
};
function Atmosphere({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!,
      ctx = c.getContext("2d")!;
    if (paused) {
      ctx.clearRect(0, 0, c.width, c.height);
      return;
    }
    let start = performance.now(),
      id = 0,
      visible = false,
      prev = 0;
    let seed = 143;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const streaks = Array.from({ length: 295 }, () => [
      random() * Math.PI * 2,
      random() * 0.93 + 0.07,
      random() * 1.5 + 0.36,
      random(),
    ]);
    function paint(now: number) {
      if (!visible) return;
      id = requestAnimationFrame(paint);
      if (now - prev < 24) return;
      prev = now;
      const u = (now - start) / 1000,
        w = c.width,
        h = c.height;
      ctx.clearRect(0, 0, w, h);
      const flying = Math.max(0, 1 - u / 0.96);
      for (const [a, r, s, shade] of streaks) {
        const z = (((r - u * 0.021 * s) % 1) + 1) % 1,
          depth = 1 / (0.16 + z * 1.6);
        const x = Math.cos(a) * 366 * depth,
          y = Math.sin(a) * 369 * depth,
          tx = w * 0.71,
          ty = h * 0.45;
        const size = Math.min(3, s * depth);
        ctx.globalAlpha = Math.sin(z * Math.PI) * (0.27 + 0.6 * flying) * shade;
        ctx.strokeStyle = shade > 0.6 ? "#e1f6ff" : "#40baff";
        ctx.lineWidth = size;
        ctx.beginPath();
        ctx.moveTo(x + tx, y + ty);
        ctx.lineTo(
          tx + x * (1 + 0.31 * flying ** 2) + 0.9,
          ty + y * (1 + 0.31 * flying ** 2) + 0.9,
        );
        ctx.stroke();
      }
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(id);
      if (visible) id = requestAnimationFrame(paint);
    });
    io.observe(c);
    return () => {
      io.disconnect();
      cancelAnimationFrame(id);
    };
  }, [paused]);
  return (
    <canvas
      className="warp"
      width="1440"
      height="810"
      ref={ref}
      aria-hidden="true"
    />
  );
}

export function Journey({
  paused,
  toggle,
  show,
  suspendMusic,
}: {
  paused: boolean;
  toggle: () => void;
  show: () => void;
  suspendMusic: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const [enabled, enable] = useState(false);
  const [sound, setSound] = useState(false);
  const music = useRef<HTMLAudioElement>(null);
  const wantsMusic = useRef(false);
  const fadeFrame = useRef(0);
  const generation = useRef(0);
  function fadeTo(target:number, done?:()=>void) {
    const track=music.current;
    if(!track)return;
    cancelAnimationFrame(fadeFrame.current);
    const start=performance.now(), from=track.volume;
    function tick(now:number){
      if(!track)return;
      const p=Math.min(1,(now-start)/350);
      track.volume=from+(target-from)*p;
      if(p<1)fadeFrame.current=requestAnimationFrame(tick);
      else done?.();
    }
    fadeFrame.current=requestAnimationFrame(tick);
  }
  function startMusic(){
    const track=music.current;
    if(!track || !wantsMusic.current || document.hidden || suspendMusic)return;
    const attempt=++generation.current;
    cancelAnimationFrame(fadeFrame.current);
    track.volume=0;
    track.play().then(()=>{
      if(attempt===generation.current && wantsMusic.current && !track.paused)fadeTo(.85);
    }).catch(()=>{
      if(attempt!==generation.current)return;
      wantsMusic.current=false;
      setSound(false);
    });
  }
  function pauseMusic(){
    generation.current++;
    cancelAnimationFrame(fadeFrame.current);
    music.current?.pause();
  }
  function changeSound() {
    const track=music.current;
    if(!track)return;
    wantsMusic.current=!wantsMusic.current;
    setSound(wantsMusic.current);
    if(wantsMusic.current)startMusic();
    else {
      generation.current++;
      fadeTo(0,()=>{if(!wantsMusic.current)track.pause()});
    }
  }
  useEffect(()=>{
    function sync(){
      if(suspendMusic || document.hidden)pauseMusic();
      else if(wantsMusic.current && music.current?.paused)startMusic();
    }
    sync();
    document.addEventListener("visibilitychange",sync);
    return ()=>document.removeEventListener("visibilitychange",sync);
  },[suspendMusic]);
  useEffect(()=>{
    const track=music.current;
    return ()=>{
      generation.current++;
      cancelAnimationFrame(fadeFrame.current);
      track?.pause();
    };
  },[]);
  const [blocked, block] = useState(false);
  useEffect(() => {
    const saveData = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData;
    if (
      !paused &&
      !saveData &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      enable(true);
  }, [paused]);
  useEffect(() => {
    const el = video.current;
    if (!el || !enabled) return;
    let live = true;
    function update() {
      if (!el) return;
      if (paused || document.hidden) el.pause();
      else
        el.play().catch(() => {
          if (live && !document.hidden) block(true);
        });
    }
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      live = false;
      document.removeEventListener("visibilitychange", update);
      el.pause();
    };
  }, [enabled, paused]);
  const still = paused || blocked || !enabled;
  function control() {
    if (paused) {
      enable(true);
      toggle();
      return;
    }
    if (!enabled) {
      enable(true);
      return;
    }
    if (blocked) {
      video.current?.play().catch(() => block(true));
      return;
    }
    toggle();
  }
  return (
    <section id="home" className="voyage" aria-label="ZEYNEX AI">
      <audio ref={music} id="home-soundtrack" src="/media/vampire-heart-home-loop.mp3" preload="none" loop data-sound={sound?"on":"off"} onError={()=>{wantsMusic.current=false;setSound(false)}}/>
      <div
        className="stage"
        data-active="0"
        onPointerMove={(e) => {
          if (paused || e.pointerType !== "mouse") return;
          e.currentTarget.style.setProperty(
            "--mx",
            (e.clientX / innerWidth - 0.5) * 20 + "px",
          );
          e.currentTarget.style.setProperty(
            "--my",
            (e.clientY / innerHeight - 0.5) * 13 + "px",
          );
        }}
      >
        <div className="backplate" aria-hidden="true">
          <div className="stop selected">
            <img
              src="/scenes/earth.webp"
              alt=""
              width={1672}
              height={941}
              fetchPriority="high"
            />
            {enabled && (
              <video
                ref={video}
                muted
                playsInline
                loop
                aria-hidden="true"

                onPlaying={(e) => {
                  block(false);
                  e.currentTarget.classList.add("ready");
                }}
                onError={(e) => {
                  block(true);
                  e.currentTarget.classList.remove("ready");
                }}
                onTimeUpdate={(e) => {
                  const el = e.currentTarget;
                  if (progress.current && el.duration)
                    progress.current.style.transform =
                      "scaleX(" + el.currentTime / el.duration + ")";
                }}
              >
                <source
                  media="(max-width: 760px)"
                  src="/media/nexus-small.mp4"
                  type="video/mp4"
                />
                <source src="/media/nexus-orbit.mp4" type="video/mp4" />
              </video>
            )}
          </div>
        </div>
        <Atmosphere paused={still} />
        <div className="wrap journeyInner">
          <div className="pitch">
            <div className="strap">
              <span />
              AI &nbsp;·&nbsp; Automation &nbsp;·&nbsp; Software
            </div>
            <div className="message">
              <h1>
                {[message.a, message.b].map((line, i) => (
                  <span className="displayLine" key={line}>
                    {line.split(" ").map((word, j) => (
                      <span
                        key={j}
                        style={
                          {
                            "--delay": (j + i * 2) * 0.055 + "s",
                          } as CSSProperties
                        }
                      >
                        {j ? " " : ""}
                        {word}
                      </span>
                    ))}
                  </span>
                ))}
              </h1>
              <p>{message.body}</p>
            </div>
            <div className="actions">
              <a rel="next" href="/services/" className="button">
                Next · Services <span aria-hidden="true">→</span>
              </a>
              <button
                type="button"
                className="play"
                onClick={()=>{pauseMusic();show()}}
                aria-haspopup="dialog"
              >
                <span>
                  <SymbolIcon name="Play" />
                </span>
                Play showreel
              </button>
            </div>
          </div>
          <div className="filmFoot orbitFoot">
            <div className="orbitCaption">Sri Lanka to the world</div>
            <div className="filmControl">
              <button type="button" className="scoreToggle"
                aria-pressed={sound} aria-label="Background music"
                title={sound ? "Mute music" : "Turn music on"}
                onClick={changeSound}>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M3 9h4l5-4v14l-5-4H3Z" />
                  <path d={sound ? "M16 8q4 4 0 8M19 5q7 7 0 14" : "M16 10l5 5m0-5-5 5"} />
                </svg>
                <span>Sound {sound ? "on" : "off"}</span>
              </button>
              <div className="orbitProgress" aria-hidden="true">
                <span ref={progress} />
              </div>
              <button
                type="button"
                className="pause"
                onClick={control}
                title={still ? "Enable motion" : "Pause motion"}
                aria-label={still ? "Enable motion" : "Pause motion"}
              >
                <SymbolIcon name={still ? "Play" : "Pause"} />
              </button>
              <WhatsApp home/>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
