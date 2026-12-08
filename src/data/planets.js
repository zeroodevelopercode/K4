/* --planetData-- */

const base = `${import.meta.env.BASE_URL}assets/`;

// size = lebar gambar sebagai pecahan lebar kolom
export const planets = [
  { name: "mercury", label: "MERCURY", src: base + "planets/mercury.png", size: 0.5 },
  { name: "venus", label: "VENUS", src: base + "planets/venus.png", size: 0.62 },
  { name: "earth", label: "EARTH", src: base + "planets/earth.png", size: 0.66 },
  { name: "mars", label: "MARS", src: base + "planets/mars.png", size: 0.55 },
  { name: "saturn", label: "SATURN", src: base + "planets/saturn.png", size: 0.9 },
  { name: "uranus", label: "URANUS", src: base + "planets/uranus.png", size: 0.72 },
];

export const planetUrls = planets.map((p) => p.src);
export const uiUrls = [
  base + "ui/font-glyphs.png",
  base + "ui/font-glyphs-gold.png",
  base + "ui/button-normal.png",
  base + "ui/button-primary.png",
  base + "ui/panel-frame.png",
  base + "ui/ui-icons.png",
];
