/* --surfaceData-- */

const sp = `${import.meta.env.BASE_URL}assets/sprites/`;
const ui = `${import.meta.env.BASE_URL}assets/ui/`;

// Semua sheet 130x150 (tile/ikon 16x16, astronot 16x24, lander per frame 130x150)
export const SURF = {
  lander: sp + "lander.png", // 6 frame: 0-1 turun (api), 2 mendarat, 3 pintu buka, 4-5 debu
  astro: sp + "astro.png",   // 16x24: baris 0-1 jalan (4 arah), baris 2 menambang
  tiles: sp + "tiles.png",   // tanah, kawah S/M/L, batu, 5 sumber daya
  hud: ui + "hud.png",       // bar, slot, tas, menu, joystick, tombol pickup/drop, ikon item (y=110)
  enter: ui + "enter.png",   // 96x30 tombol MASUK ROKET
  cabin: ui + "cabin.png",   // jendela, loker gudang, pintu, konsol (interior roket)
  wall: ui + "cabin_wall.png",   // ubin 16x16
  floor: ui + "cabin_floor.png", // ubin 16x16
};
export const surfaceUrls = Object.values(SURF);

// Sumber daya yang memang ada di Merkurius (urutan = kolom ikon/tile)
export const ITEMS = [
  { id: "iron", name: "BESI" },
  { id: "sulfur", name: "BELERANG" },
  { id: "graphite", name: "GRAFIT" },
  { id: "ice", name: "ES AIR" },       // di kawah yang selalu gelap
  { id: "magnesium", name: "MAGNESIUM" },
];
