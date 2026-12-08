import Sprite from "./Sprite.jsx";

/* --rocketGrid-- */

// Roket menghadap kiri, api di kanan
const BODY = [
  "...........KK.......",
  "..........KRRK......",
  "......KKKKKRRKKKK...",
  "....KKWWWWWWWWWWKK..",
  "..KKRRWWWWBBBWWWWK..",
  ".KRRRWWWWBBBBWWWWGK.",
  "..KKRRWWWWBBBWWWWK..",
  "....KKWWWWWWWWWWKK..",
  "......KKKKKRRKKKK...",
  "..........KRRK......",
  "...........KK.......",
];
const PAD = "........";
const flame = (rows) => [PAD, PAD, PAD, ...rows, PAD, PAD, PAD];
const FLAME_A = flame(["OOO.....", "OYYOOO..", "OYYYYOOO", "OYYOOO..", "OOO....."]);
const FLAME_B = flame(["OO......", "OYYOO...", "OYYYOO..", "OYYOO...", "OO......"]);

const BODY_COLORS = { K: "#161a33", W: "#e8ecff", R: "#d9453b", B: "#4aa3df", G: "#8a93b8" };
const FLAME_COLORS = { O: "#e8743b", Y: "#f5d547" };

/* --PixelRocket-- */

export default function PixelRocket() {
  return (
    <div className="rocket-sprite">
      <Sprite rows={BODY} palette={BODY_COLORS} />
      <div className="flame">
        <Sprite className="flame-a" rows={FLAME_A} palette={FLAME_COLORS} />
        <Sprite className="flame-b" rows={FLAME_B} palette={FLAME_COLORS} />
      </div>
    </div>
  );
}
