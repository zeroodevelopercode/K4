import { useEffect, useRef, useState } from "react";
import { TILE, world, solidAt } from "./world.js";

const WORLD_W = world[0].length * TILE;
const WORLD_H = world.length * TILE;

export default function App() {
  const canvasRef = useRef(null);
  const keys = useRef(new Set());
  const player = useRef({ x: 160, y: 160, dir: "down" });
  const [position, setPosition] = useState({ x: 160, y: 160 });

  useEffect(() => {
    const down = (e) => {
      if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key)) e.preventDefault();
      keys.current.add(e.key.toLowerCase());
    };
    const up = (e) => keys.current.delete(e.key.toLowerCase());
    const clear = () => keys.current.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let frame, last = 0, tick = 0;
    const draw = (time) => {
      const dt = Math.min((time - last) / 16.67 || 1, 2);
      last = time; tick += dt;
      const p = player.current, k = keys.current;
      let dx = 0, dy = 0;
      if (k.has("a") || k.has("arrowleft")) dx--;
      if (k.has("d") || k.has("arrowright")) dx++;
      if (k.has("w") || k.has("arrowup")) dy--;
      if (k.has("s") || k.has("arrowdown")) dy++;
      const length = Math.hypot(dx, dy) || 1;
      const speed = (k.has("shift") ? 4.2 : 2.7) * dt;
      dx = dx / length * speed; dy = dy / length * speed;
      if (dx) p.dir = dx > 0 ? "right" : "left";
      if (dy) p.dir = dy > 0 ? "down" : "up";
      if (!solidAt(p.x + dx, p.y)) p.x += dx;
      if (!solidAt(p.x, p.y + dy)) p.y += dy;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
        canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.imageSmoothingEnabled = false;
      const camX = Math.max(0, Math.min(WORLD_W-w, p.x-w/2));
      const camY = Math.max(0, Math.min(WORLD_H-h, p.y-h/2));
      ctx.fillStyle = "#18251a"; ctx.fillRect(0,0,w,h);
      for (let y=0; y<world.length; y++) for (let x=0; x<world[y].length; x++) {
        const t = world[y][x], sx=x*TILE-camX, sy=y*TILE-camY;
        if (sx < -TILE || sy < -TILE || sx > w || sy > h) continue;
        ctx.fillStyle = t === "#" ? "#34443a" : "#668b4d";
        ctx.fillRect(sx,sy,TILE,TILE);
        if (t === "g") {
          ctx.fillStyle = ((x*7+y*11)%4===0) ? "#759957" : "#5f8248";
          ctx.fillRect(sx+4,sy+5,3,3); ctx.fillRect(sx+22,sy+20,2,2);
        } else if (t === "t") {
          ctx.fillStyle="#493c2b"; ctx.fillRect(sx+13,sy+17,7,12);
          ctx.fillStyle="#285d3a"; ctx.fillRect(sx+5,sy+3,23,19);
          ctx.fillStyle="#367348"; ctx.fillRect(sx+9,sy,15,17);
        } else {
          ctx.fillStyle="#526957"; ctx.fillRect(sx,sy,TILE,TILE);
          ctx.fillStyle="#829487"; ctx.fillRect(sx+3,sy+3,TILE-6,TILE-6);
        }
      }
      const px=p.x-camX, py=p.y-camY, bob=(dx||dy)?Math.sin(tick*.65)*2:0;
      ctx.fillStyle="#293047"; ctx.fillRect(px-8,py-5+bob,16,17);
      ctx.fillStyle="#e9b88c"; ctx.fillRect(px-6,py-13+bob,12,10);
      ctx.fillStyle="#49352e"; ctx.fillRect(px-7,py-15+bob,14,5);
      ctx.fillStyle="#263b5b"; ctx.fillRect(px-7,py+10+bob,5,5); ctx.fillRect(px+2,py+10+bob,5,5);
      if (Math.floor(time/100)%30===0) setPosition({x:Math.round(p.x),y:Math.round(p.y)});
      frame=requestAnimationFrame(draw);
    };
    frame=requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  const press = (key) => keys.current.add(key);
  const release = (key) => keys.current.delete(key);
  return <main className="game">
    <header className="topbar"><div><span className="pixel-mark">K4</span><strong>PIXEL WORLD</strong></div><span className="coords">{position.x}, {position.y}</span></header>
    <section className="viewport"><canvas ref={canvasRef} /></section>
    <footer className="controls"><div className="hint">WASD / ARROW KEYS <span>•</span> SHIFT TO RUN</div>
      <div className="pad">
        <button className="up" onPointerDown={()=>press("w")} onPointerUp={()=>release("w")} onPointerLeave={()=>release("w")}>▲</button>
        <button className="left" onPointerDown={()=>press("a")} onPointerUp={()=>release("a")} onPointerLeave={()=>release("a")}>◀</button>
        <button className="down" onPointerDown={()=>press("s")} onPointerUp={()=>release("s")} onPointerLeave={()=>release("s")}>▼</button>
        <button className="right" onPointerDown={()=>press("d")} onPointerUp={()=>release("d")} onPointerLeave={()=>release("d")}>▶</button>
      </div>
    </footer>
  </main>;
}