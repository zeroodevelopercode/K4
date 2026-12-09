import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Art from "./Art.jsx";
import Bars from "./Bars.jsx";
import Slot from "./Slot.jsx";
import PixelText from "./PixelText.jsx";
import { SURF } from "../data/surface.js";
import { session, moveStack } from "../lib/session.js";
import { useStage } from "../lib/stage.js";

/* --Interior (kabin roket)-- */

export default function Interior({ onExit }) {
  const { w, h, k } = useStage();
  const [inv, setInv] = useState(session.inv);
  const [store, setStore] = useState(session.store);
  const [bars, setBars] = useState({ hp: session.hp, o2: session.o2 });
  const [open, setOpen] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => { session.inv = inv; }, [inv]);
  useEffect(() => { session.store = store; }, [store]);
  useEffect(() => {
    const t = setInterval(() => {
      setTick((v) => v + 1);
      setBars((b) => {
        const n = { hp: Math.min(100, b.hp + 3), o2: Math.min(100, b.o2 + 8) };
        session.hp = n.hp; session.o2 = n.o2;
        return n;
      });
    }, 450);
    return () => clearInterval(t);
  }, []);

  const toStore = (i) => { const r = moveStack(inv, i, store); if (r) { setInv(r.from); setStore(r.to); } };
  const toInv = (i) => { const r = moveStack(store, i, inv); if (r) { setStore(r.from); setInv(r.to); } };

  const vw = w / k, vh = h / k;
  const floorY = Math.round(vh * 0.6);
  const x0 = Math.round(vw / 2 - 83);
  const base = floorY + 4;
  const tile = (src) => ({ backgroundImage: `url(${src})`, backgroundSize: `${16 * k}px ${16 * k}px`, imageRendering: "pixelated" });
  const piece = (ox, oy, pw, ph, x, y, label, onClick) => (
    <div className="hot" style={{ position: "absolute", left: x * k, top: y * k, width: pw * k, cursor: onClick ? "pointer" : "default" }} onClick={onClick}>
      <Art src={SURF.cabin} w={pw} h={ph} sw={130} sh={150} ox={ox} oy={oy} k={k} />
      {label && <div style={{ display: "flex", justifyContent: "center", marginTop: 3 * k }}><PixelText text={label} size={0.45} tone="gold" /></div>}
    </div>
  );

  return (
    <motion.div className="surface" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: floorY * k, ...tile(SURF.wall) }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 8 * k, background: "#161a33", borderBottom: `${k}px solid #3a4070` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: floorY * k, bottom: 0, ...tile(SURF.floor) }} />

      {piece(0, 0, 32, 32, x0, floorY - 62)}
      {piece(open ? 62 : 34, 0, 26, 44, x0 + 46, base - 44, "GUDANG", () => setOpen(true))}
      {piece(tick % 2 ? 36 : 0, 46, 34, 24, x0 + 88, base - 26)}
      {piece(90, 0, 30, 44, x0 + 136, base - 44, "KELUAR", onExit)}

      <Art src={SURF.astro} w={16} h={24} sw={130} sh={150} ox={0} oy={0} k={k} style={{ position: "absolute", left: (x0 + 74) * k, top: (floorY + 6) * k }} />

      <div style={{ position: "absolute", left: 0, right: 0, top: 11 * k, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
        <PixelText text="KABIN ROKET" size={0.6} tone="gold" />
      </div>
      <Bars hp={bars.hp} o2={bars.o2} k={k} style={{ left: 4 * k, top: 4 * k }} />
      <div style={{ position: "absolute", left: 4 * k, top: 30 * k, pointerEvents: "none" }}>
        <PixelText text={bars.o2 >= 100 ? "OKSIGEN AMAN" : "ISI OKSIGEN..."} size={0.4} />
      </div>

      {open && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(5,6,13,0.6)" }} onClick={() => setOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#161a33", border: `${2 * k}px solid #8a93b8`, padding: 5 * k, display: "flex", flexDirection: "column", gap: 4 * k, alignItems: "center" }}>
            <PixelText text="RUANG PENYIMPANAN" size={0.5} tone="gold" />
            <div style={{ display: "flex", gap: 8 * k }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 3 * k, alignItems: "center" }}>
                <PixelText text="TAS" size={0.4} />
                <div style={{ display: "grid", gridTemplateColumns: `repeat(5, ${20 * k}px)`, gap: 2 * k }}>
                  {inv.map((it, i) => <Slot key={i} item={it} k={k} onClick={() => toStore(i)} />)}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 3 * k, alignItems: "center" }}>
                <PixelText text="GUDANG" size={0.4} />
                <div style={{ display: "grid", gridTemplateColumns: `repeat(6, ${20 * k}px)`, gap: 2 * k }}>
                  {store.map((it, i) => <Slot key={i} item={it} k={k} onClick={() => toInv(i)} />)}
                </div>
              </div>
            </div>
            <PixelText text="TAP ITEM UNTUK PINDAH" size={0.35} />
          </div>
        </div>
      )}
    </motion.div>
  );
}
