// Records the pixel size of every journal image so Open Graph, Twitter and
// BlogPosting structured data declare the image's real dimensions.
// Run after adding or replacing a journal image: node scripts/blog/image-sizes.mjs
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const root = new URL("../../", import.meta.url).pathname;
const paths = [];
const walk = dir => { for (const entry of readdirSync(dir, { withFileTypes: true })) {
  const path = join(dir, entry.name);
  if (entry.isDirectory()) walk(path); else if (entry.name.endsWith(".webp")) paths.push(path.slice(join(root, "public").length));
} };
walk(join(root, "public/blog"));
const sizes = {};
for (const path of paths.sort()) {
  const { width, height } = await sharp(join(root, "public", path)).metadata();
  sizes[path] = [width, height];
}
writeFileSync(join(root, "app/blog/imageSizes.json"), JSON.stringify(sizes) + "\n");
console.log(`${Object.keys(sizes).length} images`);
