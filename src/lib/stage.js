import { createContext, useContext, useEffect, useState } from "react";

/* --stageContext-- */

export const StageCtx = createContext({ w: 800, h: 360, u: 2, f: 12, t: 44, portrait: false });
export const useStage = () => useContext(StageCtx);

/* --useStageSize-- */

// u = 1 "pixel UI" (px layar), f = ukuran font, t = ukuran judul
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
  return { ...s, portrait: s.h > s.w, u, f: u * 6, t: u * 22 };
}
