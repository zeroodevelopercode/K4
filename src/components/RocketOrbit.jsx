import { useEffect, useRef } from "react";
import { ROCKET, FRAME_W, FRAME_H } from "../data/planets.js";

/* --RocketOrbit-- */

// Roket mengorbit planet di (cx, cy). Saat leaving=true orbit melebar lalu onGone().
export default function RocketOrbit({ cx, cy, k, leaving, onGone }) {
  const el = useRef(null);
  const leavingRef = useRef(leaving);
  leavingRef.current = leaving;

  useEffect(() => {
    const R = 58 * k, a = R * 1.55, b = a * 0.34, tau = -0.32;
    const ct = Math.cos(tau), st = Math.sin(tau), kr = k * 0.5;
    const at = (th, m) => {
      const x = a * m * Math.cos(th), y = b * m * Math.sin(th);
      return [x * ct - y * st, x * st + y * ct];
    };
    let raf, theta = Math.PI * 0.9, lt = 0, gone = false;
    const t0 = performance.now();
    let last = t0;

    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      let m = 1, om = (2 * Math.PI) / 5.2;
      if (leavingRef.current) {
        lt += dt;
        m = 1 + 7 * lt * lt;
        om *= 1 + lt * 2;
        if (lt > 1.15 && !gone) { gone = true; onGone(); }
      }
      theta += om * dt;
      const [x, y] = at(theta, m), [x2, y2] = at(theta + 0.02, m);
      const hd = Math.atan2(x2 - x, -(y2 - y)); // arah gerak, searah jarum jam dari atas
      const fi = (((Math.round(hd / (Math.PI / 12)) % 24) + 24) % 24);
      const flame = Math.floor((now - t0) / 110) % 2;
      const e = el.current;
      if (e) {
        e.style.transform = `translate(${cx + x - FRAME_W / 2}px, ${cy + y - FRAME_H / 2}px) scale(${kr})`;
        e.style.backgroundPosition = `${-(fi * 2 + flame) * FRAME_W}px 0`;
        e.style.zIndex = Math.sin(theta) > 0 ? 3 : 1; // depan / belakang planet
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [cx, cy, k, onGone]);

  return <div ref={el} className="rocket" style={{ backgroundImage: `url(${ROCKET})` }} />;
}
