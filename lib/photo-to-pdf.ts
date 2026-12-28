/** Longest side in pixels: small print on a photographed A4 page stays readable. */
const MAX_SIDE = 2200;

/** A PDF of one page that shows one JPEG. */
export function jpegToPdf(jpeg: Uint8Array<ArrayBuffer>, width: number, height: number): Blob {
  // The longest side becomes the height of an A4 page
  const scale = 842 / Math.max(width, height);
  const w = (width * scale).toFixed(2);
  const h = (height * scale).toFixed(2);
  const draw = `q ${w} 0 0 ${h} 0 0 cm /Photo Do Q`;

  const parts: (string | Uint8Array<ArrayBuffer>)[] = ["%PDF-1.4\n"];
  const offsets: number[] = [];
  const size = () => parts.reduce((total, part) => total + part.length, 0);
  const add = (...body: (string | Uint8Array<ArrayBuffer>)[]) => {
    offsets.push(size());
    parts.push(`${offsets.length} 0 obj\n`, ...body, "\nendobj\n");
  };

  add("<< /Type /Catalog /Pages 2 0 R >>");
  add("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  add(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Contents 4 0 R /Resources << /XObject << /Photo 5 0 R >> >> >>`,
  );
  add(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
  add(
    `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
    jpeg,
    "\nendstream",
  );

  const xref = size();
  parts.push(
    `xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n`,
    ...offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`),
    `trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
  );
  return new Blob(parts, { type: "application/pdf" });
}

/**
 * Makes a photo smaller in the browser and saves it as a PDF, because the CRM only takes PDF and Word
 * files for a CV. Throws when the browser can't read the photo.
 */
export async function photoToPdf(photo: File): Promise<File> {
  const bitmap = await createImageBitmap(photo);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));

  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  // JPEG has no transparency
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const jpeg = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.8));
  if (!jpeg) throw new Error("The photo could not be saved");

  const pdf = jpegToPdf(new Uint8Array(await jpeg.arrayBuffer()), canvas.width, canvas.height);
  return new File([pdf], `${photo.name.replace(/\.[^.]*$/, "")}.pdf`, { type: "application/pdf" });
}
