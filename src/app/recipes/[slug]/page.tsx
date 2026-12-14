import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { RecipeDetailView } from "@/components/RecipeDetailView";
import { getAllRecipes, getRecipe } from "@/lib/recipe-store";

export const dynamic = "force-dynamic";

interface RecipePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: RecipePageProps): Promise<Metadata> {
  const { slug } = await params;
  const recipe = await getRecipe(slug);
  if (!recipe) {
    return { title: "Recipe Not Found | The Stepanov's Home Recipes" };
  }
  return {
    title: `${recipe.title} | The Stepanov's Home Recipes`,
    description: recipe.description,
    openGraph: {
      title: `${recipe.title} — The Stepanov's Home Recipes`,
      description: recipe.description,
      images: [recipe.image],
    },
  };
}

export default async function RecipePage({ params }: RecipePageProps) {
  const { slug } = await params;
  const allRecipes = await getAllRecipes();
  const index = allRecipes.findIndex((r) => r.slug === slug);
  const recipe = index >= 0 ? allRecipes[index] : undefined;

  if (!recipe) {
    notFound();
  }

  const prevRecipe = index > 0 ? allRecipes[index - 1] : null;
  const nextRecipe = index < allRecipes.length - 1 ? allRecipes[index + 1] : null;

  const sameCategory = allRecipes
    .filter((r) => r.category === recipe.category && r.slug !== recipe.slug)
    .slice(0, 3);

  const relatedRecipes =
    sameCategory.length > 0
      ? sameCategory
      : allRecipes.filter((r) => r.slug !== recipe.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar
        currentSlug={recipe.slug}
        allSlugs={allRecipes.map((r) => r.slug)}
      />
      <RecipeDetailView
        recipe={recipe}
        prevRecipe={prevRecipe}
        nextRecipe={nextRecipe}
        relatedRecipes={relatedRecipes}
      />
    </div>
  );
}
