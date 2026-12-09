/* --preloadImages-- */

// Muat gambar, laporkan progres nyata 0..1
export function preloadImages(urls, onProgress = () => {}) {
  let done = 0;
  return Promise.all(
    urls.map(
      (src) =>
        new Promise((res) => {
          const img = new Image();
          img.onload = img.onerror = () => { onProgress(++done / urls.length); res(); };
          img.src = src;
        })
    )
  );
}
