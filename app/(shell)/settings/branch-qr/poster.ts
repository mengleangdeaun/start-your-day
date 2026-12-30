export interface PosterBranch {
  name: string;
  code: string;
}

// An A4 page in CSS pixels, drawn at 300 dots per inch. The same poster as in the CRM.
const width = 794;
const height = 1123;
const scale = 300 / 96;

// Paper has no dark mode, so these are not the colours of the page
const red = "#DC2626";
const lightRed = "#EF4444";
const ink = "#111827";
const grey = "#6B7280";
const line = "#D1D5DB";

async function drawQr(code: string) {
  // It needs a browser, so the server must not load it
  const { default: QRCodeStyling } = await import("qr-code-styling");
  const size = 400 * scale;
  const qr = new QRCodeStyling({
    width: size,
    height: size,
    // The employee app reads the branch code and nothing else
    data: code,
    qrOptions: { errorCorrectionLevel: "H" },
    dotsOptions: { type: "rounded", color: red },
    cornersSquareOptions: { type: "extra-rounded", color: red },
    cornersDotOptions: { type: "dot", color: red },
    backgroundOptions: { color: "#FFFFFF" },
  });
  return createImageBitmap((await qr.getRawData("png")) as Blob);
}

/** The wall poster of a branch as a PNG address, for the page, the printer and the download */
export async function drawPoster({ name, code }: PosterBranch) {
  const family = getComputedStyle(document.body).fontFamily;
  const mono = "'Courier New', monospace";
  const [qr] = await Promise.all([
    drawQr(code),
    ...[500, 700, 800].map((weight) => document.fonts.load(`${weight} 32px ${family}`, `ស្កេន ${name}`)),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const pen = canvas.getContext("2d")!;
  pen.scale(scale, scale);
  pen.fillStyle = "white";
  pen.fillRect(0, 0, width, height);

  const middle = width / 2;
  const fade = (from: string, to: string, left = 0, right = width) => {
    const colours = pen.createLinearGradient(left, 0, right, 0);
    colours.addColorStop(0, from);
    colours.addColorStop(1, to);
    return colours;
  };
  const write = (text: string, y: number, font: string, colour: string, spacing = 0) => {
    pen.font = font;
    pen.fillStyle = colour;
    pen.letterSpacing = `${spacing}px`;
    // Long names are made narrower to stay on the paper
    pen.fillText(text, middle, y, width - 120);
  };

  pen.fillStyle = fade(red, lightRed);
  pen.fillRect(0, 0, width, 12);

  // A red block with a white oval over its top edge. First, because the oval reaches up to the branch code.
  pen.fillStyle = fade(lightRed, red);
  pen.fillRect(0, height - 250, width, 250);
  pen.fillStyle = "white";
  pen.beginPath();
  pen.ellipse(middle, height - 240, width * 0.55, 90, 0, 0, Math.PI * 2);
  pen.fill();

  pen.textAlign = "center";
  write("ស្កេនវត្តមាន", 132, `800 56px ${family}`, ink);
  write("ATTENDANCE SYSTEM", 182, `500 14px ${family}`, grey, 0.7);
  pen.fillStyle = fade(red, lightRed, middle - 24, middle + 24);
  pen.beginPath();
  pen.roundRect(middle - 24, 198, 48, 3, 1.5);
  pen.fill();

  pen.drawImage(qr, middle - 200, 252, 400, 400);

  write(name, 762, `700 32px ${family}`, ink);

  // The label and the code are one centred line in a frame
  const label = { text: "CODE", font: `600 11px ${mono}`, spacing: 1.32 };
  const value = { text: code, font: `700 13px ${mono}`, spacing: 0.65 };
  const measure = ({ text, font, spacing }: typeof label) => {
    pen.font = font;
    pen.letterSpacing = `${spacing}px`;
    return pen.measureText(text).width;
  };
  const labelWidth = measure(label);
  const frameWidth = labelWidth + 10 + measure(value) + 32;
  const left = middle - frameWidth / 2;
  pen.strokeStyle = line;
  pen.beginPath();
  pen.roundRect(left, 782, frameWidth, 34, 8);
  pen.stroke();
  pen.textAlign = "left";
  for (const [part, x, colour] of [
    [label, left + 16, grey],
    [value, left + 26 + labelWidth, red],
  ] as const) {
    pen.font = part.font;
    pen.letterSpacing = `${part.spacing}px`;
    pen.fillStyle = colour;
    pen.fillText(part.text, x, 803);
  }

  pen.fillStyle = "white";
  pen.textAlign = "right";
  pen.font = `700 18px ${family}`;
  pen.letterSpacing = "0.45px";
  pen.fillText("Keep Doing, Keep Creating", width - 32, height - 38);

  return canvas.toDataURL("image/png");
}

/** Prints the picture on one A4 page, without the date and address that browsers add in the margins */
export function printPoster(src: string) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  // Out of view, but not hidden: Firefox prints a hidden frame as an empty page
  frame.style.cssText = "position:fixed;left:-300mm;top:0;width:210mm;height:297mm;border:0";
  document.body.append(frame);

  const page = frame.contentDocument!;
  const style = page.createElement("style");
  style.textContent = `
    @page { size: A4 portrait; margin: 0 }
    html, body { margin: 0; height: 100%; overflow: hidden }
    img { display: block; width: 100%; height: 100%; object-fit: contain }
  `;
  page.head.append(style);

  const picture = page.createElement("img");
  picture.onload = () => {
    frame.contentWindow!.onafterprint = () => frame.remove();
    frame.contentWindow!.focus();
    frame.contentWindow!.print();
  };
  picture.src = src;
  page.body.append(picture);
}
