import { useState } from "react";
import { motion } from "framer-motion";
import Starfield from "./Starfield.jsx";
import Sprite from "./Sprite.jsx";
import PixelText from "./PixelText.jsx";
import PixelButton from "./PixelButton.jsx";
import { PIXEL } from "../lib/pixelEase.js";
import { planets } from "../data/planets.js";
import { useStage } from "../lib/stage.js";

const ARROW = ["WWWWWWW", ".WWWWW.", "..WWW..", "...W..."];

export default function PlanetSelect({ onBack }) {
  const { u } = useStage();
  const [sel, setSel] = useState(null);

  return (
    <motion.section className="screen planets" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <Starfield speed={0.15} px={u} />
      <PixelButton small className="back" onClick={onBack}>BACK</PixelButton>
      <div className="planet-heading">
        <PixelText text="CHOOSE YOUR WORLD" size={0.95} tone="gold" />
        <PixelText text="THE SOLAR SYSTEM" size={0.48} />
      </div>
      <div className={`row ${sel !== null ? "has-sel" : ""}`}>
        {planets.map((p, i) => {
          const on = sel === i;
          return (
            <motion.div className="cell" key={p.name} initial={{ opacity: 0, y: u * 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 + i * 0.12, duration: 0.65, ease: PIXEL }}>
              <button className={`pick ${on ? "on" : ""}`} onClick={() => setSel(on ? null : i)} aria-label={`Select ${p.label}`}>
                <div className="slot">
                  {on && <div className="arrow"><Sprite rows={ARROW} palette={{ W: "#f5d547" }} /></div>}
                  <motion.div className="lift" animate={{ scale: on ? 1.15 : 1, y: on ? -u * 3 : 0 }} whileHover={{ scale: on ? 1.15 : 1.07 }} whileTap={{ scale: 0.95 }} transition={{ duration: 0.25, ease: PIXEL }}>
                    <div className="float" style={{ animationDelay: `-${i * 0.35}s` }}>
                      <img src={p.src} alt={p.label} draggable={false} style={{ width: `${p.size * 100}%` }} />
                    </div>
                  </motion.div>
                </div>
                <span className={`plate ${on ? "on" : ""}`}><PixelText text={p.label} size={0.56} tone={on ? "gold" : "light"} /></span>
              </button>
            </motion.div>
          );
        })}
      </div>
      <div className="planet-footer"><PixelText text={sel === null ? "SELECT A PLANET" : `${planets[sel].label} SELECTED`} size={0.52} tone="gold" /></div>
    </motion.section>
  );
}
