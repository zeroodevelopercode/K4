import { useStage } from "../lib/stage.js";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-:.!?/";
const COLUMNS = 8;
const CELL_W = 8;
const CELL_H = 10;

export default function PixelText({ text = "", size = 1, tone = "light", className = "" }) {
  const { u } = useStage();
  const chars = String(text).toUpperCase().split("");
  return (
    <span className={`pixel-text ${className}`} aria-label={text} role="img" style={{ "--text-scale": size }}>
      {chars.map((char, index) => {
        if (char === " ") return <span className="pixel-space" key={`${index}-space`} style={{ width: `${5 * u * size}px`, height: `${CELL_H * u * size}px` }} />;
        const glyphIndex = Math.max(0, GLYPHS.indexOf(char));
        const col = glyphIndex % COLUMNS;
        const row = Math.floor(glyphIndex / COLUMNS);
        return (
          <span
            className={`pixel-glyph ${tone === "gold" ? "gold" : "light"}`}
            key={`${char}-${index}`}
            style={{ width: `${CELL_W * u * size}px`, height: `${CELL_H * u * size}px`, backgroundSize: `${COLUMNS * CELL_W * u * size}px ${6 * CELL_H * u * size}px`, backgroundPosition: `${-col * CELL_W * u * size}px ${-row * CELL_H * u * size}px` }}
            aria-hidden="true"
          />
        );
      })}
    </span>
  );
}
