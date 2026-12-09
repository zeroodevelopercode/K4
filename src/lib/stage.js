import { createContext, useContext, useEffect, useState } from "react";

/* --stageContext-- */

export const StageCtx = createContext({ w: 800, h: 360, u: 2, k: 2, portrait: false });
export const useStage = () => useContext(StageCtx);

/* --useStageSize-- */

// u = satuan kecil (px layar), k = skala sprite (bilangan bulat, agar pixel tajam)
export function useStageSize() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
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

  const u = Math.min(6, Math.max(2, Math.floor(s.h / 150)));
  return { ...s, portrait: s.h > s.w, u, k: Math.max(1, Math.round(s.h / 190)) };
}
