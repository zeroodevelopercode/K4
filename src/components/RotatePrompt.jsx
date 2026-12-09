import Starfield from "./Starfield.jsx";
import Sprite from "./Sprite.jsx";
import Art from "./Art.jsx";
import { UI } from "../data/ui.js";
import { useStage } from "../lib/stage.js";

/* --phoneGrid-- */

const PHONE = Array.from({ length: 18 }, (_, y) =>
  Array.from({ length: 11 }, (_, x) => {
    if (x === 0 || x === 10 || y === 0 || y === 17) return "K";
    if (y >= 2 && y <= 14 && x >= 2 && x <= 8) return "B";
    if (y === 16 && x >= 4 && x <= 6) return "G";
    return "W";
  }).join("")
);
const COLORS = { K: "#e8ecff", W: "#1b2145", B: "#4aa3df", G: "#8fa0ff" };

/* --RotatePrompt-- */

export default function RotatePrompt() {
  const { w } = useStage();
  const k = Math.max(1, Math.floor(w / 140));
  return (
    <section className="rotate" style={{ "--px": `${k * 4}px` }}>
      <Starfield speed={0.25} px={1} />
      <div className="phone"><Sprite rows={PHONE} palette={COLORS} /></div>
      <Art src={UI.rotate} w={130} h={18} sw={130} sh={18} k={k} />
    </section>
  );
}
