"use client";
import { CLIENT_TARGET_BYTES } from "./validation";

export interface PreparedPhoto {
  blob: Blob;
  url: string; // object URL for previews — revoke when done
  width: number;
  height: number;
}

/**
 * Resize a photo in the browser to at most `maxSide` px and re-encode as JPEG.
 * Keeps uploads small and fast, strips EXIF metadata (incl. GPS), and fixes orientation.
 */
export async function preparePhoto(source: Blob, maxSide = 1600): Promise<PreparedPhoto> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(source, { imageOrientation: "from-image" });
  } catch {
    throw new Error("We couldn't open that image. It may be damaged or in an unsupported format.");
  }
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser couldn't process this image.");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  let quality = 0.86;
  let blob = await toBlob(canvas, quality);
  while (blob.size > CLIENT_TARGET_BYTES && quality > 0.5) {
    quality -= 0.12;
    blob = await toBlob(canvas, quality);
  }
  return { blob, url: URL.createObjectURL(blob), width, height };
}

function toBlob(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't encode image."))), "image/jpeg", quality),
  );
}
