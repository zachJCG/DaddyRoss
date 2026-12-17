// Copies /brand (source of truth) to /public/brand so every asset is served at /brand/...
import { cpSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const src = join(root, "brand");
const dest = join(root, "public", "brand");

if (!existsSync(src)) {
  console.error("sync-brand: /brand not found");
  process.exit(1);
}
rmSync(dest, { recursive: true, force: true });
cpSync(src, dest, { recursive: true });
console.log("sync-brand: copied brand/ -> public/brand/");
