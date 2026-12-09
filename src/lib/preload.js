/* --preloadImages-- */

// Muat gambar + font, selesai saat semuanya siap
export function preloadImages(urls) {
  const font = document.fonts ? document.fonts.load('16px "Pixelify Sans"').catch(() => {}) : Promise.resolve();
  const imgs = urls.map(
    (src) =>
      new Promise((res) => {
        const img = new Image();
        img.onload = img.onerror = () => res();
        img.src = src;
      })
  );
  return Promise.all([font, ...imgs]);
}
