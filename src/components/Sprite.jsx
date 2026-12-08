/* --Sprite-- */

// Gambar pixel dari grid teks -> SVG. Ukuran 1 pixel = var(--px)
export default function Sprite({ rows, palette, className }) {
  const h = rows.length, w = rows[0].length;
  const rects = [];
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (palette[c]) rects.push(<rect key={`${x}-${y}`} x={x} y={y} width="1.03" height="1.03" fill={palette[c]} />);
    })
  );
  return (
    <svg
      className={className}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      style={{ width: `calc(${w} * var(--px))`, height: `calc(${h} * var(--px))`, display: "block" }}
    >
      {rects}
    </svg>
  );
}
