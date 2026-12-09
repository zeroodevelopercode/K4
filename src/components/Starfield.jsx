import { useEffect, useRef } from "react";

/* --Starfield-- */

const LAYERS = [
  { v: 0.3, c: "#5b6b9a" },
  { v: 0.6, c: "#9fb0e0" },
  { v: 1.0, c: "#ffffff" },
];
const TAIL = ["#ffffff", "#aab8e8", "#6d7bb0", "#3d4a7a"];

// Bintang bergerak ke kanan (roket menghadap kiri). speed berubah halus.
export default function Starfield({ speed = 0.2, meteors = false, px = 1 }) {
  const PX = Math.max(1, Math.round(px));
  const ref = useRef(null);
  const target = useRef(speed);
  target.current = speed;

  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext("2d");
    let w = 0, h = 0, raf, last = performance.now(), cur = speed, spawn = 0;
    let stars = [], rocks = [];

    const init = () => {
      w = cv.width = cv.clientWidth;
      h = cv.height = cv.clientHeight;
      const n = Math.round((w * h) / (1100 * PX));
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        l: Math.floor(Math.random() * 3), big: Math.random() < 0.15, t: Math.random() * 100,
      }));
    };

    const frame = (now) => {
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;
      cur += (target.current - cur) * 0.05 * dt;
      ctx.fillStyle = "#0b0d1a";
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        const L = LAYERS[s.l];
        s.x += L.v * cur * 1.5 * dt;
        if (s.x > w) { s.x = -PX * 12; s.y = Math.random() * h; }
        s.t += 0.05 * dt;
        const streak = Math.floor(cur * L.v * 2);
        const size = s.big ? PX * 2 : PX;
        ctx.fillStyle = Math.floor(s.t) % 7 === 0 && !streak ? "#2a3258" : L.c;
        ctx.fillRect(Math.floor(s.x / PX) * PX, Math.floor(s.y / PX) * PX, size + streak * PX, size);
      }

      if (meteors) {
        spawn -= dt;
        if (spawn <= 0) {
          rocks.push({ x: -20, y: Math.random() * h * 0.6, vx: 6 + Math.random() * 3, vy: 2 + Math.random() * 1.5 });
          spawn = 50 + Math.random() * 60;
        }
        rocks = rocks.filter((m) => m.x < w + 40 && m.y < h + 40);
        for (const m of rocks) {
          m.x += m.vx * dt; m.y += m.vy * dt;
          TAIL.forEach((c, i) => {
            ctx.fillStyle = c;
            ctx.fillRect(Math.floor((m.x - i * m.vx * 1.6) / PX) * PX, Math.floor((m.y - i * m.vy * 1.6) / PX) * PX, PX * 2, PX * 2);
          });
        }
      }
      raf = requestAnimationFrame(frame);
    };

    init();
    window.addEventListener("resize", init);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", init); };
  }, [meteors, PX]);

  return <canvas ref={ref} className="starfield" />;
}
