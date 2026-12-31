/** Longest side in pixels: small print on a photographed A4 page stays readable. */
const MAX_SIDE = 2200;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_ACCEPT = PHOTO_TYPES.join(",");
export const FILE_ACCEPT = `application/pdf,${PHOTO_ACCEPT}`;

export const MAX_FILE_SIZE = 5 * 1024 * 1024;

/** All new files of one save together. Next.js and the CRM refuse much more than this. */
export const MAX_TOTAL_SIZE = 10 * 1024 * 1024;

export function formatFileSize(bytes: number) {
  const kb = Math.max(1, Math.round(bytes / 1024));
  return kb < 1000 ? `${kb} KB` : `${Number((bytes / 1024 / 1024).toFixed(1))} MB`;
}

const describeTypes = (accept: string) =>
  accept.includes("pdf") ? "a PDF or an image (JPG, PNG or WebP)" : "an image (JPG, PNG or WebP)";

/** Why this file can't be used. `accept` is a list of types, such as "image/jpeg,application/pdf". */
export function fileProblem(file: { size: number; type: string }, accept: string, maxSize = MAX_FILE_SIZE) {
  if (!file.type || !accept.split(",").includes(file.type)) return `Choose ${describeTypes(accept)}.`;
  if (file.size === 0) return "This file is empty.";
  if (file.size > maxSize) return `The file can't be larger than ${formatFileSize(maxSize)}.`;
}

export function totalProblem(files: { size: number }[]) {
  if (files.reduce((sum, file) => sum + file.size, 0) > MAX_TOTAL_SIZE) {
    return `The new files can't be larger than ${formatFileSize(MAX_TOTAL_SIZE)} together.`;
  }
}

export const isPhoto = (file: { name: string; type: string }) =>
  PHOTO_TYPES.includes(file.type) || /\.hei[cf]$/i.test(file.name);

/** How a file can be shown. The address is used when the type isn't known. */
export function fileKind({ url, type }: { url: string; type?: string }): "photo" | "pdf" | "other" {
  const path = url.split(/[?#]/)[0];
  if (type ? type.startsWith("image/") : /\.(jpe?g|png|webp|gif)$/i.test(path)) return "photo";
  if (type ? type === "application/pdf" : /\.pdf$/i.test(path)) return "pdf";
  return "other";
}

export function fitInside(width: number, height: number, maxSide = MAX_SIDE) {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/**
 * Makes a photo smaller in the browser and saves it as JPG, which also drops hidden data such as the
 * place it was taken. Keeps the original when that is smaller. Throws when the browser can't read it.
 */
export async function shrinkPhoto(photo: File): Promise<File> {
  const bitmap = await createImageBitmap(photo);
  const { width, height } = fitInside(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  // JPEG has no transparency
  context.fillStyle = "white";
  context.fillRect(0, 0, width, height);
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const jpeg = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.8));
  if (!jpeg) throw new Error("The photo could not be saved");
  if (jpeg.size >= photo.size && PHOTO_TYPES.includes(photo.type)) return photo;
  return new File([jpeg], `${photo.name.replace(/\.[^.]*$/, "")}.jpg`, { type: "image/jpeg" });
}
