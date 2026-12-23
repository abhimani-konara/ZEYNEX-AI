const { sin, cos, PI, min, max, abs, pow } = Math;
const TAU = 2 * PI;
// Parametric wireframes for the services and a flowing surface between sections.
export function wire(canvas: HTMLCanvasElement, shape: number, still: boolean) {
  const c = canvas.getContext("2d")!;
  const wave = shape === 3;
  let frame = 0,
    seen = false,
    elapsed = 0,
    prev = 0,
    extra = 0;
  function draw() {
    const w = canvas.width,
      h = canvas.height,
      t = elapsed;
    c.clearRect(0, 0, w, h);
    const gradient = c.createLinearGradient(0, 0, w, 0);
    gradient.addColorStop(0, wave ? "#005cff" : "#183eca");
    gradient.addColorStop(0.54, wave ? "#23cff8" : "#207bf7");
    gradient.addColorStop(1, wave ? "#0067fa" : "#00bada");
    c.strokeStyle = gradient;
    c.lineWidth = wave ? 1.35 : 1.5;
    c.globalAlpha = wave ? 0.56 : 0.78;
    if (wave) {
      for (let j = 0; j < 32; j++) {
        const k = j / 32;
        c.beginPath();
        for (let x = 0; x <= w + 8; x += 8) {
          const u = x / w,
            y =
              0.5 +
              0.15 * sin(u * TAU + t * 0.78 + k * 3.1) +
              0.22 * sin(u * 7 - t * 0.49 + k * 1.65) +
              0.08 * cos(u * 13 + k * 4 + t * 0.63);
          c.lineTo(x, y * h);
        }
        c.stroke();
      }
      return;
    }
    const ax = t * 0.51 + 0.6,
      ay = 0.46 + sin(t * 0.5) * 0.21;
    for (let j = 0; j <= 28; j++) {
      const v = j / 28,
        b = v * TAU;
      c.beginPath();
      for (let i = 0; i <= 92; i++) {
        const a = (i / 92) * TAU;
        let x = 0,
          y = 0,
          z = 0;
        if (shape === 0) {
          const r = 88 + 6 * sin(a * 5 + b + t) * sin(b * 0.5);
          x = r * cos(a) * sin(b / 2);
          y = r * cos(b / 2);
          z = r * sin(a) * sin(b / 2);
        } else if (shape === 1) {
          const r = 70 + 23 * cos(b + 3 * a);
          x = cos(a) * r;
          y = sin(a) * r;
          z = 46 * sin(3 * a + t * 0.5) + 23 * sin(b + 3 * a);
        } else {
          x = 67 * Math.tanh(2.2 * cos(a));
          y = (Math.floor(j / 6) - 2) * 26 + (j % 6) * 2.6;
          z = 67 * Math.tanh(2.2 * sin(a));
        }
        const X = x * cos(ax) - z * sin(ax),
          Z = x * sin(ax) + z * cos(ax),
          Y = y * cos(ay) + Z * sin(ay);
        const s = 550 / (550 - (Z * cos(ay) - y * sin(ay)));
        c.lineTo(w / 2 + X * s, h / 2 + Y * s);
      }
      c.stroke();
    }
  }
  function loop(now: number) {
    frame = 0;
    if (still || !seen || document.hidden) return;
    if (now - prev > 32) {
      extra +=
        ((canvas.closest("article")?.matches(":hover,:focus-within") ? 2 : 0) -
          extra) *
        0.09;
      elapsed += min(0.05, (now - prev) / 1000) * (1 + extra);
      prev = now;
      draw();
    }
    frame = requestAnimationFrame(loop);
  }
  function check() {
    if (!frame && seen && !still && !document.hidden) {
      prev = performance.now();
      frame = requestAnimationFrame(loop);
    }
  }
  draw();
  const obs = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    check();
  });
  obs.observe(canvas);
  document.addEventListener("visibilitychange", check);
  return () => {
    if (frame) cancelAnimationFrame(frame);
    obs.disconnect();
    document.removeEventListener("visibilitychange", check);
  };
}
