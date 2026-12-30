/** Hue is 0 to 360, saturation and brightness are 0 to 100. */
export interface Hsv {
  h: number;
  s: number;
  v: number;
}

/** Reads `#0d9488`, `0D9488` or `#abc` as `#rrggbb`; `null` when it isn't a color code. */
export function parseHex(text: string): string | null {
  const digits = /^#?([\da-f]{6}|[\da-f]{3})$/i.exec(text.trim())?.[1].toLowerCase();
  if (!digits) return null;
  return `#${digits.length === 3 ? digits.replace(/./g, "$&$&") : digits}`;
}

/** Expects `#rrggbb`. Gray has no hue of its own, so it takes `hue`. */
export function hexToHsv(hex: string, hue = 0): Hsv {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  if (range === 0) return { h: hue, s: 0, v: max * 100 };

  const sixth = max === r ? (g - b) / range : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return { h: ((sixth + 6) % 6) * 60, s: (range / max) * 100, v: max * 100 };
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const channel = (offset: number) => {
    const k = (offset + h / 60) % 6;
    const value = (v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1)));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${channel(5)}${channel(3)}${channel(1)}`;
}

/** The swatches the color picker offers, in the order they appear. */
export const PALETTE = [
  { value: "#5e6ad2", name: "Periwinkle" },
  { value: "#0284c7", name: "Blue" },
  { value: "#0d9488", name: "Teal" },
  { value: "#059669", name: "Green" },
  { value: "#65a30d", name: "Lime" },
  { value: "#d97706", name: "Amber" },
  { value: "#ea580c", name: "Orange" },
  { value: "#e11d48", name: "Red" },
  { value: "#be185d", name: "Pink" },
  { value: "#7c3aed", name: "Purple" },
  { value: "#4f46e5", name: "Indigo" },
  { value: "#64748b", name: "Gray" },
];

export const DEFAULT_COLOR = PALETTE[0].value;
