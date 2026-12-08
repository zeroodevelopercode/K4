import { useCallback, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import Menu from "./components/Menu.jsx";
import Loading from "./components/Loading.jsx";
import PlanetSelect from "./components/PlanetSelect.jsx";
import { StageCtx, useStageSize } from "./lib/stage.js";
import { enterFullscreen } from "./lib/fullscreen.js";

/* --App-- */

export default function App() {
  const stage = useStageSize();
  const [screen, setScreen] = useState("menu");
  const [loading, setLoading] = useState(false);
  const asked = useRef(false);

  const play = useCallback(() => setLoading(true), []);

  // Loading selesai: ganti layar di balik panel, lalu panel keluar ke kiri
  const done = useCallback(() => {
    setScreen("planets");
    setLoading(false);
  }, []);

  // Tap pertama -> fullscreen + kunci landscape
  const firstTap = () => {
    if (asked.current) return;
    asked.current = true;
    enterFullscreen();
  };

  const { rotated, w, h, vw, vh, u, f, t } = stage;
  const style = {
    "--u": `${u}px`, "--f": `${f}px`, "--t": `${t}px`, "--rpx": `${u * 2}px`,
    ...(rotated
      ? { width: vh, height: vw, transformOrigin: "0 0", transform: `translateX(${vw}px) rotate(90deg)` }
      : { width: w, height: h }),
  };

  return (
    <StageCtx.Provider value={stage}>
      <main className="stage" style={style} onClickCapture={firstTap}>
        {screen === "menu" ? <Menu onPlay={play} /> : <PlanetSelect onBack={() => setScreen("menu")} />}
        <AnimatePresence>{loading && <Loading key="loading" onDone={done} />}</AnimatePresence>
      </main>
    </StageCtx.Provider>
  );
}
