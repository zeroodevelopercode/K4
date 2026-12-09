/* --uiData-- */

const base = `${import.meta.env.BASE_URL}assets/ui/`;

export const UI = {
  menu: base + "menu.png",             // 130x150, 4 tombol
  menuHover: base + "menu_hover.png",  // 4 frame 130x150 (tombol menyala)
  title: base + "title.png",           // 130x30
  names: base + "names.png",           // 2 kolom (redup / terang) x 7 baris
  back: base + "back.png",
  head: base + "head.png",
  rotate: base + "rotate.png",
  land: base + "land.png",             // 130x30: tombol MENDARAT (normal / hover)
};
export const uiUrls = Object.values(UI);

// Posisi tombol di menu.png (pixel asli)
export const BTN = { x: 12, w: 106, h: 22, top: 19, pitch: 28 };
export const BUTTONS = ["PLAY", "MULTIPLAYER", "SETTING", "MARKETPLACE"];

// Lebar plat nama (pixel asli) di names.png
export const PLATE_W = { MERCURY: 51, VENUS: 39, EARTH: 39, MARS: 33, SATURN: 45, URANUS: 45, PLUTO: 39 };
export const BACK_W = 42;
