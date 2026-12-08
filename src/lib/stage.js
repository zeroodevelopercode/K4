import { createContext, useContext, useEffect, useState } from "react";

export const StageCtx = createContext({ w: 800, h: 360, u: 3, f: 8, t: 32, landscape: true });
export const useStage = () => useContext(StageCtx);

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

  const w = s.vw;
  const h = s.vh;
  const landscape = w >= h;
  const shortSide = Math.min(w, h);
  const u = Math.min(8, Math.max(2, Math.floor(shortSide / 110)));
  const f = Math.max(8, Math.round((u * 2.4) / 8) * 8);
  const t = Math.max(16, Math.round((u * 10) / 8) * 8);
  return { ...s, landscape, w, h, u, f, t };
}
