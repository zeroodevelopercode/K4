/* --preloadAssets-- */

// Preload seluruh sprite image agar UI dan planet siap sebelum transisi.
export function preloadAssets(urls, onProgress = () => {}) {
  const total = urls.length || 1;
  let done = 0;
  const tick = () => onProgress(++done / total);
  const imgs = urls.map((src) => new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => { tick(); resolve(); };
    img.src = src;
  }));
  return Promise.all(imgs);
}
