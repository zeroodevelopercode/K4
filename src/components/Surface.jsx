import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Art from "./Art.jsx";
import PixelText from "./PixelText.jsx";
import Bars from "./Bars.jsx";
import Slot from "./Slot.jsx";
import { SURF, ITEMS } from "../data/surface.js";
import { session, addStack } from "../lib/session.js";
import { TS, MW, MH, WW, WH, ROCK, genWorld, slowAt } from "../lib/mercury.js";
import { useStage } from "../lib/stage.js";

/* --konstanta-- */

const SPEED = 46;        // pixel asli / detik
const DIR = { d: [0, 0], u: [0, 4], l: [1, 0], r: [1, 4] }; // baris, kolom awal di astro.png
const MINE_COL = { d: 0, l: 2, r: 4, u: 6 };
const ease = (t) => 1 - Math.pow(1 - Math.min(1, t), 3);

/* --Surface-- */

export default function Surface({ onExit, onEnter }) {
  const { w, h, k } = useStage();
  const cv = useRef(null);
  const S = useRef(null);
  const back = useRef(session.landed).current; // kembali dari roket -> tanpa animasi mendarat
  if (!S.current) {
    if (!session.world) session.world = genWorld();
    session.world.drops = session.world.drops || [];
    S.current = {
      world: session.world, px: back ? session.px : ROCK.x, py: back ? session.py : ROCK.y - 10, dir: "d", walk: 0, t: 0, st: 0,
      stage: back ? "play" : "wait", hp: session.hp, o2: session.o2, prog: 0, mining: false, near: null, nr: false, lock: false,
      parts: [], pt: 0, hudT: 0, input: { dx: 0, dy: 0, act: false, keys: new Set() },
    };
  }

  const [inv, setInv] = useState(session.inv);
  const [hot, setHot] = useState(session.hot);
  const [bag, setBag] = useState(false);
  const [menu, setMenu] = useState(false);
  const [pick, setPick] = useState(null);
  const [hud, setHud] = useState({ hp: Math.round(session.hp), o2: Math.round(session.o2) });
  const [playing, setPlaying] = useState(back);
  const [nearRocket, setNearRocket] = useState(false);
  const [toast, setToast] = useState(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [btn, setBtn] = useState(0); // 0 lepas, 1 pickup, 2 drop
  const dropRef = useRef(() => {});
  const enterRef = useRef(() => {});
  const blockRef = useRef(false);
  blockRef.current = bag || menu;

  useEffect(() => { session.inv = inv; }, [inv]);
  useEffect(() => { session.hot = hot; }, [hot]);
  useEffect(() => () => { // simpan saat keluar layar
    const t = S.current;
    session.hp = t.hp; session.o2 = t.o2;
    if (t.stage === "play") { session.px = t.px; session.py = t.py; }
  }, []);

  const add = useCallback((type, n) => {
    setInv((prev) => addStack(prev, type, n).a);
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
      if (key === "q") dropRef.current();
      if (key === "f") enterRef.current();
      if (key === "escape") setMenu((m) => !m);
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
        if (s.st > 1.2) { go("play"); session.landed = true; setPlaying(true); }
      }
      if (s.stage !== "play") return;

      let dx = inp.dx, dy = inp.dy;
      const kk = inp.keys;
      if (kk.has("a") || kk.has("arrowleft")) dx -= 1;
      if (kk.has("d") || kk.has("arrowright")) dx += 1;
      if (kk.has("w") || kk.has("arrowup")) dy -= 1;
      if (kk.has("s") || kk.has("arrowdown")) dy += 1;
      if (blockRef.current) dx = dy = 0;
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
      const act = (inp.act === 1 || kk.has("e") || kk.has(" ")) && !blockRef.current;
      if (!act) s.lock = false;
      // pickup: ambil item jatuh di dekat kaki (sekali tekan), jika tidak ada -> tambang (tahan)
      let drop = null, dbest = 18;
      for (const d of world.drops) { const dd = Math.hypot(d.x - s.px, d.y - s.py); if (dd < dbest) { dbest = dd; drop = d; } }
      if (act && drop && !s.lock) {
        s.lock = true;
        world.drops.splice(world.drops.indexOf(drop), 1);
        addRef.current(drop.type, drop.n);
      }
      s.mining = !!(act && near && !moving && !s.lock);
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

      const nr = Math.hypot(s.px - ROCK.x, s.py - ROCK.y) < 34;
      if (nr !== s.nr) { s.nr = nr; setNearRocket(nr); }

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
      if (ok(img.hud)) for (const d of world.drops) if (seen(d.x, d.y)) {
        L.push([d.y, () => {
          const bob = Math.round(Math.sin(s.t * 4 + d.x) * 1);
          ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(d.x - 5 - cx, d.y - 2 - cy, 10, 2);
          ctx.drawImage(img.hud, d.type * 16, 110, 16, 16, d.x - 8 - cx, d.y - 14 - cy + bob, 16, 16);
        }]);
      }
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
    const R = 17 * k, st = stick.current;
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

  /* --drop & masuk roket-- */

  const dropItem = () => {
    const t = S.current, it = inv[hot];
    if (t.stage !== "play" || blockRef.current || !it) return;
    setInv((p) => { const a = p.slice(), c = a[hot]; if (c) a[hot] = c.n > 1 ? { ...c, n: c.n - 1 } : null; return a; });
    const o = { d: [0, 10], u: [0, -10], l: [-12, 2], r: [12, 2] }[t.dir];
    const x = Math.round(t.px + o[0]), y = Math.round(t.py + o[1]);
    const ex = t.world.drops.find((d) => d.type === it.id && Math.hypot(d.x - x, d.y - y) < 8);
    if (ex) ex.n++; else t.world.drops.push({ type: it.id, x, y, n: 1 });
    t.lock = true;
    setToast({ text: `-1 ${ITEMS[it.id].name}`, id: Math.random() });
  };
  dropRef.current = dropItem;
  const enterRocket = () => {
    const t = S.current;
    if (t.stage !== "play" || !t.nr || blockRef.current) return;
    t.px = ROCK.x; t.py = ROCK.y + 16;
    onEnter();
  };
  enterRef.current = enterRocket;
  const leave = () => { session.landed = false; onExit(); };

  /* --tas-- */

  const tapBag = (i) => {
    if (pick === null) { if (inv[i]) setPick(i); return; }
    setInv((p) => { const a = p.slice(); [a[pick], a[i]] = [a[i], a[pick]]; return a; });
    setPick(null);
  };

  const hi = inv[hot];
  const fadeIn = back ? { duration: 0.5, delay: 0 } : { duration: 0.9, delay: 0.9 };
  const showEnter = nearRocket && playing && !bag && !menu;
  const menuOpt = (text, fn) => (
    <div className="menu-opt" style={{ width: 90 * k, height: 18 * k, display: "flex", alignItems: "center", justifyContent: "center", border: `${k}px solid #8a93b8`, background: "#2a2f55", cursor: "pointer" }} onClick={fn}>
      <PixelText text={text} size={0.5} />
    </div>
  );

  return (
    <div className="surface">
      <canvas ref={cv} width={w} height={h} />

      <motion.div className="surface-fade" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={fadeIn} />

      <motion.div style={{ position: "absolute", inset: 0, pointerEvents: playing ? "auto" : "none" }} initial={{ opacity: back ? 1 : 0 }} animate={{ opacity: playing ? 1 : 0 }} transition={{ duration: 0.6 }}>
        {/* menu (hamburger) + HP & O2 */}
        <div style={{ position: "absolute", left: 4 * k, top: 4 * k, cursor: "pointer" }} onClick={() => setMenu(true)}>
          <Art src={SURF.hud} w={20} h={20} sw={130} sh={150} ox={66} oy={34} k={k} />
        </div>
        <Bars hp={hud.hp} o2={hud.o2} k={k} style={{ left: 27 * k, top: 4 * k }} />

        {/* joystick */}
        <div
          style={{ position: "absolute", left: 4 * k, bottom: 4 * k, width: 64 * k, height: 64 * k, display: "flex", alignItems: "center", justifyContent: "center", touchAction: "none" }}
          onPointerDown={stickDown} onPointerMove={(e) => e.pointerId === stick.current.id && moveStick(e)} onPointerUp={stickUp} onPointerCancel={stickUp}
        >
          <Art src={SURF.hud} w={52} h={52} sw={130} sh={150} ox={0} oy={56} k={k} style={{ position: "absolute" }} />
          <Art src={SURF.hud} w={26} h={26} sw={130} sh={150} ox={54} oy={56} k={k} style={{ position: "absolute", transform: `translate(${knob.x}px, ${knob.y}px)` }} />
        </div>

        {/* masuk roket (muncul saat dekat roket) */}
        <button
          className="enter-btn"
          style={{ position: "absolute", right: 8 * k, bottom: 40 * k, opacity: showEnter ? 1 : 0, pointerEvents: showEnter ? "auto" : "none", transition: "opacity .25s" }}
          onClick={enterRocket}
        >
          <Art src={SURF.enter} w={96} h={15} sw={96} sh={30} k={k} />
        </button>

        {/* pickup & drop */}
        <div style={{ position: "absolute", right: 8 * k, bottom: 12 * k, display: "flex", gap: 2 * k, touchAction: "none" }}>
          <div
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); actSet(1); }}
            onPointerUp={() => actSet(0)} onPointerCancel={() => actSet(0)}
          >
            <Art src={SURF.hud} w={24} h={24} sw={130} sh={150} ox={btn === 1 ? 106 : 82} oy={56} k={k} />
          </div>
          <div
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setBtn(2); dropItem(); }}
            onPointerUp={() => setBtn(0)} onPointerCancel={() => setBtn(0)}
          >
            <Art src={SURF.hud} w={24} h={24} sw={130} sh={150} ox={btn === 2 ? 106 : 82} oy={82} k={k} />
          </div>
        </div>

        {/* hotbar + tas */}
        <div style={{ position: "absolute", left: "50%", marginLeft: -66 * k, bottom: 4 * k, display: "flex", gap: 2 * k, alignItems: "flex-end" }}>
          {Array.from({ length: 5 }, (_, i) => <Slot key={i} item={inv[i]} sel={hot === i} k={k} onClick={() => setHot(i)} />)}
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
                {inv.map((it, i) => <Slot key={i} item={it} sel={pick === i} k={k} onClick={() => tapBag(i)} />)}
              </div>
            </div>
          </div>
        )}

        {menu && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(5,6,13,0.6)" }} onClick={() => setMenu(false)}>
            <div onClick={(e) => e.stopPropagation()} style={{ background: "#161a33", border: `${2 * k}px solid #8a93b8`, padding: 6 * k, display: "flex", flexDirection: "column", gap: 4 * k, alignItems: "center" }}>
              <PixelText text="MENU" size={0.6} tone="gold" />
              {menuOpt("LANJUT", () => setMenu(false))}
              {menuOpt("KE ORBIT", leave)}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
