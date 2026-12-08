import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Starfield from "./Starfield.jsx";
import Sprite from "./Sprite.jsx";
import { PIXEL } from "../lib/pixelEase.js";
import { planets } from "../data/planets.js";

/* --sunGrid-- */

const SUN = Array.from({ length: 19 }, (_, y) =>
  Array.from({ length: 19 }, (_, x) => {
    const d = Math.hypot(x - 9, y - 9);
    return d > 9.3 ? "." : d > 7.6 ? "O" : d > 4.5 ? "M" : "Y";
  }).join("")
);
const SUN_COLORS = { O: "#e8743b", M: "#f2a93b", Y: "#f7d54a" };

/* --useUnit-- */

// u = setengah sisi terpendek layar (px)
function useUnit() {
  const calc = () => Math.min(window.innerWidth, window.innerHeight) / 2;
  const [u, setU] = useState(calc);
  useEffect(() => {
    const on = () => setU(calc());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return u;
}

/* --SolarSystem-- */

export default function SolarSystem({ onBack }) {
  const u = useUnit();
  const sunPx = Math.max(2, Math.round((u * 0.2) / 19));

  return (
    <motion.section className="screen solar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <Starfield speed={0.15} />
      <button className="pbtn back" onClick={onBack}>◀ MENU</button>

      <div className="system">
        <motion.div
          className="sun"
          style={{ "--px": `${sunPx}px` }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, duration: 0.8, ease: PIXEL }}
        >
          <div className="sun-pulse"><Sprite rows={SUN} palette={SUN_COLORS} /></div>
        </motion.div>

        {planets.map((p, i) => {
          const R = u * p.orbit;
          const delay = 0.6 + i * 0.18;
          return (
            <div key={p.name}>
              <motion.div
                className="ring"
                style={{ width: R * 2, height: R * 2 }}
                initial={{ opacity: 0, scale: 0.2 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: delay - 0.1, duration: 0.9, ease: PIXEL }}
              />
              <div className="arm" style={{ animationDuration: `${p.period}s`, animationDelay: `-${(p.angle / 360) * p.period}s` }}>
                <motion.div
                  className="slot"
                  initial={{ x: 0, opacity: 0 }}
                  animate={{ x: R, opacity: 1 }}
                  transition={{ delay, duration: 1.2, ease: PIXEL }}
                >
                  <div className="counter" style={{ animationDuration: `${p.period}s`, animationDelay: `-${(p.angle / 360) * p.period}s` }}>
                    <img src={p.src} alt={p.name} draggable={false} style={{ width: u * p.size * (p.name === "saturn" ? 1 : 1) }} />
                  </div>
                </motion.div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
}
