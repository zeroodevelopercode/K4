import { useCallback, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import Menu from "./components/Menu.jsx";
import Loading from "./components/Loading.jsx";
import PlanetSelect from "./components/PlanetSelect.jsx";
import PixelText from "./components/PixelText.jsx";
import PixelButton from "./components/PixelButton.jsx";
import Starfield from "./components/Starfield.jsx";
import { StageCtx, useStageSize } from "./lib/stage.js";
import { enterFullscreen } from "./lib/fullscreen.js";

export default function App() {
  const stage = useStageSize();
  const [screen, setScreen] = useState("menu");
  const [loading, setLoading] = useState(false);
  const asked = useRef(false);

  const firstTap = useCallback(() => {
    if (asked.current) return;
    asked.current = true;
    enterFullscreen();
  }, []);
  const play = useCallback(() => setLoading(true), []);
  const done = useCallback(() => {
    setScreen("planets");
    setLoading(false);
  }, []);

  const { w, h, u, f, t, landscape } = stage;
  const style = { "--u": `${u}px`, "--f": `${f}px`, "--t": `${t}px`, "--rpx": `${u * 2}px`, width: w, height: h };

  return (
    <StageCtx.Provider value={stage}>
      <main className="stage" style={style} onClickCapture={firstTap}>
        {!landscape ? (
          <section className="orientation-screen">
            <Starfield speed={0.1} px={u} />
            <div className="orientation-card">
              <div className="rotate-symbol" aria-hidden="true"><span /><i /></div>
              <PixelText text="LANDSCAPE ONLY" size={0.9} tone="gold" />
              <PixelText text="ROTATE YOUR DEVICE" size={0.55} />
              <PixelText text="THE GAME NEEDS A WIDE SCREEN" size={0.42} />
              <PixelButton primary onClick={firstTap}>ENTER FULLSCREEN</PixelButton>
            </div>
          </section>
        ) : (
          <>
            {screen === "menu" ? <Menu onPlay={play} /> : <PlanetSelect onBack={() => setScreen("menu")} />}
            <AnimatePresence>{loading && <Loading key="loading" onDone={done} />}</AnimatePresence>
          </>
        )}
      </main>
    </StageCtx.Provider>
  );
}
