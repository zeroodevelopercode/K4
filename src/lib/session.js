/* --session-- */

// Data sementara (hilang saat halaman di-refresh): tas, gudang roket, dunia, posisi
export const SLOTS = 20, STORE = 30;
export const session = {
  inv: Array(SLOTS).fill(null),
  store: Array(STORE).fill(null),
  hot: 0, hp: 100, o2: 100,
  world: null, landed: false, px: 0, py: 0,
};

// tambah item ke array slot (tumpuk maks 64). Mengembalikan array baru + sisa
export function addStack(arr, id, n) {
  const a = arr.slice();
  let left = n;
  for (let i = 0; i < a.length && left > 0; i++)
    if (a[i] && a[i].id === id && a[i].n < 64) { const t = Math.min(64 - a[i].n, left); a[i] = { ...a[i], n: a[i].n + t }; left -= t; }
  for (let i = 0; i < a.length && left > 0; i++)
    if (!a[i]) { const t = Math.min(64, left); a[i] = { id, n: t }; left -= t; }
  return { a, left };
}

// pindahkan 1 tumpukan dari from[i] ke to
export function moveStack(from, i, to) {
  const it = from[i];
  if (!it) return null;
  const { a, left } = addStack(to, it.id, it.n);
  if (left === it.n) return null; // penuh
  const f = from.slice();
  f[i] = left > 0 ? { id: it.id, n: left } : null;
  return { from: f, to: a };
}
