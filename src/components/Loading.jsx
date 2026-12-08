import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Starfield from "./Starfield.jsx";
import PixelRocket from "./PixelRocket.jsx";
import { PIXEL } from "../lib/pixelEase.js";
import { preloadAssets } from "../lib/preload.js";
import { planetUrls } from "../data/planets.js";

/* --Loading-- */

const MIN_MS = 2800;
const SEGMENTS = 20;

export default function Loading({ onDone }) {
  const [pct, setPct] = useState(0);
  const [phase, setPhase] = useState("load");
  const real = useRef(0);
  const finished = useRef(false);

  /* --loadAssets-- */

  useEffect(() => {
    preloadAssets(planetUrls, (v) => (real.current = v));
    const start = performance.now();
    let raf;
    const loop = (now) => {
      const shown = Math.min(real.current, (now - start) / MIN_MS);
      setPct(Math.round(shown * 100));
      if (shown >= 1) setTimeout(() => setPhase("exit"), 350);
      else raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const exit = phase === "exit";
  const finish = () => {
    if (exit && !finished.current) { finished.current = true; onDone(); }
  };

  return (
    <motion.section
      className="screen loading"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "-100%" }}
      transition={{ duration: 0.8, ease: PIXEL }}
    >
      <Starfield speed={exit ? 9 : 4} meteors />
      <div className="loading-box">
        <motion.div
          className="rocket"
          initial={{ x: "70vw" }}
          animate={exit ? { x: "-130vw" } : { x: 0 }}
          transition={exit ? { duration: 0.9, ease: [0.6, 0, 1, 0.7] } : { duration: 1.1, delay: 0.35, ease: PIXEL }}
          onAnimationComplete={finish}
        >
          <div className="bob"><PixelRocket /></div>
        </motion.div>

        <p className="loading-text">MEMUAT TATA SURYA<span className="dots" /></p>

        <div className="bar" aria-label={`${pct}%`}>
          {Array.from({ length: SEGMENTS }, (_, i) => (
            <i key={i} className={i < Math.round((pct / 100) * SEGMENTS) ? "on" : ""} />
          ))}
        </div>
        <p className="pct">{pct}%</p>
      </div>
    </motion.section>
  );
}
