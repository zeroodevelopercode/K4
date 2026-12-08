import { createContext, useContext, useEffect, useState } from "react";

/* --stageContext-- */

export const StageCtx = createContext({ w: 800, h: 360, u: 3, f: 8, t: 32 });
export const useStage = () => useContext(StageCtx);

/* --useStageSize-- */

// Hitung ukuran "layar landscape". Jika perangkat portrait, stage diputar 90 derajat.
export function useStageSize() {
  const read = () => ({ vw: window.innerWidth, vh: window.innerHeight });
  const [s, setS] = useState(read);

  useEffect(() => {
    const on = () => setS(read());
    window.addEventListener("resize", on);
    window.addEventListener("orientationchange", on);
    return () => {
      window.removeEventListener("resize", on);
      window.removeEventListener("orientationchange", on);
    };
  }, []);

  const rotated = s.vh > s.vw;
  const w = rotated ? s.vh : s.vw;
  const h = rotated ? s.vw : s.vh;
  const u = Math.min(8, Math.max(2, Math.floor(h / 110))); // 1 "pixel UI" dalam px layar
  const f = Math.max(8, Math.round((u * 2.4) / 8) * 8); // font kelipatan 8
  const t = Math.max(16, Math.round((u * 10) / 8) * 8); // font judul
  return { ...s, rotated, w, h, u, f, t };
}
