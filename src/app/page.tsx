import { Navbar } from "@/components/Navbar";
import { CookbookBrowser } from "@/components/CookbookBrowser";
import { getAllRecipes } from "@/lib/recipe-store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const recipes = await getAllRecipes();
  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar allSlugs={recipes.map((r) => r.slug)} />
      <CookbookBrowser recipes={recipes} />
    </div>
  );
}
