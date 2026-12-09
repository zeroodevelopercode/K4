import { useEffect, useRef } from "react";
import Game from "./components/Game.jsx";
import RotatePrompt from "./components/RotatePrompt.jsx";
import { StageCtx, useStageSize } from "./lib/stage.js";
import { enterFullscreen } from "./lib/fullscreen.js";

/* --App-- */

export default function App() {
  const stage = useStageSize();
  const asked = useRef(false);

  // Landscape -> coba fullscreen otomatis (browser kadang minta 1 tap)
  useEffect(() => {
    if (!stage.portrait) enterFullscreen();
  }, [stage.portrait]);

  const firstTap = () => {
    if (asked.current) return;
    asked.current = true;
    enterFullscreen();
  };

  const style = { "--u": `${stage.u}px`, "--f": `${stage.f}px`, "--t": `${stage.t}px` };

  return (
    <StageCtx.Provider value={stage}>
      <main className="stage" style={style} onClickCapture={firstTap}>
        {stage.portrait ? <RotatePrompt /> : <Game />}
      </main>
    </StageCtx.Provider>
  );
}
