import { readdirSync, statSync, openSync, readSync, closeSync, existsSync } from "node:fs";
import { join, relative, basename, extname } from "node:path";

const ROOT = join(process.cwd(), "brand");

export type BrandFile = {
  path: string; // e.g. "logos/svg/logo-primary-color.svg"
  url: string; // e.g. "/brand/logos/svg/logo-primary-color.svg"
  name: string;
  ext: string;
  bytes: number;
  width?: number;
  height?: number;
};

function pngSize(abs: string): { width: number; height: number } | undefined {
  const fd = openSync(abs, "r");
  try {
    const b = Buffer.alloc(24);
    readSync(fd, b, 0, 24, 0);
    if (b.toString("ascii", 1, 4) !== "PNG") return;
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  } finally {
    closeSync(fd);
  }
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith(".")) return [];
    const abs = join(dir, e.name);
    return e.isDirectory() ? walk(abs) : [abs];
  });
}

/** Every file in /brand, read at build time. */
export function brandFiles(): BrandFile[] {
  if (!existsSync(ROOT)) return [];
  return walk(ROOT)
    .map((abs) => {
      const path = relative(ROOT, abs).split("\\").join("/");
      const ext = extname(abs).slice(1).toLowerCase();
      return {
        path,
        url: `/brand/${path}`,
        name: basename(abs),
        ext,
        bytes: statSync(abs).size,
        ...(ext === "png" ? pngSize(abs) : {}),
      };
    })
    .sort((a, b) => a.path.localeCompare(b.path));
}

export const inDir = (files: BrandFile[], dir: string, ext?: string) =>
  files.filter((f) => f.path.startsWith(`${dir}/`) && (!ext || f.ext === ext));

export const stem = (name: string) => name.replace(/\.[^.]+$/, "");

export function humanSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** "Yard Sign 24x18 Teal" from "yard-sign-24x18-teal" */
export function titleFromStem(s: string) {
  return s
    .replace(/-(\d+(?:\.\d+)?x\d+(?:\.\d+)?(?:ft|in)?|\d+(?:\.\d+)?in|\d{3,4})(?=-|$)/g, "")
    .split("-")
    .filter(Boolean)
    .map((w) => (["ig", "fb", "x", "og", "qr"].includes(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
    .join(" ");
}

/** Trim size from a print filename, e.g. "flyer-8.5x11" → "8.5 × 11 in". */
export function trimSize(s: string) {
  const m = s.match(/(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)(ft|in)?/);
  if (m) return `${m[1]} × ${m[2]} ${m[3] ?? "in"}`;
  const d = s.match(/(\d+(?:\.\d+)?)in/);
  return d ? `${d[1]} in face` : "";
}
