import { uploadCmsImage } from '../license';
import type { Pic } from './types';

// Pictures are made ready in the browser before they are sent: turned upright, shrunk to at most 2000 px on the long side, saved as WebP (or JPEG / PNG where
// the browser cannot write WebP). This keeps pages fast, and it also removes the hidden data phones put in photos (such as the GPS place).
const MAX_SIDE = 2000, MAX_BYTES = 6 * 1048576;
const toBlob = (cv: HTMLCanvasElement, type: string, q?: number) => new Promise<Blob | null>((ok) => cv.toBlob((b) => ok(b), type, q));

export async function prepare(file: File): Promise<Blob> {
  if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|gif)$/i.test(file.name)) throw new Error(`“${file.name}” is not a picture. Use JPG, PNG, WebP or GIF.`);
  if (file.type === 'image/gif') { if (file.size > MAX_BYTES) throw new Error(`“${file.name}” is too large (GIF up to 6 MB).`); return file; } // a GIF may be animated: keep it as it is
  let out: Blob = file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions);
    const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height)), w = Math.max(1, Math.round(bmp.width * k)), h = Math.max(1, Math.round(bmp.height * k));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    if (g) {
      g.drawImage(bmp, 0, 0, w, h);
      let b = await toBlob(cv, 'image/webp', 0.88);
      if (!b || b.type !== 'image/webp') { // Safari cannot write WebP
        b = file.type === 'image/png' ? await toBlob(cv, 'image/png') : null;
        if (!b || b.size > 2.5 * 1048576) { g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); b = await toBlob(cv, 'image/jpeg', 0.9); }
      }
      if (b && (k < 1 || b.size < file.size)) out = b; // never make a small picture bigger
    }
    bmp.close();
  } catch { /* the browser cannot read this file (for example HEIC): send it as it is, the server says what it can not use */ }
  if (out.size > MAX_BYTES) throw new Error(`“${file.name}” is still larger than 6 MB after making it smaller. Use a smaller picture.`);
  return out;
}

// Uploads several files, two at a time. `progress(done, total)` is called as they finish. A file that fails is reported in `errors`; the others still arrive.
export async function uploadAll(token: string, files: File[], progress?: (done: number, total: number) => void): Promise<{ pics: Pic[]; errors: string[] }> {
  const list = files.filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|heic)$/i.test(f.name));
  const pics: (Pic | null)[] = list.map(() => null), errors: string[] = []; let next = 0, done = 0;
  const worker = async () => {
    while (next < list.length) {
      const i = next++, f = list[i];
      try { const u = await uploadCmsImage(token, await prepare(f)); pics[i] = { img: u.id, alt: '', caption: '', w: u.w, h: u.h }; }
      catch (e: any) { errors.push(e?.message || `“${f.name}” could not be uploaded.`); }
      progress?.(++done, list.length);
    }
  };
  progress?.(0, list.length);
  await Promise.all([worker(), worker()]);
  if (files.length > list.length) errors.push(`${files.length - list.length} file(s) were skipped: only pictures can be added.`);
  return { pics: pics.filter(Boolean) as Pic[], errors };
}
