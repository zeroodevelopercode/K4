/* --planetData-- */

const base = `${import.meta.env.BASE_URL}assets/planets/`;

// size = lebar tampilan (pecahan dari radius layar), orbit = jarak dari matahari
export const planets = [
  { name: "mercury", src: base + "mercury.png", size: 0.07, orbit: 0.30, angle: 20,  period: 40 },
  { name: "venus",   src: base + "venus.png",   size: 0.09, orbit: 0.42, angle: 140, period: 60 },
  { name: "earth",   src: base + "earth.png",   size: 0.10, orbit: 0.54, angle: 260, period: 80 },
  { name: "mars",    src: base + "mars.png",    size: 0.08, orbit: 0.66, angle: 70,  period: 100 },
  { name: "saturn",  src: base + "saturn.png",  size: 0.22, orbit: 0.78, angle: 200, period: 130 },
  { name: "uranus",  src: base + "uranus.png",  size: 0.12, orbit: 0.90, angle: 320, period: 160 },
];

export const planetUrls = planets.map((p) => p.src);
