import Art from "./Art.jsx";
import { SURF } from "../data/surface.js";

/* --Bars-- */

// Bar HP + O2 (hud.png)
export default function Bars({ hp, o2, k, style }) {
  const row = (top, ix, oy, v) => (
    <div style={{ position: "absolute", left: 0, top: top * k }}>
      <Art src={SURF.hud} w={9} h={10} sw={130} sh={150} ox={ix} oy={0} k={k} />
      <div style={{ position: "absolute", left: 12 * k, top: 0 }}>
        <Art src={SURF.hud} w={66} h={10} sw={130} sh={150} ox={0} oy={0} k={k} />
        <Art src={SURF.hud} w={Math.round((64 * v) / 100)} h={6} sw={130} sh={150} ox={0} oy={oy} k={k} style={{ position: "absolute", left: k, top: 2 * k }} />
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", width: 80 * k, height: 24 * k, ...style }}>
      {row(0, 68, 20, hp)}
      {row(13, 78, 26, o2)}
    </div>
  );
}
