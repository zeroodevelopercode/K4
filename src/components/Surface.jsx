import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Art from "./Art.jsx";
import PixelText from "./PixelText.jsx";
import { SURF, ITEMS } from "../data/surface.js";
import { UI, BACK_W } from "../data/ui.js";
import { TS, MW, MH, WW, WH, ROCK, genWorld, slowAt } from "../lib/mercury.js";
import { useStage } from "../lib/stage.js";

/* --konstanta-- */

const SPEED = 46;        // pixel asli / detik
const SLOTS = 20;        // isi tas (5 pertama = hotbar)
const DIR = { d: [0, 0], u: [0, 4], l: [1, 0], r: [1, 4] }; // baris, kolom awal di astro.png
const MINE_COL = { d: 0, l: 2, r: 4, u: 6 };
const ease = (t) => 1 - Math.pow(1 - Math.min(1, t), 3);

/* --Surface-- */

export default function Surface({ onExit }) {
  const { w, h, k } = useStage();
  const cv = useRef(null);
  const S = useRef(null);
  if (!S.current) {
    S.current = {
      world: genWorld(), px: ROCK.x, py: ROCK.y - 10, dir: "d", walk: 0, t: 0, st: 0, stage: "wait",
      hp: 100, o2: 100, prog: 0, mining: false, near: null, parts: [], pt: 0, hudT: 0,
      input: { dx: 0, dy: 0, act: false, keys: new Set() },
    };
  }

  const [inv, setInv] = useState(() => Array(SLOTS).fill(null));
  const [hot, setHot] = useState(0);
  const [bag, setBag] = useState(false);
  const [pick, setPick] = useState(null);
  const [hud, setHud] = useState({ hp: 100, o2: 100 });
  const [playing, setPlaying] = useState(false);
  const [toast, setToast] = useState(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [btn, setBtn] = useState(false);
  const bagRef = useRef(false);
  bagRef.current = bag;

  const add = useCallback((type, n) => {
    setInv((prev) => {
      const a = prev.slice();
      let left = n;
      for (let i = 0; i < a.length && left > 0; i++)
        if (a[i] && a[i].id === type && a[i].n < 64) { const t = Math.min(64 - a[i].n, left); a[i] = { ...a[i], n: a[i].n + t }; left -= t; }
      for (let i = 0; i < a.length && left > 0; i++)
        if (!a[i]) { const t = Math.min(64, left); a[i] = { id: type, n: t }; left -= t; }
      return a;
    });
    setToast({ text: `+${n} ${ITEMS[type].name}`, id: Math.random() });
  }, []);
  const addRef = useRef(add);
  addRef.current = add;

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1500);
    return () => clearTimeout(t);
  }, [toast]);

  /* --keyboard-- */

  useEffect(() => {
    const keys = S.current.input.keys;
    const down = (e) => {
      const key = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) e.preventDefault();
      if (key === "b" || key === "i") setBag((b) => !b);
      if (key >= "1" && key <= "5") setHot(+key - 1);
      keys.add(key);
    };
    const up = (e) => keys.delete(e.key.toLowerCase());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);

  /* --engine-- */

  useEffect(() => {
    const s = S.current, c = cv.current, ctx = c.getContext("2d");
    const img = {};
    for (const key in SURF) { const i = new Image(); i.src = SURF[key]; img[key] = i; }
    const ok = (i) => i.complete && i.naturalWidth > 0;
    const vw = w / k, vh = h / k;
    const { world } = s;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    let raf, last = performance.now();

    const hit = (x, y) => {
      if (x < 10 || x > WW - 10 || y < 30 || y > WH - 6) return true;
      const L = x - 4, R = x + 4, T = y - 3, B = y;
      if (R > ROCK.x - 15 && L < ROCK.x + 15 && B > ROCK.y - 9 && T < ROCK.y) return true;
      for (const n of world.nodes) if (n.alive && R > n.x - 6 && L < n.x + 6 && B > n.y - 5 && T < n.y) return true;
      return false;
    };
    const go = (stage) => { s.stage = stage; s.st = 0; };

    const step = (dt) => {
      s.st += dt;
      const inp = s.input;
      if (s.stage === "wait" && s.st > 0.9) go("descend");
      else if (s.stage === "descend" && s.st > 2.8) go("settle");
      else if (s.stage === "settle" && s.st > 0.7) go("door");
      else if (s.stage === "door" && s.st > 0.7) go("exit");
      else if (s.stage === "exit") {
        s.dir = "d"; s.walk += dt;
        s.py = ROCK.y - 10 + 26 * ease(s.st / 1.2);
        if (s.st > 1.2) { go("play"); setPlaying(true); }
      }
      if (s.stage !== "play") return;

      let dx = inp.dx, dy = inp.dy;
      const kk = inp.keys;
      if (kk.has("a") || kk.has("arrowleft")) dx -= 1;
      if (kk.has("d") || kk.has("arrowright")) dx += 1;
      if (kk.has("w") || kk.has("arrowup")) dy -= 1;
      if (kk.has("s") || kk.has("arrowdown")) dy += 1;
      if (bagRef.current) dx = dy = 0;
      const len = Math.hypot(dx, dy);
      if (len > 1) { dx /= len; dy /= len; }
      const moving = len > 0.05;
      if (moving) {
        s.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : dy > 0 ? "d" : "u";
        s.walk += dt;
        const sp = SPEED * slowAt(world, s.px, s.py);
        const nx = s.px + dx * sp * dt; if (!hit(nx, s.py)) s.px = nx;
        const ny = s.py + dy * sp * dt; if (!hit(s.px, ny)) s.py = ny;
      }

      // sumber daya terdekat
      let near = null, best = 20;
      for (const n of world.nodes) {
        if (!n.alive) continue;
        const d = Math.hypot(n.x - s.px, n.y - 3 - s.py);
        if (d < best) { best = d; near = n; }
      }
      s.near = near;
      const act = (inp.act || kk.has("e") || kk.has(" ")) && !bagRef.current;
      s.mining = !!(act && near && !moving);
      if (s.mining) {
        const ax = near.x - s.px, ay = near.y - 3 - s.py;
        s.dir = Math.abs(ax) > Math.abs(ay) ? (ax > 0 ? "r" : "l") : ay > 0 ? "d" : "u";
        near.hp -= dt / 1.1;
        s.prog = 1 - Math.max(0, near.hp);
        s.pt += dt;
        if (s.pt > 0.14) {
          s.pt = 0;
          s.parts.push({ x: near.x + (Math.random() * 8 - 4), y: near.y - 4, vx: Math.random() * 16 - 8, vy: -18 - Math.random() * 10, life: 0.5, f: (Math.random() * 4) | 0 });
        }
        if (near.hp <= 0) {
          near.alive = false; s.prog = 0;
          addRef.current(near.type, 1 + ((Math.random() * 2) | 0) + (Math.random() < 0.3 ? 1 : 0));
        }
      } else s.prog = 0;

      // oksigen & nyawa (isi ulang dekat roket)
      const home = Math.hypot(s.px - ROCK.x, s.py - ROCK.y) < 40;
      if (home) { s.o2 = Math.min(100, s.o2 + 10 * dt); s.hp = Math.min(100, s.hp + 4 * dt); }
      else s.o2 = Math.max(0, s.o2 - 0.6 * dt);
      if (s.o2 <= 0) s.hp = Math.max(0, s.hp - 3 * dt);
      if (s.hp <= 0) { s.px = ROCK.x; s.py = ROCK.y + 16; s.hp = 60; s.o2 = 100; setToast({ text: "KEMBALI KE ROKET", id: Math.random() }); }
    };

    const draw = () => {
      const play = s.stage === "play" || s.stage === "exit";
      const tx = play ? s.px : ROCK.x, ty = play ? s.py - 10 : ROCK.y - 30;
      if (s.camx === undefined) { s.camx = tx; s.camy = ty; }
      const f = play ? 0.15 : 1;
      s.camx += (tx - s.camx) * f; s.camy += (ty - s.camy) * f;
      const cx = clamp(Math.round(s.camx - vw / 2), 0, Math.floor(WW - vw));
      const cy = clamp(Math.round(s.camy - vh / 2), 0, Math.floor(WH - vh));
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#0b0d1a"; ctx.fillRect(0, 0, vw, vh);
      if (!ok(img.tiles)) return;

      // tanah
      const x0 = Math.floor(cx / TS), x1 = Math.min(MW - 1, Math.ceil((cx + vw) / TS));
      const y0 = Math.floor(cy / TS), y1 = Math.min(MH - 1, Math.ceil((cy + vh) / TS));
      for (let ty2 = y0; ty2 <= y1; ty2++)
        for (let tx2 = x0; tx2 <= x1; tx2++)
          ctx.drawImage(img.tiles, world.ground[ty2 * MW + tx2] * 16, 0, 16, 16, tx2 * TS - cx, ty2 * TS - cy, 16, 16);

      // kawah (kecil/sedang/besar)
      for (const c2 of world.craters) {
        const hs = c2.s / 2;
        if (c2.x + hs < cx || c2.x - hs > cx + vw || c2.y + hs < cy || c2.y - hs > cy + vh) continue;
        const sx = c2.kind === "s" ? 0 : c2.kind === "m" ? 0 : 32, sy = c2.kind === "s" ? 16 : 32;
        ctx.drawImage(img.tiles, sx, sy, c2.s, c2.s, c2.x - hs - cx, c2.y - hs - cy, c2.s, c2.s);
      }

      // benda berurutan menurut posisi y
      const L = [];
      const seen = (x, y) => x > cx - 70 && x < cx + vw + 70 && y > cy - 20 && y < cy + vh + 150;
      for (const d of world.decor) if (seen(d.x, d.y)) L.push([d.y, () => ctx.drawImage(img.tiles, 16 + d.v * 16, 16, 16, 16, d.x - 8 - cx, d.y - 14 - cy, 16, 16)]);
      for (const n of world.nodes) if (seen(n.x, n.y)) {
        L.push([n.y, () => n.alive
          ? ctx.drawImage(img.tiles, 48 + n.type * 16, 16, 16, 16, n.x - 8 - cx, n.y - 14 - cy, 16, 16)
          : ctx.drawImage(img.tiles, 0, 96, 16, 16, n.x - 8 - cx, n.y - 14 - cy, 16, 16)]);
      }
      const st = s.stage;
      if (ok(img.lander) && st !== "wait") {
        let f = 3, oy = 0;
        if (st === "descend") { f = Math.floor(s.t * 12) % 2; oy = -(vh / 2 + 170) * (1 - ease(s.st / 2.8)); }
        else if (st === "settle") f = 2;
        L.push([ROCK.y, () => ctx.drawImage(img.lander, f * 130, 0, 130, 150, ROCK.x - 65 - cx, Math.round(ROCK.y - 110 + oy) - cy, 130, 150)]);
        if (st === "settle") {
          const df = s.st < 0.35 ? 4 : 5;
          L.push([ROCK.y + 1, () => { ctx.globalAlpha = 1 - ease(s.st / 0.7) * 0.85; ctx.drawImage(img.lander, df * 130, 0, 130, 150, ROCK.x - 65 - cx, ROCK.y - 110 - cy, 130, 150); ctx.globalAlpha = 1; }]);
        }
      }
      if (play && ok(img.astro)) {
        L.push([st === "exit" ? ROCK.y + 5 : s.py, () => {
          let col, row;
          if (s.mining) { row = 2; col = MINE_COL[s.dir] + (Math.floor(s.t * 6) % 2); }
          else {
            const [r0, c0] = DIR[s.dir];
            const mv = st === "exit" || s.moved;
            row = r0; col = c0 + (mv ? Math.floor(s.walk * 8) % 4 : 0);
          }
          ctx.drawImage(img.astro, col * 16, row * 24, 16, 24, Math.round(s.px) - 8 - cx, Math.round(s.py) - 24 - cy, 16, 24);
        }]);
      }
      L.sort((a, b) => a[0] - b[0]);
      for (const [, fn] of L) fn();

      // partikel debu tambang
      for (let i = s.parts.length - 1; i >= 0; i--) {
        const p = s.parts[i];
        p.life -= 1 / 60; p.x += p.vx / 60; p.y += p.vy / 60;
        if (p.life <= 0) { s.parts.splice(i, 1); continue; }
        ctx.globalAlpha = Math.min(1, p.life * 2.5);
        ctx.drawImage(img.tiles, p.f * 16, 80, 16, 16, Math.round(p.x) - 8 - cx, Math.round(p.y) - 8 - cy, 16, 16);
      }
      ctx.globalAlpha = 1;

      // petunjuk & progres tambang
      const n = s.near;
      if (st === "play" && n && n.alive) {
        const bx = n.x - cx, by = n.y - 22 - cy;
        if (s.mining) {
          ctx.fillStyle = "#161a33"; ctx.fillRect(bx - 8, by, 16, 4);
          ctx.fillStyle = "#f5d547"; ctx.fillRect(bx - 7, by + 1, Math.round(14 * s.prog), 2);
        } else {
          const b = Math.round(Math.sin(s.t * 6) * 1.5);
          ctx.fillStyle = "#fff";
          ctx.fillRect(bx - 3, by + b, 7, 1); ctx.fillRect(bx - 2, by + 1 + b, 5, 1); ctx.fillRect(bx - 1, by + 2 + b, 3, 1); ctx.fillRect(bx, by + 3 + b, 1, 1);
        }
      }
    };

    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now; s.t += dt;
      s.moved = !!(s.input.dx || s.input.dy || ["a", "d", "w", "s", "arrowleft", "arrowright", "arrowup", "arrowdown"].some((q) => s.input.keys.has(q)));
      step(dt);
      draw();
      s.hudT += dt;
      if (s.hudT > 0.1) {
        s.hudT = 0;
        const hp = Math.round(s.hp), o2 = Math.round(s.o2);
        setHud((p) => (p.hp === hp && p.o2 === o2 ? p : { hp, o2 }));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [w, h, k]);

  /* --joystick-- */

  const stick = useRef({ id: null, cx: 0, cy: 0 });
  const moveStick = (e) => {
    const R = 14 * k, st = stick.current;
    const vx = e.clientX - st.cx, vy = e.clientY - st.cy, len = Math.hypot(vx, vy) || 1, sc = len > R ? R / len : 1;
    const x = vx * sc, y = vy * sc;
    setKnob({ x, y });
    const inp = S.current.input;
    inp.dx = Math.abs(x) / R < 0.2 ? 0 : x / R;
    inp.dy = Math.abs(y) / R < 0.2 ? 0 : y / R;
  };
  const stickDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.getBoundingClientRect();
    stick.current = { id: e.pointerId, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    moveStick(e);
  };
  const stickUp = (e) => {
    if (e.pointerId !== stick.current.id) return;
    stick.current.id = null;
    S.current.input.dx = S.current.input.dy = 0;
    setKnob({ x: 0, y: 0 });
  };
  const actSet = (v) => { S.current.input.act = v; setBtn(v); };

  /* --tas-- */

  const tapBag = (i) => {
    if (pick === null) { if (inv[i]) setPick(i); return; }
    setInv((p) => { const a = p.slice(); [a[pick], a[i]] = [a[i], a[pick]]; return a; });
    setPick(null);
  };
  const slot = (i, sel, onClick, size = 1) => (
    <div key={i} style={{ position: "relative", width: 20 * k, height: 20 * k, cursor: "pointer" }} onClick={onClick}>
      <Art src={SURF.hud} w={20} h={20} sw={130} sh={150} ox={sel ? 22 : 0} oy={34} k={k} />
      {inv[i] && (
        <>
          <Art src={SURF.hud} w={16} h={16} sw={130} sh={150} ox={inv[i].id * 16} oy={100} k={k} style={{ position: "absolute", left: 2 * k, top: 2 * k }} />
          <div style={{ position: "absolute", right: k * 2, bottom: k, pointerEvents: "none" }}><PixelText text={String(inv[i].n)} size={0.4} /></div>
        </>
      )}
    </div>
  );

  const bar = (top, icon, oy, v) => (
    <div style={{ position: "absolute", left: 0, top: top * k, height: 10 * k }}>
      <Art src={SURF.hud} w={icon.w} h={10} sw={130} sh={150} ox={icon.x} oy={0} k={k} />
      <div style={{ position: "absolute", left: 12 * k, top: 0 }}>
        <Art src={SURF.hud} w={66} h={10} sw={130} sh={150} ox={0} oy={0} k={k} />
        <Art src={SURF.hud} w={Math.round(64 * v / 100)} h={6} sw={130} sh={150} ox={0} oy={oy} k={k} style={{ position: "absolute", left: k, top: 2 * k }} />
      </div>
    </div>
  );

  const hi = inv[hot];

  return (
    <div className="surface">
      <canvas ref={cv} width={w} height={h} />

      <motion.div className="surface-fade" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.9, delay: 0.9 }} />

      <motion.div style={{ position: "absolute", inset: 0, pointerEvents: playing ? "auto" : "none" }} initial={{ opacity: 0 }} animate={{ opacity: playing ? 1 : 0 }} transition={{ duration: 0.6 }}>
        {/* HP & O2 */}
        <div style={{ position: "absolute", left: 4 * k, top: 4 * k, width: 80 * k, height: 26 * k }}>
          {bar(0, { x: 68, w: 9 }, 20, hud.hp)}
          {bar(13, { x: 78, w: 9 }, 26, hud.o2)}
        </div>

        <button className="back-btn" style={{ position: "absolute", right: 4 * k, top: 4 * k }} onClick={onExit}>
          <Art src={UI.back} w={BACK_W} h={15} sw={260} sh={16} k={k} />
        </button>

        {/* joystick */}
        <div
          style={{ position: "absolute", left: 6 * k, bottom: 6 * k, width: 52 * k, height: 52 * k, display: "flex", alignItems: "center", justifyContent: "center", touchAction: "none" }}
          onPointerDown={stickDown} onPointerMove={(e) => e.pointerId === stick.current.id && moveStick(e)} onPointerUp={stickUp} onPointerCancel={stickUp}
        >
          <Art src={SURF.hud} w={40} h={40} sw={130} sh={150} ox={0} oy={56} k={k} style={{ position: "absolute" }} />
          <Art src={SURF.hud} w={20} h={20} sw={130} sh={150} ox={42} oy={56} k={k} style={{ position: "absolute", transform: `translate(${knob.x}px, ${knob.y}px)` }} />
        </div>

        {/* tombol ambil */}
        <div
          style={{ position: "absolute", right: 8 * k, bottom: 12 * k, touchAction: "none" }}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); actSet(true); }}
          onPointerUp={() => actSet(false)} onPointerCancel={() => actSet(false)}
        >
          <Art src={SURF.hud} w={24} h={24} sw={130} sh={150} ox={btn ? 90 : 64} oy={56} k={k} />
        </div>

        {/* hotbar + tas */}
        <div style={{ position: "absolute", left: "50%", marginLeft: -66 * k, bottom: 4 * k, display: "flex", gap: 2 * k, alignItems: "flex-end" }}>
          {Array.from({ length: 5 }, (_, i) => slot(i, hot === i, () => setHot(i)))}
          <div style={{ width: 2 * k }} />
          <div style={{ cursor: "pointer" }} onClick={() => setBag((b) => !b)}>
            <Art src={SURF.hud} w={20} h={20} sw={130} sh={150} ox={44} oy={34} k={k} />
          </div>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, bottom: 28 * k, display: "flex", flexDirection: "column", alignItems: "center", gap: k * 2, pointerEvents: "none" }}>
          {toast && <PixelText text={toast.text} size={0.5} tone="gold" />}
          {hi && !toast && <PixelText text={ITEMS[hi.id].name} size={0.4} />}
        </div>

        {bag && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(5,6,13,0.55)" }} onClick={() => { setBag(false); setPick(null); }}>
            <div onClick={(e) => e.stopPropagation()} style={{ background: "#161a33", border: `${2 * k}px solid #8a93b8`, padding: 5 * k, display: "flex", flexDirection: "column", gap: 4 * k, alignItems: "center" }}>
              <PixelText text="TAS" size={0.5} tone="gold" />
              <div style={{ display: "grid", gridTemplateColumns: `repeat(5, ${20 * k}px)`, gap: 2 * k }}>
                {inv.map((_, i) => slot(i, pick === i, () => tapBag(i)))}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
