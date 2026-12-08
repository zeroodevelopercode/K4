/* --pixelEase-- */

// Easing bertahap: gerakan "patah-patah" ala pixel tapi tetap halus
export const pixelEase = (n = 24) => (t) => Math.min(1, Math.floor(t * n) / (n - 1));

export const PIXEL = pixelEase(24);
