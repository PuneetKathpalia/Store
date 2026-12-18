export type HSV = { h: number; s: number; v: number };

export function normalizeHex(value: string): string | null {
  const match = /^#?([a-f0-9]{6})$/i.exec(value.trim());
  return match ? "#" + match[1].toUpperCase() : null;
}

export function hexToHsv(hex: string): HSV {
  const rgb = Number.parseInt(hex.slice(1), 16);
  const r = ((rgb >> 16) & 255) / 255;
  const g = ((rgb >> 8) & 255) / 255;
  const b = (rgb & 255) / 255;
  const v = Math.max(r, g, b);
  const spread = v - Math.min(r, g, b);
  let h = 0;
  if (spread) {
    if (v === r) h = (g - b) / spread;
    else if (v === g) h = 2 + (b - r) / spread;
    else h = 4 + (r - g) / spread;
  }
  return { h: (h * 60 + 360) % 360, s: v ? spread / v : 0, v };
}

export function hsvToHex({ h, s, v }: HSV): string {
  const channel = (offset: number) => {
    const k = (offset + h / 60) % 6;
    const value = v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1)));
    return Math.round(value * 255).toString(16).padStart(2, "0");
  };
  return ("#" + channel(5) + channel(3) + channel(1)).toUpperCase();
}

export function clampUnit(value: number) {
  return Math.max(0, Math.min(1, value));
}
