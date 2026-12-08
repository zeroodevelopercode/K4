/* --enterFullscreen-- */

// Harus dipanggil dari tap/klik pengguna (aturan browser)
export async function enterFullscreen() {
  const el = document.documentElement;
  try {
    if (!document.fullscreenElement) {
      if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: "hide" });
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    }
  } catch {}
  try {
    await window.screen.orientation?.lock?.("landscape");
  } catch {}
}
