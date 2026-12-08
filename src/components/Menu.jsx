import { motion } from "framer-motion";
import Starfield from "./Starfield.jsx";
import { PIXEL } from "../lib/pixelEase.js";

/* --menuData-- */

const TITLE = "PIXELES";
const BUTTONS = ["PLAY", "MULTIPLAYER", "SETTING", "MARKETPLACE"];

/* --Menu-- */

export default function Menu({ onPlay }) {
  return (
    <motion.section className="screen menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <Starfield speed={0.25} />
      <h1 className="title" aria-label={TITLE}>
        {[...TITLE].map((ch, i) => (
          <motion.span
            key={i}
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15 + i * 0.08, duration: 0.6, ease: PIXEL }}
          >
            {ch}
          </motion.span>
        ))}
      </h1>
      <nav className="buttons">
        {BUTTONS.map((label, i) => (
          <motion.button
            key={label}
            className={`pbtn ${label === "PLAY" ? "primary" : ""}`}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7 + i * 0.1, duration: 0.5, ease: PIXEL }}
            whileTap={{ y: 4 }}
            onClick={label === "PLAY" ? onPlay : undefined}
          >
            {label}
          </motion.button>
        ))}
      </nav>
    </motion.section>
  );
}
