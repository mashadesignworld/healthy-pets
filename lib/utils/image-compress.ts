/** Resizes and compresses a photo in the browser before upload (phone photos are often 5 to 10 MB). */
const MAX_BYTES = 5 * 1024 * 1024;

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

export async function compressImage(file: File, maxSide = 1600, quality = 0.82): Promise<{ blob: Blob; ext: "webp" | "jpg" }> {
  if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) throw new Error("Use a JPG, PNG, WebP or AVIF image.");
  let bitmap: ImageBitmap;
  try { bitmap = await createImageBitmap(file); } catch { throw new Error("This image could not be read. Try saving it as a JPG."); }

  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale)), h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not process this image.");
  ctx.drawImage(bitmap, 0, 0, w, h);

  let blob = await toBlob(canvas, "image/webp", quality);
  let ext: "webp" | "jpg" = "webp";
  if (!blob || blob.type !== "image/webp") {            // very old browsers: JPEG with a white background
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
    blob = await toBlob(canvas, "image/jpeg", quality);
    ext = "jpg";
  }
  bitmap.close();
  if (!blob) throw new Error("Your browser could not process this image.");
  if (blob.size > MAX_BYTES) throw new Error("This image is still too large after compression (max 5 MB).");
  return { blob, ext };
}
