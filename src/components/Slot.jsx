import Art from "./Art.jsx";
import PixelText from "./PixelText.jsx";
import { SURF } from "../data/surface.js";

/* --Slot-- */

export default function Slot({ item, sel, k, onClick }) {
  return (
    <div style={{ position: "relative", width: 20 * k, height: 20 * k, cursor: "pointer" }} onClick={onClick}>
      <Art src={SURF.hud} w={20} h={20} sw={130} sh={150} ox={sel ? 22 : 0} oy={34} k={k} />
      {item && (
        <>
          <Art src={SURF.hud} w={16} h={16} sw={130} sh={150} ox={item.id * 16} oy={110} k={k} style={{ position: "absolute", left: 2 * k, top: 2 * k }} />
          <div style={{ position: "absolute", right: 2 * k, bottom: k, pointerEvents: "none" }}><PixelText text={String(item.n)} size={0.4} /></div>
        </>
      )}
    </div>
  );
}
