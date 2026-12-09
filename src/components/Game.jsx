import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Starfield from "./Starfield.jsx";
import RocketOrbit from "./RocketOrbit.jsx";
import { planets, ROCKET, EARTH, FRAME_W, FRAME_H } from "../data/planets.js";
import { preloadImages } from "../lib/preload.js";
import { useStage } from "../lib/stage.js";

/* --konstanta-- */

const EASE = [0.65, 0, 0.35, 1];
const BUTTONS = ["PLAY", "MULTIPLAYER", "SETTING", "MARKETPLACE"];
const MIN_LOAD = 3800;
const HW = FRAME_W / 2, HH = FRAME_H / 2;

/* --Game-- */

export default function Game() {
  const { w, h, u } = useStage();
  const [phase, setPhase] = useState("menu"); // menu | loading | lineup
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [sel, setSel] = useState(null);
  const busy = useRef(false);

  // Muat bumi + roket dulu (untuk menu)
  useEffect(() => {
    preloadImages([planets[EARTH].src, ROCKET]).then(() => setReady(true));
  }, []);

  /* --geometri-- */

  const kBig = Math.max(1, Math.round(h / 190));
  const cell = w / 7;
  const kLine = Math.min(kBig, cell / FRAME_W);
  const lineY = h * 0.46;
  const slotX = (i) => cell * (i + 0.5);
  const hidden = { x: w / 2 - HW, y: h / 2 - HH, scale: 0.15, opacity: 0 };

  const target = (i) => {
    if (phase === "lineup") return { x: slotX(i) - HW, y: lineY - HH, scale: kLine, opacity: 1 };
    if (i === EARTH) {
      return phase === "menu"
        ? { x: w * 0.72 - HW, y: h * 0.54 - HH, scale: kBig, opacity: ready ? 1 : 0 }
        : { x: w / 2 - HW, y: h / 2 - HH, scale: kBig, opacity: 1 };
    }
    return hidden;
  };

  /* --alur-- */

  const play = () => {
    if (phase !== "menu" || !ready || busy.current) return;
    busy.current = true;
    setLeaving(false);
    setPhase("loading");
    const t0 = performance.now();
    preloadImages(planets.map((p) => p.src)).then(() => {
      setTimeout(() => setLeaving(true), Math.max(0, MIN_LOAD - (performance.now() - t0)));
    });
  };
  const onGone = useCallback(() => {
    setPhase("lineup");
    busy.current = false;
  }, []);
  const back = () => { setSel(null); setPhase("menu"); };

  const inMenu = phase === "menu" && ready;
  const inLine = phase === "lineup";

  return (
    <>
      <Starfield speed={phase === "loading" ? 0.7 : inLine ? 0.15 : 0.25} px={u} />

      <motion.h1 className="title ui" animate={{ opacity: inMenu ? 1 : 0, y: inMenu ? 0 : -u * 8 }} transition={{ duration: 0.7, ease: EASE }}>
        PIXELES
      </motion.h1>

      <nav className="buttons ui" style={{ left: w * 0.07, top: h * 0.58, pointerEvents: inMenu ? "auto" : "none" }}>
        {BUTTONS.map((label, i) => (
          <motion.button
            key={label}
            className={`pbtn ${label === "PLAY" ? "primary" : ""}`}
            initial={{ opacity: 0, x: -u * 12 }}
            animate={inMenu ? { opacity: 1, x: 0 } : { opacity: 0, x: -u * 12 }}
            transition={{ duration: 0.6, ease: EASE, delay: inMenu ? 0.3 + i * 0.08 : 0 }}
            whileHover={{ scale: 1.07, x: u * 3 }}
            whileTap={{ scale: 0.97 }}
            onClick={label === "PLAY" ? play : undefined}
          >
            {label}
          </motion.button>
        ))}
      </nav>

      {planets.map((p, i) => {
        const on = sel === i;
        const dim = sel !== null && !on;
        return (
          <motion.div
            key={p.name}
            className="planet"
            style={{ pointerEvents: inLine ? "auto" : "none" }}
            initial={i === EARTH ? { x: w * 0.72 - HW, y: h * 0.54 - HH, scale: kBig, opacity: 0 } : hidden}
            animate={target(i)}
            transition={{ duration: 1.3, ease: EASE, delay: inLine && i !== EARTH ? 0.2 + Math.abs(i - EARTH) * 0.12 : 0 }}
            onClick={() => inLine && setSel(on ? null : i)}
          >
            <motion.div
              className="pop"
              animate={{ scale: on ? 1.18 : 1, y: on ? -14 : 0, opacity: dim ? 0.6 : 1 }}
              whileHover={inLine ? { scale: on ? 1.18 : 1.09 } : undefined}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <div className="sprite" style={{ backgroundImage: `url(${p.src})`, animationDuration: `${p.spin}s` }} />
            </motion.div>
          </motion.div>
        );
      })}

      {phase === "loading" && <RocketOrbit key="rocket" cx={w / 2} cy={h / 2} k={kBig} leaving={leaving} onGone={onGone} />}

      {planets.map((p, i) => (
        <div key={p.name} className="plate-wrap ui" style={{ left: slotX(i), top: lineY + 62 * kLine + u * 3 }}>
          <motion.button
            className={`plate ${sel === i ? "on" : ""}`}
            style={{ pointerEvents: inLine ? "auto" : "none" }}
            animate={{ opacity: inLine ? 1 : 0, y: inLine ? 0 : u * 4 }}
            transition={{ duration: 0.6, ease: EASE, delay: inLine ? 1.1 + i * 0.07 : 0 }}
            onClick={() => setSel(sel === i ? null : i)}
          >
            {p.label}
          </motion.button>
        </div>
      ))}

      <motion.h2 className="head ui" animate={{ opacity: inLine ? 1 : 0 }} transition={{ duration: 0.6, delay: inLine ? 1 : 0 }}>
        TATA SURYA
      </motion.h2>
      <motion.button
        className="pbtn small back ui"
        style={{ pointerEvents: inLine ? "auto" : "none" }}
        animate={{ opacity: inLine ? 1 : 0 }}
        transition={{ duration: 0.5, delay: inLine ? 1 : 0 }}
        onClick={back}
      >
        ◀ MENU
      </motion.button>
    </>
  );
}
