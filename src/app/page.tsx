import { Navbar } from "@/components/Navbar";
import { CookbookBrowser } from "@/components/CookbookBrowser";
import { RECIPES } from "@/data/recipes";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar />
      <CookbookBrowser recipes={RECIPES} />
    </div>
  );
}
