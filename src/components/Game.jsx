import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Starfield from "./Starfield.jsx";
import RocketFlight from "./RocketFlight.jsx";
import Art from "./Art.jsx";
import Surface from "./Surface.jsx";
import Interior from "./Interior.jsx";
import { surfaceUrls } from "../data/surface.js";
import { planets, ROCKET, EARTH, FRAME_W, FRAME_H } from "../data/planets.js";
import { UI, uiUrls, BTN, BUTTONS, PLATE_W, BACK_W } from "../data/ui.js";
import { preloadImages } from "../lib/preload.js";
import { useStage } from "../lib/stage.js";

/* --konstanta-- */

const EASE = [0.65, 0, 0.35, 1];
const HW = FRAME_W / 2, HH = FRAME_H / 2;

/* --Game-- */

export default function Game() {
  const { w, h, u, k } = useStage();
  const [phase, setPhase] = useState("menu"); // menu | loading | lineup | landload | surface | interior
  const [ready, setReady] = useState(false);
  const [warp, setWarp] = useState(false);
  const [sel, setSel] = useState(null);
  const [hov, setHov] = useState(null);
  const busy = useRef(false);
  const progress = useRef(0);
  const loaded = useRef(false);

  // Muat UI + bumi + roket dulu (untuk menu)
  useEffect(() => {
    preloadImages([planets[EARTH].src, ROCKET, ...uiUrls]).then(() => setReady(true));
  }, []);

  /* --geometri-- */

  const cell = w / 7;
  const kLine = Math.min(k, cell / FRAME_W);
  const kLab = Math.max(1, Math.min(k, Math.floor(cell / 52)));
  const lineY = h * 0.46;
  const slotX = (i) => cell * (i + 0.5);
  const menuEarth = { x: w * 0.72 - HW, y: h * 0.54 - HH, scale: k };
  const hidden = { x: w / 2 - HW, y: h / 2 - HH, scale: 0.15, opacity: 0 };

  const target = (i) => {
    if (phase === "landload") return i === sel ? { x: w / 2 - HW, y: h / 2 - HH, scale: k, opacity: 1 } : hidden;
    if (phase === "surface" || phase === "interior") return hidden;
    if (phase === "lineup") return { x: slotX(i) - HW, y: lineY - HH, scale: kLine, opacity: 1 };
    if (i === EARTH) {
      return phase === "menu"
        ? { ...menuEarth, opacity: ready ? 1 : 0 }
        : { x: w / 2 - HW, y: h / 2 - HH, scale: k, opacity: 1 };
    }
    return hidden;
  };

  /* --alur-- */

  const play = () => {
    if (phase !== "menu" || !ready || busy.current) return;
    busy.current = true;
    progress.current = 0;
    loaded.current = false;
    setWarp(false);
    setHov(null);
    setPhase("loading");
    preloadImages(planets.map((p) => p.src), (v) => (progress.current = v)).then(() => {
      progress.current = 1;
      loaded.current = true;
    });
  };
  const onWarp = useCallback(() => setWarp(true), []);
  const land = () => {
    if (phase !== "lineup" || sel !== 0 || busy.current) return;
    busy.current = true;
    progress.current = 0;
    loaded.current = false;
    setWarp(false);
    setPhase("landload");
    preloadImages(surfaceUrls, (v) => (progress.current = v)).then(() => {
      progress.current = 1;
      loaded.current = true;
    });
  };
  const onGone = useCallback(() => {
    setPhase((p) => (p === "landload" ? "surface" : "lineup"));
    setWarp(false);
    busy.current = false;
  }, []);
  const back = () => { setSel(null); setPhase("menu"); };
  const leave = () => { setSel(null); setPhase("lineup"); };

  const inMenu = phase === "menu" && ready;
  const inLine = phase === "lineup";
  const panelLeft = w * 0.04, panelTop = Math.max(0, h * 0.56 - 75 * k);

  return (
    <>
      {phase !== "surface" && phase !== "interior" && <Starfield speed={warp ? 5 : phase === "loading" || phase === "landload" ? 0.9 : inLine ? 0.15 : 0.25} px={1} />}

      <motion.div
        className="ui"
        style={{ left: "50%", top: k * 4, marginLeft: -65 * k, pointerEvents: "none" }}
        animate={{ opacity: inMenu ? 1 : 0, y: inMenu ? 0 : -k * 12 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <Art src={UI.title} w={130} h={30} sw={130} sh={30} k={k} />
      </motion.div>

      <motion.div
        className="ui"
        style={{ left: panelLeft, top: panelTop, width: 130 * k, height: 150 * k, pointerEvents: inMenu ? "auto" : "none" }}
        initial={{ opacity: 0, x: -k * 20 }}
        animate={inMenu ? { opacity: 1, x: 0 } : { opacity: 0, x: -k * 20 }}
        transition={{ duration: 0.7, ease: EASE, delay: inMenu ? 0.3 : 0 }}
      >
        <Art src={UI.menu} w={130} h={150} sw={130} sh={150} k={k} />
        {BUTTONS.map((label, i) => (
          <motion.div
            key={label}
            className="overlay"
            style={{ transformOrigin: `${(BTN.x + BTN.w / 2) * k}px ${(BTN.top + i * BTN.pitch + BTN.h / 2) * k}px` }}
            animate={hov === i ? { opacity: 1, scale: 1.08, x: k * 2 } : { opacity: 0, scale: 1, x: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            <Art src={UI.menuHover} w={130} h={150} sw={520} sh={150} ox={i * 130} k={k} />
          </motion.div>
        ))}
        {BUTTONS.map((label, i) => (
          <div
            key={label}
            className="hit"
            style={{ left: BTN.x * k, top: (BTN.top + i * BTN.pitch) * k, width: BTN.w * k, height: (BTN.h + 1) * k }}
            onPointerEnter={() => setHov(i)}
            onPointerLeave={() => setHov(null)}
            onClick={label === "PLAY" ? play : undefined}
          />
        ))}
      </motion.div>

      {planets.map((p, i) => {
        const on = sel === i && inLine;
        const dim = inLine && sel !== null && !on;
        return (
          <motion.div
            key={p.name}
            className="planet"
            style={{ pointerEvents: inLine ? "auto" : "none" }}
            initial={i === EARTH ? { ...menuEarth, opacity: 0 } : hidden}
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

      {(phase === "loading" || phase === "landload") && (
        <RocketFlight key="rocket" cx={w / 2} cy={h / 2} k={k} progressRef={progress} loadedRef={loaded} onWarp={onWarp} onGone={onGone} />
      )}

      {planets.map((p, i) => (
        <div key={p.name} className="plate-wrap ui" style={{ left: slotX(i), top: lineY + 62 * kLine + u * 3 }}>
          <motion.button
            className={`plate-btn ${sel === i ? "on" : ""}`}
            style={{ pointerEvents: inLine ? "auto" : "none" }}
            animate={{ opacity: inLine ? 1 : 0, y: inLine ? 0 : u * 4 }}
            transition={{ duration: 0.6, ease: EASE, delay: inLine ? 1.1 + i * 0.07 : 0 }}
            onClick={() => setSel(sel === i ? null : i)}
          >
            <Art src={UI.names} w={PLATE_W[p.label]} h={15} sw={260} sh={112} oy={i * 16} k={kLab} />
          </motion.button>
        </div>
      ))}

      <motion.div
        className="ui"
        style={{ left: "50%", top: k * 5, marginLeft: -65 * k, pointerEvents: "none" }}
        animate={{ opacity: inLine ? 1 : 0 }}
        transition={{ duration: 0.6, delay: inLine ? 1 : 0 }}
      >
        <Art src={UI.head} w={130} h={10} sw={130} sh={10} k={k} />
      </motion.div>

      <button
        className="ui land-btn"
        style={{ left: "50%", marginLeft: -65 * k, bottom: 6 * k, zIndex: 12, opacity: inLine && sel === 0 ? 1 : 0, transform: `translateY(${inLine && sel === 0 ? 0 : u * 3}px)`, transition: "opacity .35s, transform .35s", pointerEvents: inLine && sel === 0 ? "auto" : "none" }}
        onClick={land}
      >
        <Art src={UI.land} w={130} h={15} sw={130} sh={30} k={k} />
      </button>

      <motion.button
        className="ui back-btn"
        style={{ left: k * 4, top: k * 4, pointerEvents: inLine ? "auto" : "none" }}
        animate={{ opacity: inLine ? 1 : 0 }}
        transition={{ duration: 0.5, delay: inLine ? 1 : 0 }}
        onClick={back}
      >
        <Art src={UI.back} w={BACK_W} h={15} sw={260} sh={16} k={k} />
      </motion.button>
      {phase === "surface" && <Surface onExit={leave} onEnter={() => setPhase("interior")} />}
      {phase === "interior" && <Interior onExit={() => setPhase("surface")} />}
    </>
  );
}
