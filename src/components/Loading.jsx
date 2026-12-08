import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Starfield from "./Starfield.jsx";
import PixelRocket from "./PixelRocket.jsx";
import { PIXEL } from "../lib/pixelEase.js";
import { preloadAssets } from "../lib/preload.js";
import { planetUrls } from "../data/planets.js";
import { useStage } from "../lib/stage.js";

/* --Loading-- */

const MIN_MS = 2800;

// Hanya roket: asset dimuat diam-diam, roket pergi ke kiri saat selesai
export default function Loading({ onDone }) {
  const { w, u } = useStage();
  const [phase, setPhase] = useState("load");
  const finished = useRef(false);

  /* --loadAssets-- */

  useEffect(() => {
    let alive = true;
    const t0 = performance.now();
    preloadAssets(planetUrls, () => {}).then(() => {
      const wait = Math.max(0, MIN_MS - (performance.now() - t0)) + 350;
      setTimeout(() => alive && setPhase("exit"), wait);
    });
    return () => { alive = false; };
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
      <Starfield speed={exit ? 9 : 4} px={u} />
      <motion.div
        className="rocket"
        initial={{ x: w * 0.7 }}
        animate={exit ? { x: -w * 1.3 } : { x: 0 }}
        transition={exit ? { duration: 0.9, ease: [0.6, 0, 1, 0.7] } : { duration: 1.1, delay: 0.35, ease: PIXEL }}
        onAnimationComplete={finish}
      >
        <div className="bob"><PixelRocket /></div>
      </motion.div>
    </motion.section>
  );
}
