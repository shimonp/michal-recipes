import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { CATEGORIES, type Category } from "@/data/recipes";
import { getCurrentUserSession } from "@/lib/auth";
import {
  createNewRecipe,
  getAllRecipes,
  type RecipePayload,
} from "@/lib/recipe-store";

const VALID_CATEGORIES = new Set<string>([...CATEGORIES, "Drinks"]);

function validatePayload(body: unknown): {
  data?: RecipePayload;
  error?: string;
} {
  if (!body || typeof body !== "object") {
    return { error: "Invalid recipe payload." };
  }
  const b = body as Record<string, unknown>;
  const title = typeof b.title === "string" ? b.title.trim() : "";
  const category = typeof b.category === "string" ? b.category.trim() : "";
  if (!title) return { error: "Recipe title is required." };
  if (!VALID_CATEGORIES.has(category)) {
    return { error: "Please choose a valid recipe category." };
  }

  const ingredients = Array.isArray(b.ingredients)
    ? (b.ingredients as { title?: string; items?: unknown[] }[])
        .map((g) => ({
          ...(typeof g.title === "string" && g.title.trim()
            ? { title: g.title.trim() }
            : {}),
          items: Array.isArray(g.items)
            ? g.items.filter((x): x is string => typeof x === "string" && x.trim().length > 0)
            : [],
        }))
        .filter((g) => g.items.length > 0)
    : [];

  if (ingredients.length === 0) {
    return { error: "Please add at least one ingredient." };
  }

  const directions = Array.isArray(b.directions)
    ? b.directions.filter((x): x is string => typeof x === "string" && x.trim().length > 0)
    : [];

  if (directions.length === 0) {
    return { error: "Please add at least one direction step." };
  }

  const tags = Array.isArray(b.tags)
    ? b.tags.filter((x): x is string => typeof x === "string" && x.trim().length > 0)
    : [];

  const notes = Array.isArray(b.notes)
    ? b.notes.filter((x): x is string => typeof x === "string" && x.trim().length > 0)
    : [];

  return {
    data: {
      title,
      category: category as Category,
      description: typeof b.description === "string" ? b.description : "",
      image: typeof b.image === "string" ? b.image : "",
      servingsLabel:
        typeof b.servingsLabel === "string" ? b.servingsLabel : "4 servings",
      prepTime: typeof b.prepTime === "string" ? b.prepTime : "15 min",
      cookTime: typeof b.cookTime === "string" ? b.cookTime : "20 min",
      tags,
      ingredients,
      directions,
      notes,
    },
  };
}

export async function GET() {
  const recipes = await getAllRecipes();
  return NextResponse.json({ recipes });
}

export async function POST(request: Request) {
  const session = await getCurrentUserSession();
  if (!session.canAdd) {
    return NextResponse.json(
      { error: "Please sign in to add a new recipe." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { data, error } = validatePayload(body);
    if (!data || error) {
      return NextResponse.json({ error: error ?? "Invalid recipe." }, { status: 400 });
    }

    const recipe = await createNewRecipe(data, session.email);
    revalidatePath("/");
    revalidatePath(`/recipes/${recipe.slug}`);
    return NextResponse.json({ recipe }, { status: 201 });
  } catch (err) {
    console.error("Failed to create recipe:", err);
    return NextResponse.json(
      { error: "Failed to save new recipe." },
      { status: 500 }
    );
  }
}
