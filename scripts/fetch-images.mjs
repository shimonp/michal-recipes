import fs from "node:fs";
import path from "node:path";

const IMAGES_DIR = path.join(process.cwd(), "public", "images", "recipes");
const REPO_RAW =
  "https://raw.githubusercontent.com/shimonp/michal-recipes/main";
const BASE_URL = `${REPO_RAW}/public/images/recipes`;

const SOURCE_FILES = [
  "src/middleware.ts",
  "src/app/globals.css",
  "src/app/icon.svg",
  "src/app/layout.tsx",
  "src/app/not-found.tsx",
  "src/app/page.tsx",
  "src/app/admin/page.tsx",
  "src/app/sign-in/[[...sign-in]]/page.tsx",
  "src/app/sign-up/[[...sign-up]]/page.tsx",
  "src/app/recipes/[slug]/page.tsx",
  "src/app/api/me/route.ts",
  "src/app/api/admin/users/route.ts",
  "src/app/api/admin/invite/route.ts",
  "src/app/api/recipes/route.ts",
  "src/app/api/recipes/[slug]/route.ts",
  "src/app/api/upload/route.ts",
  "src/components/AdminPanel.tsx",
  "src/components/AppSessionContext.tsx",
  "src/components/CookbookBrowser.tsx",
  "src/components/Navbar.tsx",
  "src/components/RecipeDetailView.tsx",
  "src/components/RecipeEditorModal.tsx",
  "src/data/recipes.ts",
  "src/data/recipes-book2.ts",
  "src/data/recipes-skylimit.ts",
  "src/lib/auth.ts",
  "src/lib/permissions.ts",
  "src/lib/recipe-store.ts",
  "src/lib/scale.ts",
];

const missingSources = SOURCE_FILES.filter(
  (rel) => !fs.existsSync(path.join(process.cwd(), rel))
);
if (missingSources.length > 0) {
  console.log(`Fetching ${missingSources.length} source file(s) for build...`);
  await Promise.all(
    missingSources.map(async (rel) => {
      const dest = path.join(process.cwd(), rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      const res = await fetch(`${REPO_RAW}/${rel}`);
      if (!res.ok) {
        throw new Error(`Failed to fetch ${rel}: ${res.status}`);
      }
      fs.writeFileSync(dest, await res.text(), "utf8");
    })
  );
  console.log(`Fetched ${missingSources.length} source file(s) successfully.`);
}

const FILES = [
  "air-fryer-onion-bhaji.jpg",
  "air-fryer-plantain-chips.jpg",
  "air-fryer-sufganiyot.jpg",
  "almond-flour-covered-chicken-strips.jpg",
  "almond-oat-banana-pancakes.jpg",
  "artisan-bread.jpg",
  "avocado-tuna-salad.jpg",
  "babushkas-orange-soup.jpg",
  "baked-lemon-salmon.jpg",
  "baked-rainbow-trout.jpg",
  "baked-salmon-and-shrimp.jpg",
  "banana-bread.jpg",
  "banana-oatmeal-healthy-cookies.jpg",
  "banana-paffins.jpg",
  "banana-pancakes.jpg",
  "beef-liver-and-onions.jpg",
  "beet-salad.jpg",
  "best-vegetable-marrow-recipe.jpg",
  "borscht.jpg",
  "bourekas-fold-guide.jpg",
  "bourekas.jpg",
  "broccoli-cheddar-soup.jpg",
  "brownie.jpg",
  "bulgogi-beef.jpg",
  "bundt-coffee-cake.jpg",
  "butternut-squash-fries.jpg",
  "caprese-style-salad.jpg",
  "carrot-salad.jpg",
  "challah.jpg",
  "chebureki.jpg",
  "cheesy-cauliflower.jpg",
  "chicken-fried-rice.jpg",
  "chicken-schnitzel.jpg",
  "chicken-stock-bouillon.jpg",
  "chinese-cashew-chicken.jpg",
  "chocolate-chip-cookies.jpg",
  "couscous.jpg",
  "crab-cakes.jpg",
  "creamy-coleslaw.jpg",
  "crispy-garlic-potatoes.jpg",
  "delicious-easy-oatmeal.jpg",
  "delicious-oven-baked-chicken.jpg",
  "deviled-eggs-with-tuna.jpg",
  "egg-salad.jpg",
  "eggplant-lasagna.jpg",
  "extra-crispy-chicken-wings.jpg",
  "falafel.jpg",
  "flourless-low-carb-crepes.jpg",
  "fluffy-kefir-pancakes.jpg",
  "garlic-aioli.jpg",
  "garlic-alfredo-spaghetti-squash.jpg",
  "garlic-scapes-stir-fry.jpg",
  "garlic-spread-for-pita.jpg",
  "garlic-turmeric-rice.jpg",
  "granola-bars.jpg",
  "green-beans.jpg",
  "guacamole-shrimp-wonton-cups.jpg",
  "homemade-thin-crust-pizza.jpg",
  "honey-garlic-chicken.jpg",
  "honey-garlic-salmon.jpg",
  "ice-cream.jpg",
  "ilyas-shish-kabobs.jpg",
  "japanese-wafu-dressing.jpg",
  "keto-cheesecakes.jpg",
  "king-oyster-mushrooms.jpg",
  "korean-beef-rolls-bulgogi.jpg",
  "korean-carrot-salad.jpg",
  "low-carb-delicious-soft-cookies.jpg",
  "low-fodmap-blueberry-pancakes.jpg",
  "macaroni-salad.jpg",
  "marinara-sauce.jpg",
  "mediterranean-salad-dressing.jpg",
  "medovik-cake.jpg",
  "middle-eastern-garlic-potatoes.jpg",
  "mini-brownie-bites.jpg",
  "mongolian-beef.jpg",
  "mongolian-chicken.jpg",
  "mouthwatering-and-easy-meatloaf.jpg",
  "no-bake-peanut-butter-balls.jpg",
  "octopus-with-potatoes.jpg",
  "one-pan-chicken-and-couscous.jpg",
  "one-pan-chicken-and-potatoes.jpg",
  "one-pan-chicken-and-wild-rice.jpg",
  "pad-thai.jpg",
  "pan-fried-cauliflower.jpg",
  "pan-fried-potatoes.jpg",
  "papas-famous-olivier-salad.jpg",
  "papas-oatmeal.jpg",
  "pelmeni.jpg",
  "persian-beef-lula-kebab.jpg",
  "philadelphia-mushroom-under-cheese.jpg",
  "poppy-seed-filling.jpg",
  "poppy-seed-rolls.jpg",
  "potato-latkes.jpg",
  "potato-salad.jpg",
  "quick-pickled-cabbage.jpg",
  "quick-tuna-salad.jpg",
  "roasted-potatoes.jpg",
  "roasted-sweet-potato.jpg",
  "roasted-vegetables.jpg",
  "salted-salmon.jpg",
  "scallop-potatoes-with-white-fish.jpg",
  "sea-salt-king-prawns.jpg",
  "seafood-pilaf.jpg",
  "seafood-stuffed-mushrooms.jpg",
  "shakshuka.jpg",
  "shepherds-pie.jpg",
  "shrimp-alfredo-low-fodmap.jpg",
  "shrimp-cakes.jpg",
  "signature-oatmeal-raisin-cookies.jpg",
  "simple-banana-oat-pancakes.jpg",
  "simple-summer-radish-salad.jpg",
  "soft-gingerbread-cookies.jpg",
  "spicy-garlic-aioli.jpg",
  "spicy-peanut-sauce.jpg",
  "spinach-artichoke-dip.jpg",
  "stuffed-chicken-parmesan.jpg",
  "stuffed-mushrooms-with-boursin-cheese.jpg",
  "stuffed-peppers.jpg",
  "stuffed-zucchini-boats.jpg",
  "sufganiyot.jpg",
  "sugar-free-blueberry-muffins.jpg",
  "super-soft-thick-chocolate-chip-cookies.jpg",
  "sushi-rice-bowl-with-salmon.jpg",
  "syrniki.jpg",
  "thick-crunchy-soft-chocolate-chip-cookies.jpg",
  "tuna-corn-salad.jpg",
  "unstuffed-cabbage-rolls.jpg",
  "vareniki.jpg",
  "veal-scallopini.jpg",
  "vegan-beet-salad.jpg"
];

fs.mkdirSync(IMAGES_DIR, { recursive: true });

const missing = FILES.filter((f) => !fs.existsSync(path.join(IMAGES_DIR, f)));

if (missing.length === 0) {
  console.log(`All ${FILES.length} recipe images already present locally.`);
  process.exit(0);
}

console.log(`Fetching ${missing.length} recipe image(s) for build...`);

const BATCH = 15;
for (let i = 0; i < missing.length; i += BATCH) {
  const chunk = missing.slice(i, i + BATCH);
  await Promise.all(
    chunk.map(async (filename) => {
      const res = await fetch(`${BASE_URL}/${filename}`);
      if (!res.ok) {
        throw new Error(`Failed to fetch ${filename}: ${res.status}`);
      }
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(path.join(IMAGES_DIR, filename), buf);
    })
  );
}

console.log(`Fetched ${missing.length} recipe image(s) successfully.`);
