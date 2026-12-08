import { motion } from "framer-motion";
import Starfield from "./Starfield.jsx";
import PixelText from "./PixelText.jsx";
import PixelButton from "./PixelButton.jsx";
import { PIXEL } from "../lib/pixelEase.js";
import { useStage } from "../lib/stage.js";

const BUTTONS = ["PLAY", "MULTIPLAYER", "SETTING", "MARKETPLACE"];

export default function Menu({ onPlay }) {
  const { u } = useStage();
  return (
    <motion.section className="screen menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <Starfield speed={0.25} px={u} />
      <div className="menu-orbit orbit-one" />
      <div className="menu-orbit orbit-two" />
      <motion.div className="menu-content" initial={{ y: u * 5, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, ease: PIXEL }}>
        <div className="menu-emblem" aria-hidden="true">
          <img src={`${import.meta.env.BASE_URL}assets/ui/ui-icons.png`} alt="" />
        </div>
        <div className="brand-panel">
          <PixelText text="PIXELESS" size={1.75} tone="gold" className="brand-title" />
          <div className="brand-rule"><span /><i /><span /></div>
          <PixelText text="A NEW WORLD AWAITS" size={0.55} className="brand-subtitle" />
        </div>
        <nav className="buttons" aria-label="Main menu">
          {BUTTONS.map((label, i) => (
            <motion.div key={label} initial={{ y: u * 4, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.09, duration: 0.45, ease: PIXEL }}>
              <PixelButton primary={label === "PLAY"} onClick={label === "PLAY" ? onPlay : undefined}>
                {label}
              </PixelButton>
            </motion.div>
          ))}
        </nav>
        <div className="menu-foot">
          <span className="foot-line" />
          <PixelText text="PRESS PLAY TO BEGIN" size={0.48} />
          <span className="foot-line" />
        </div>
      </motion.div>
      <div className="corner-mark top-left" />
      <div className="corner-mark top-right" />
      <div className="corner-mark bottom-left" />
      <div className="corner-mark bottom-right" />
    </motion.section>
  );
}
