import { useEffect, useRef } from "react";
import { ROCKET, FRAME_W, FRAME_H } from "../data/planets.js";

/* --RocketFlight-- */

// Roket masuk dari kanan sesuai progres load nyata. Setelah selesai, terbang ke kiri.
export default function RocketFlight({ cx, cy, k, progressRef, loadedRef, onWarp, onGone }) {
  const el = useRef(null);

  useEffect(() => {
    const kr = Math.max(1, Math.round(k * 0.6));
    const w = cx * 2;
    const startX = w + 70 * kr, endX = cx;
    let raf, shown = 0, exitT = -1, warped = false, gone = false;
    const t0 = performance.now();
    let last = t0;

    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      let x, y = cy;
      if (exitT < 0) {
        const d = Math.max(0, progressRef.current - shown);
        shown += Math.min(d, Math.max(d * 4, 0.08) * dt, dt / 1.8); // laju maks: min ~1.8 dtk
        x = startX + (endX - startX) * shown;
        y += Math.sin((now - t0) / 380) * kr * 2;
        if (shown >= 0.999 && loadedRef.current) {
          exitT = 0;
          if (!warped) { warped = true; onWarp(); }
        }
      } else {
        exitT += dt;
        x = endX - (w * 0.35 * exitT + w * 1.3 * exitT * exitT);
        if (exitT > 0.5 && !gone) { gone = true; onGone(); }
      }
      const flame = Math.floor((now - t0) / 90) % 2;
      const e = el.current;
      if (e) {
        e.style.transform = `translate(${x - FRAME_W / 2}px, ${y - FRAME_H / 2}px) scale(${kr})`;
        e.style.backgroundPosition = `${-(18 * 2 + flame) * FRAME_W}px 0`; // hadap kiri
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [cx, cy, k, progressRef, loadedRef, onWarp, onGone]);

  return <div ref={el} className="rocket" style={{ backgroundImage: `url(${ROCKET})`, transform: "translate(100000px,0)" }} />;
}
