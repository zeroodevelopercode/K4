export const TILE = 32;
export const world = [
  "################################",
  "#gggggggggggggggggggggggggggggg#",
  "#ggggttggggggggggggggggggttgggg#",
  "#ggggttggggggggggggggggggttgggg#",
  "#gggggggggggggggggggggggggggggg#",
  "#gggggggggggggggggggggggggggggg#",
  "#gggggggggggggggggggggggggggggg#",
  "#gggggggggggggggggggggggggggggg#",
  "#gggggggggggggggggggggggggggggg#",
  "#gggggggggggggggggggggggggggggg#",
  "#gggggggggggggggggggggggggggggg#",
  "#gggggggggggggggggggggggggggggg#",
  "#gggggggggggggggggggggggggggggg#",
  "#gggggggggggggggggggggggggggggg#",
  "#gggggggggggggggggggggggggggggg#",
  "################################"
];
export function solidAt(px, py) {
  const x = Math.floor(px / TILE), y = Math.floor(py / TILE);
  const tile = world[y]?.[x] ?? "#";
  return tile === "#" || tile === "t";
}