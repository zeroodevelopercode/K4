/* --mercuryWorld-- */

export const TS = 16, MW = 80, MH = 80;
export const WW = MW * TS, WH = MH * TS;
export const ROCK = { x: WW / 2, y: WH / 2 }; // titik tapak roket

// kawah: ukuran sprite, daya lambat
const CR = { s: { s: 16, slow: 0.88 }, m: { s: 32, slow: 0.7 }, l: { s: 48, slow: 0.5 } };

function rng(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function genWorld(seed = 1337) {
  const r = rng(seed);
  const ground = new Uint8Array(MW * MH);
  for (let i = 0; i < ground.length; i++) ground[i] = r() < 0.7 ? (r() * 4) | 0 : 4 + ((r() * 4) | 0);

  const craters = [];
  const inBounds = (x, y, m) => x > m && y > m && x < WW - m && y < WH - m;
  const placeCr = (kind, n) => {
    const { s, slow } = CR[kind];
    for (let c = 0, t = 0; c < n && t < 600; t++) {
      const x = r() * WW, y = r() * WH;
      if (!inBounds(x, y, s) || Math.hypot(x - ROCK.x, y - ROCK.y) < s / 2 + 70) continue;
      if (craters.some((o) => Math.hypot(o.x - x, o.y - y) < o.s / 2 + s / 2 + 10)) continue;
      craters.push({ kind, x: Math.round(x), y: Math.round(y), s, r: s / 2 - 2, slow });
      c++;
    }
  };
  placeCr("l", 7); placeCr("m", 16); placeCr("s", 44);

  const nodes = [];
  const clear = (x, y, gap) =>
    inBounds(x, y, 14) &&
    Math.hypot(x - ROCK.x, y - ROCK.y) > 50 &&
    craters.every((c) => Math.hypot(c.x - x, c.y - y) > c.r + 10) &&
    nodes.every((n) => Math.hypot(n.x - x, n.y - y) > gap);

  const big = craters.filter((c) => c.kind !== "s");
  // es air: di tepi kawah besar/sedang
  for (let i = 0, t = 0; i < 12 && t < 300; t++) {
    const c = big[(r() * big.length) | 0], a = r() * Math.PI * 2, d = c.s / 2 + 7;
    const x = Math.round(c.x + Math.cos(a) * d), y = Math.round(c.y + Math.sin(a) * d * 0.9);
    const ok = inBounds(x, y, 14) && Math.hypot(x - ROCK.x, y - ROCK.y) > 50 && nodes.every((n) => Math.hypot(n.x - x, n.y - y) > 16);
    if (ok) { nodes.push({ type: 3, x, y, hp: 1, alive: true }); i++; }
  }
  // besi, belerang, grafit, magnesium: tersebar di tanah
  [[0, 18], [1, 12], [2, 12], [4, 12]].forEach(([type, n]) => {
    for (let i = 0, t = 0; i < n && t < 400; t++) {
      const x = Math.round(r() * WW), y = Math.round(r() * WH);
      if (clear(x, y, 22)) { nodes.push({ type, x, y, hp: 1, alive: true }); i++; }
    }
  });

  // batu hiasan
  const decor = [];
  for (let i = 0, t = 0; i < 80 && t < 400; t++) {
    const x = Math.round(r() * WW), y = Math.round(r() * WH);
    if (clear(x, y, 6)) decor.push({ v: r() < 0.5 ? 0 : 1, x, y });
    i = decor.length;
  }
  return { ground, craters, nodes, decor };
}

// pengali kecepatan di posisi (x,y): masuk kawah = lebih lambat
export function slowAt(world, x, y) {
  let m = 1;
  for (const c of world.craters) {
    if (Math.hypot(x - c.x, (y - c.y) * 1.1) < c.r && c.slow < m) m = c.slow;
  }
  return m;
}
