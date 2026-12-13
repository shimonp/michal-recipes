import fs from "node:fs";
import path from "node:path";

const IMAGES_DIR = path.join(process.cwd(), "public", "images", "recipes");
const BASE_URL =
  "https://raw.githubusercontent.com/shimonp/stepanov-recipes/main/public/images/recipes";

const FILES = [
  "artisan-bread.jpg",
  "banana-pancakes.jpg",
  "bourekas-fold-guide.jpg",
  "bourekas.jpg",
  "brownie.jpg",
  "caprese-style-salad.jpg",
  "chocolate-chip-cookies.jpg",
  "garlic-turmeric-rice.jpg",
  "granola-bars.jpg",
  "ice-cream.jpg",
  "middle-eastern-garlic-potatoes.jpg",
  "one-pan-chicken-and-couscous.jpg",
  "persian-beef-lula-kebab.jpg",
  "potato-latkes.jpg",
  "soft-gingerbread-cookies.jpg",
  "spinach-artichoke-dip.jpg",
  "sufganiyot.jpg",
];

fs.mkdirSync(IMAGES_DIR, { recursive: true });

const missing = FILES.filter((f) => !fs.existsSync(path.join(IMAGES_DIR, f)));

if (missing.length === 0) {
  console.log("All 17 recipe images already present locally.");
  process.exit(0);
}

console.log(`Fetching ${missing.length} recipe image(s) for build...`);

await Promise.all(
  missing.map(async (filename) => {
    const res = await fetch(`${BASE_URL}/${filename}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch ${filename}: ${res.status}`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(path.join(IMAGES_DIR, filename), buf);
  })
);

console.log(`Fetched ${missing.length} recipe image(s) successfully.`);
