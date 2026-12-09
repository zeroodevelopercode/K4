/* --planetData-- */

const base = `${import.meta.env.BASE_URL}assets/sprites/`;

// Semua sprite 130x150, 32 frame putar (sheet horizontal)
export const FRAME_W = 130;
export const FRAME_H = 150;
export const FRAMES = 32;
export const ROCKET = base + "rocket.png"; // 24 arah x 2 frame api

export const planets = [
  { name: "mercury", label: "MERCURY", src: base + "mercury.png", spin: 36 },
  { name: "venus",   label: "VENUS",   src: base + "venus.png",   spin: 48 },
  { name: "earth",   label: "EARTH",   src: base + "earth.png",   spin: 16 },
  { name: "mars",    label: "MARS",    src: base + "mars.png",    spin: 30 },
  { name: "saturn",  label: "SATURN",  src: base + "saturn.png",  spin: 34 },
  { name: "uranus",  label: "URANUS",  src: base + "uranus.png",  spin: 40 },
  { name: "pluto",   label: "PLUTO",   src: base + "pluto.png",   spin: 44 },
];

export const EARTH = 2;
