/* --planetData-- */

const base = `${import.meta.env.BASE_URL}assets/planets/`;

// size = lebar gambar sebagai pecahan lebar kolom
export const planets = [
  { name: "mercury", label: "MERCURY", src: base + "mercury.png", size: 0.5 },
  { name: "venus",   label: "VENUS",   src: base + "venus.png",   size: 0.62 },
  { name: "earth",   label: "EARTH",   src: base + "earth.png",   size: 0.66 },
  { name: "mars",    label: "MARS",    src: base + "mars.png",    size: 0.55 },
  { name: "saturn",  label: "SATURN",  src: base + "saturn.png",  size: 0.9 },
  { name: "uranus",  label: "URANUS",  src: base + "uranus.png",  size: 0.72 },
];

export const planetUrls = planets.map((p) => p.src);
