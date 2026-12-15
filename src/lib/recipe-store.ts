import fs from "node:fs";
import path from "node:path";
import { list, put } from "@vercel/blob";
import { RECIPES as BASE_RECIPES, type Category, type Recipe } from "@/data/recipes";

const BLOB_PATH = "cookbook/overrides.json";
const LOCAL_STORE_PATH = path.join(process.cwd(), ".data", "overrides.json");

export interface RecipeStoreData {
  overrides: Record<string, Recipe>;
  deletedSlugs: string[];
  updatedAt: string;
}

export interface MergedRecipe extends Recipe {
  isCustomized?: boolean;
  isCustomNew?: boolean;
  createdBy?: string;
  updatedBy?: string;
}

const EMPTY_STORE: RecipeStoreData = {
  overrides: {},
  deletedSlugs: [],
  updatedAt: "",
};

function hasBlobToken(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function readStore(): Promise<RecipeStoreData> {
  if (hasBlobToken()) {
    try {
      const { blobs } = await list({ prefix: BLOB_PATH, limit: 5 });
      const exact = blobs.find((b) => b.pathname === BLOB_PATH) ?? blobs[0];
      if (!exact) return { ...EMPTY_STORE };

      const res = await fetch(`${exact.url}?t=${Date.now()}`, {
        cache: "no-store",
      });
      if (!res.ok) return { ...EMPTY_STORE };
      const parsed = (await res.json()) as Partial<RecipeStoreData>;
      return {
        overrides: parsed.overrides ?? {},
        deletedSlugs: Array.isArray(parsed.deletedSlugs)
          ? parsed.deletedSlugs
          : [],
        updatedAt: parsed.updatedAt ?? "",
      };
    } catch (err) {
      console.error("Failed to read Vercel Blob recipe store:", err);
      return { ...EMPTY_STORE };
    }
  }

  // Local development fallback when BLOB_READ_WRITE_TOKEN is not configured
  try {
    if (!fs.existsSync(LOCAL_STORE_PATH)) return { ...EMPTY_STORE };
    const raw = fs.readFileSync(LOCAL_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<RecipeStoreData>;
    return {
      overrides: parsed.overrides ?? {},
      deletedSlugs: Array.isArray(parsed.deletedSlugs)
        ? parsed.deletedSlugs
        : [],
      updatedAt: parsed.updatedAt ?? "",
    };
  } catch {
    return { ...EMPTY_STORE };
  }
}

async function writeStore(data: RecipeStoreData): Promise<void> {
  const payload: RecipeStoreData = {
    overrides: data.overrides,
    deletedSlugs: data.deletedSlugs,
    updatedAt: new Date().toISOString(),
  };
  const body = JSON.stringify(payload, null, 2);

  if (hasBlobToken()) {
    await put(BLOB_PATH, body, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 0,
    });
    return;
  }

  fs.mkdirSync(path.dirname(LOCAL_STORE_PATH), { recursive: true });
  fs.writeFileSync(LOCAL_STORE_PATH, body, "utf8");
}

export async function getAllRecipes(): Promise<MergedRecipe[]> {
  const store = await readStore();
  const deleted = new Set(store.deletedSlugs);
  const baseSlugs = new Set(BASE_RECIPES.map((r) => r.slug));

  const merged: MergedRecipe[] = [];

  for (const base of BASE_RECIPES) {
    if (deleted.has(base.slug)) continue;
    const override = store.overrides[base.slug];
    if (override) {
      merged.push({
        ...override,
        id: base.id,
        slug: base.slug,
        isCustomized: true,
        isCustomNew: false,
      });
    } else {
      merged.push({ ...base, isCustomized: false, isCustomNew: false });
    }
  }

  for (const [slug, customRecipe] of Object.entries(store.overrides)) {
    if (baseSlugs.has(slug) || deleted.has(slug)) continue;
    merged.push({
      ...customRecipe,
      id: slug,
      slug,
      isCustomized: true,
      isCustomNew: true,
    });
  }

  merged.sort((a, b) => a.bookOrder - b.bookOrder);
  return merged;
}

export async function getRecipe(slug: string): Promise<MergedRecipe | undefined> {
  const all = await getAllRecipes();
  return all.find((r) => r.slug === slug);
}

export function isBuiltInSlug(slug: string): boolean {
  return BASE_RECIPES.some((r) => r.slug === slug);
}

export function parseTimeToMinutes(label: string): number {
  const s = label.toLowerCase();
  if (s.includes("no cook")) return 0;
  let total = 0;
  const h = s.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hour)/);
  if (h) total += Math.round(Number(h[1]) * 60);
  const m = s.match(/(\d+)\s*(?:m|min)/);
  if (m) total += Number(m[1]);
  if (total === 0) {
    const bare = s.match(/^(\d+)$/);
    if (bare) total = Number(bare[1]);
  }
  return total;
}

export function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `recipe-${Date.now()}`;
}

export interface RecipePayload {
  title: string;
  category: Category;
  description: string;
  image: string;
  servingsLabel: string;
  prepTime: string;
  cookTime: string;
  tags: string[];
  ingredients: { title?: string; items: string[] }[];
  directions: string[];
  notes?: string[];
}

function normalizeRecipe(
  slug: string,
  bookOrder: number,
  input: RecipePayload,
  existing?: Recipe
): Recipe {
  const prepMin = parseTimeToMinutes(input.prepTime);
  const cookMin = parseTimeToMinutes(input.cookTime);
  const totalMinutes = Math.max(5, prepMin + cookMin);
  const activeMinutes =
    totalMinutes > 90
      ? Math.min(45, Math.max(15, prepMin > 60 ? 30 : prepMin + 15))
      : totalMinutes;

  const servingsNumMatch = input.servingsLabel.match(/(\d+)/);
  const servingsBase = servingsNumMatch ? Number(servingsNumMatch[1]) : 4;

  const cleanGroups = input.ingredients
    .map((g) => ({
      ...(g.title?.trim() ? { title: g.title.trim() } : {}),
      items: g.items.map((x) => x.trim()).filter(Boolean),
    }))
    .filter((g) => g.items.length > 0);

  const cleanDirections = input.directions.map((d) => d.trim()).filter(Boolean);
  const cleanNotes = (input.notes ?? []).map((n) => n.trim()).filter(Boolean);
  const cleanTags = input.tags.map((t) => t.trim()).filter(Boolean);
  const flatIngredients = cleanGroups.flatMap((g) => g.items);

  return {
    id: slug,
    slug,
    title: input.title.trim(),
    category: input.category,
    bookOrder,
    image: input.image.trim() || "/images/recipes/artisan-bread.jpg",
    description: input.description.trim(),
    servingsLabel: input.servingsLabel.trim() || "4 servings",
    servingsBase,
    prepTime: input.prepTime.trim() || "15 min",
    cookTime: input.cookTime.trim() || "20 min",
    totalMinutes,
    activeMinutes,
    tags: cleanTags,
    keyIngredients: flatIngredients.slice(0, 6),
    ingredients: cleanGroups,
    directions: cleanDirections,
    ...(cleanNotes.length > 0 ? { notes: cleanNotes } : {}),
    ...(existing?.stepGuideImage
      ? { stepGuideImage: existing.stepGuideImage }
      : {}),
  };
}

export async function saveUpdatedRecipe(
  slug: string,
  payload: RecipePayload,
  actorEmail?: string | null
): Promise<MergedRecipe> {
  const store = await readStore();
  const existingBase = BASE_RECIPES.find((r) => r.slug === slug);
  const existingOverride = store.overrides[slug] as MergedRecipe | undefined;
  const existing = existingOverride ?? existingBase;

  if (!existing) {
    throw new Error("Recipe not found");
  }

  const updated: MergedRecipe = {
    ...normalizeRecipe(slug, existing.bookOrder, payload, existing),
    ...(existingOverride?.createdBy
      ? { createdBy: existingOverride.createdBy }
      : {}),
    ...(actorEmail ? { updatedBy: actorEmail } : {}),
  };
  store.overrides[slug] = updated;
  store.deletedSlugs = store.deletedSlugs.filter((s) => s !== slug);

  await writeStore(store);

  return {
    ...updated,
    isCustomized: true,
    isCustomNew: !existingBase,
  };
}

export async function createNewRecipe(
  payload: RecipePayload,
  actorEmail?: string | null
): Promise<MergedRecipe> {
  const store = await readStore();
  const all = await getAllRecipes();
  const existingSlugs = new Set([
    ...BASE_RECIPES.map((r) => r.slug),
    ...Object.keys(store.overrides),
  ]);

  let slug = slugifyTitle(payload.title);
  let suffix = 2;
  while (existingSlugs.has(slug)) {
    slug = `${slugifyTitle(payload.title)}-${suffix++}`;
  }

  const maxOrder = all.reduce((max, r) => Math.max(max, r.bookOrder), 110);
  const created: MergedRecipe = {
    ...normalizeRecipe(slug, maxOrder + 1, payload),
    ...(actorEmail ? { createdBy: actorEmail, updatedBy: actorEmail } : {}),
  };

  store.overrides[slug] = created;
  store.deletedSlugs = store.deletedSlugs.filter((s) => s !== slug);
  await writeStore(store);

  return {
    ...created,
    isCustomized: true,
    isCustomNew: true,
  };
}

export async function resetOrDeleteRecipe(
  slug: string,
  mode: "reset" | "delete"
): Promise<{ action: "reset" | "deleted" }> {
  const store = await readStore();
  const builtIn = isBuiltInSlug(slug);

  if (mode === "reset" && builtIn) {
    delete store.overrides[slug];
    store.deletedSlugs = store.deletedSlugs.filter((s) => s !== slug);
    await writeStore(store);
    return { action: "reset" };
  }

  delete store.overrides[slug];
  if (builtIn) {
    if (!store.deletedSlugs.includes(slug)) {
      store.deletedSlugs.push(slug);
    }
  }
  await writeStore(store);
  return { action: "deleted" };
}
