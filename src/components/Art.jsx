/* --Art-- */

// Tampilkan potongan asset pixel dengan skala bulat k.
// ox/oy = offset asli (pixel) di sheet; ox boleh dikosongkan agar bisa diganti lewat CSS (hover)
export default function Art({ src, w, h, sw, sh, k, ox, oy = 0, className = "", style }) {
  const v = {
    width: w * k, height: h * k,
    backgroundImage: `url(${src})`, backgroundSize: `${sw * k}px ${sh * k}px`,
    "--k": k, "--oy": oy, ...style,
  };
  if (ox !== undefined) v["--ox"] = ox;
  return <div className={`art ${className}`} style={v} />;
}
