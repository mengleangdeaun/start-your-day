import { jpegToPdf } from "@/lib/photo-to-pdf";

export interface LoginEmployee {
  full_name: string;
  employee_id: string;
}

// An A4 page in CSS pixels, drawn at 300 dots per inch. The same page as in the CRM.
const width = 794;
const height = 1123;
const scale = 300 / 96;

// Paper has no dark mode, so these are not the colours of the page
const red = "#DC2626";
const ink = "#111827";
const grey = "#6B7280";
const line = "#E5E7EB";
const soft = "#F3F4F6";
const softRed = "#FEF2F2";

const newCanvas = (canvasWidth: number, canvasHeight: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(canvasWidth);
  canvas.height = Math.round(canvasHeight);
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "white";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, pen };
};

/** The QR code that signs an employee in, with a white edge that phone cameras need */
export async function drawLoginQr(link: string) {
  // It needs a browser, so the server must not load it
  const { default: QRCodeStyling } = await import("qr-code-styling");
  const size = 1200;
  const edge = 80;
  const qr = new QRCodeStyling({
    width: size,
    height: size,
    data: link,
    // The link is long. A higher level makes the dots too small for some phones.
    qrOptions: { errorCorrectionLevel: "M" },
  });
  const { canvas, pen } = newCanvas(size + edge * 2, size + edge * 2);
  pen.drawImage(await createImageBitmap((await qr.getRawData("png")) as Blob), edge, edge);
  return canvas;
}

/** An A4 page to print or send to the employee, as a PDF */
export async function makeLoginPdf({ full_name, employee_id }: LoginEmployee, link: string) {
  const family = getComputedStyle(document.body).fontFamily;
  const [qr] = await Promise.all([
    drawLoginQr(link),
    ...[400, 700].map((weight) => document.fonts.load(`${weight} 32px ${family}`, `Login ${full_name}`)),
  ]);

  const { canvas, pen } = newCanvas(width * scale, height * scale);
  pen.scale(scale, scale);

  const middle = width / 2;
  const left = 48;
  const right = width - left;
  const write = (text: string, x: number, y: number, size: number, colour: string, weight = 400) => {
    pen.font = `${weight} ${size}px ${family}`;
    pen.fillStyle = colour;
    // Long names are made narrower to stay on the paper
    pen.fillText(text, x, y, right - left);
  };
  const box = (y: number, boxHeight: number, colour: string) => {
    pen.fillStyle = colour;
    pen.beginPath();
    pen.roundRect(left, y, right - left, boxHeight, 12);
    pen.fill();
  };

  write("Login QR Code", left, 84, 30, ink, 700);
  pen.textAlign = "right";
  write("Made on", right, 64, 11, grey);
  write(new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }), right, 84, 14, grey, 700);
  pen.fillStyle = red;
  pen.fillRect(left, 100, right - left, 2);

  pen.textAlign = "center";
  write(full_name, middle, 162, 26, ink, 700);
  write(`ID: ${employee_id}`, middle, 190, 16, grey);

  pen.strokeStyle = line;
  pen.strokeRect(middle - 210, 222, 420, 420);
  pen.drawImage(qr, middle - 209, 223, 418, 418);
  write("Scan this QR code with your phone camera", middle, 684, 16, ink, 700);
  write("You will be signed in automatically.", middle, 708, 15, grey);

  box(748, 152, soft);
  pen.textAlign = "left";
  write("Add the app to your home screen", left + 28, 788, 17, ink, 700);
  const steps = [
    ["Android:", "Open the browser menu (three dots) and tap “Install app” or “Add to Home screen”."],
    ["iPhone:", "Tap the Share button, then “Add to Home Screen”."],
  ];
  steps.forEach(([phone, step], index) => {
    write(phone, left + 28, 824 + index * 32, 14, ink, 700);
    write(step, left + 100, 824 + index * 32, 14, grey);
  });

  box(928, 52, softRed);
  pen.textAlign = "center";
  write("Keep this page safe. Anyone who scans the code can sign in as you.", middle, 960, 14, red, 700);
  write(`© ${new Date().getFullYear()} SCC Group`, middle, height - 48, 11, grey);

  const jpeg = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
  if (!jpeg) throw new Error("Failed to make the PDF");
  return jpegToPdf(new Uint8Array(await jpeg.arrayBuffer()), canvas.width, canvas.height);
}

export const loginFileName = ({ full_name, employee_id }: LoginEmployee, type: "png" | "pdf") =>
  `Login ${employee_id} ${full_name}.${type}`;
