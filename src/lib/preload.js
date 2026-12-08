/* --preloadAssets-- */

// Muat semua gambar + font, laporkan progres 0..1
export function preloadAssets(urls, onProgress) {
  const fonts = document.fonts ? document.fonts.load('16px "Press Start 2P"').catch(() => {}) : Promise.resolve();
  const total = urls.length + 1;
  let done = 0;
  const tick = () => onProgress(++done / total);

  const imgs = urls.map(
    (src) =>
      new Promise((res) => {
        const img = new Image();
        img.onload = img.onerror = () => { tick(); res(); };
        img.src = src;
      })
  );
  return Promise.all([...imgs, fonts.then(tick)]);
}
