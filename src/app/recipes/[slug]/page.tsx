import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { RecipeDetailView } from "@/components/RecipeDetailView";
import { RECIPES, getRecipeBySlug } from "@/data/recipes";

interface RecipePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return RECIPES.map((recipe) => ({ slug: recipe.slug }));
}

export async function generateMetadata({
  params,
}: RecipePageProps): Promise<Metadata> {
  const { slug } = await params;
  const recipe = getRecipeBySlug(slug);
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
  const recipe = getRecipeBySlug(slug);

  if (!recipe) {
    notFound();
  }

  const index = RECIPES.findIndex((r) => r.slug === slug);
  const prevRecipe = index > 0 ? RECIPES[index - 1] : null;
  const nextRecipe = index < RECIPES.length - 1 ? RECIPES[index + 1] : null;

  const sameCategory = RECIPES.filter(
    (r) => r.category === recipe.category && r.slug !== recipe.slug
  ).slice(0, 3);

  const relatedRecipes =
    sameCategory.length > 0
      ? sameCategory
      : RECIPES.filter((r) => r.slug !== recipe.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar currentSlug={recipe.slug} />
      <RecipeDetailView
        recipe={recipe}
        prevRecipe={prevRecipe}
        nextRecipe={nextRecipe}
        relatedRecipes={relatedRecipes}
      />
    </div>
  );
}
