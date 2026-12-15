import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { CATEGORIES, type Category } from "@/data/recipes";
import { getCurrentUserSession } from "@/lib/auth";
import {
  getRecipe,
  resetOrDeleteRecipe,
  saveUpdatedRecipe,
  type RecipePayload,
} from "@/lib/recipe-store";

const VALID_CATEGORIES = new Set<string>([...CATEGORIES, "Drinks"]);

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { slug } = await params;
  const recipe = await getRecipe(slug);
  if (!recipe) {
    return NextResponse.json({ error: "Recipe not found." }, { status: 404 });
  }
  return NextResponse.json({ recipe });
}

export async function PUT(request: Request, { params }: RouteContext) {
  const session = await getCurrentUserSession();
  if (!session.signedIn) {
    return NextResponse.json(
      { error: "Please sign in first." },
      { status: 401 }
    );
  }
  if (!session.canEdit) {
    return NextResponse.json(
      {
        error:
          "You don't have permission to edit recipes. Ask the admin to grant you editor access.",
      },
      { status: 403 }
    );
  }

  const { slug } = await params;
  try {
    const b = (await request.json()) as Record<string, unknown>;
    const title = typeof b.title === "string" ? b.title.trim() : "";
    const category = typeof b.category === "string" ? b.category.trim() : "";

    if (!title) {
      return NextResponse.json(
        { error: "Recipe title is required." },
        { status: 400 }
      );
    }
    if (!VALID_CATEGORIES.has(category)) {
      return NextResponse.json(
        { error: "Please choose a valid recipe category." },
        { status: 400 }
      );
    }

    const ingredients = Array.isArray(b.ingredients)
      ? (b.ingredients as { title?: string; items?: unknown[] }[])
          .map((g) => ({
            ...(typeof g.title === "string" && g.title.trim()
              ? { title: g.title.trim() }
              : {}),
            items: Array.isArray(g.items)
              ? g.items.filter(
                  (x): x is string => typeof x === "string" && x.trim().length > 0
                )
              : [],
          }))
          .filter((g) => g.items.length > 0)
      : [];

    if (ingredients.length === 0) {
      return NextResponse.json(
        { error: "Please include at least one ingredient." },
        { status: 400 }
      );
    }

    const directions = Array.isArray(b.directions)
      ? b.directions.filter(
          (x): x is string => typeof x === "string" && x.trim().length > 0
        )
      : [];

    if (directions.length === 0) {
      return NextResponse.json(
        { error: "Please include at least one direction step." },
        { status: 400 }
      );
    }

    const payload: RecipePayload = {
      title,
      category: category as Category,
      description: typeof b.description === "string" ? b.description : "",
      image: typeof b.image === "string" ? b.image : "",
      servingsLabel:
        typeof b.servingsLabel === "string" ? b.servingsLabel : "4 servings",
      prepTime: typeof b.prepTime === "string" ? b.prepTime : "15 min",
      cookTime: typeof b.cookTime === "string" ? b.cookTime : "20 min",
      tags: Array.isArray(b.tags)
        ? b.tags.filter((x): x is string => typeof x === "string" && x.trim().length > 0)
        : [],
      ingredients,
      directions,
      notes: Array.isArray(b.notes)
        ? b.notes.filter((x): x is string => typeof x === "string" && x.trim().length > 0)
        : [],
    };

    const recipe = await saveUpdatedRecipe(slug, payload, session.email);
    revalidatePath("/");
    revalidatePath(`/recipes/${slug}`);
    return NextResponse.json({ recipe });
  } catch (err) {
    console.error("Failed to update recipe:", err);
    return NextResponse.json(
      { error: "Failed to save recipe changes." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const session = await getCurrentUserSession();
  if (!session.signedIn) {
    return NextResponse.json(
      { error: "Please sign in first." },
      { status: 401 }
    );
  }
  if (!session.canEdit) {
    return NextResponse.json(
      { error: "Only approved editors or the admin can reset or delete recipes." },
      { status: 403 }
    );
  }

  const { slug } = await params;
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("mode") === "reset" ? "reset" : "delete";

  try {
    const result = await resetOrDeleteRecipe(slug, mode);
    revalidatePath("/");
    revalidatePath(`/recipes/${slug}`);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Failed to reset/delete recipe:", err);
    return NextResponse.json(
      { error: "Failed to update recipe." },
      { status: 500 }
    );
  }
}
