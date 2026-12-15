"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Clock,
  Heart,
  Search,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
  UtensilsCrossed,
} from "lucide-react";
import {
  CATEGORIES,
  POPULAR_INGREDIENTS,
  type Category,
} from "@/data/recipes";
import type { MergedRecipe } from "@/lib/recipe-store";

interface CookbookBrowserProps {
  recipes: MergedRecipe[];
}

type SortOption = "book" | "quickest" | "az";

const FAVORITES_KEY = "michal_recipes_favorites_v1";

function findMatchingIngredient(
  recipe: MergedRecipe,
  query: string
): string | null {
  const q = query.trim().toLowerCase();
  if (!q || q.length < 2) return null;
  if (recipe.title.toLowerCase().includes(q)) return null;

  for (const group of recipe.ingredients) {
    for (const item of group.items) {
      if (item.toLowerCase().includes(q)) {
        return item;
      }
    }
  }
  return null;
}

export function CookbookBrowser({ recipes }: CookbookBrowserProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category | "All">(
    "All"
  );
  const [quickOnly, setQuickOnly] = useState(false);
  const [makeAheadOnly, setMakeAheadOnly] = useState(false);
  const [vegetarianOnly, setVegetarianOnly] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("book");
  const [favorites, setFavorites] = useState<string[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      if (saved) setFavorites(JSON.parse(saved));
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape" && document.activeElement === searchInputRef.current) {
        setQuery("");
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const visibleCategories = useMemo(() => {
    const hasDrinks = recipes.some((r) => r.category === "Drinks");
    return hasDrinks ? ([...CATEGORIES, "Drinks"] as Category[]) : CATEGORIES;
  }, [recipes]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: recipes.length };
    for (const cat of visibleCategories) {
      counts[cat] = recipes.filter((r) => r.category === cat).length;
    }
    return counts;
  }, [recipes, visibleCategories]);

  const filteredRecipes = useMemo(() => {
    const terms = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const list = recipes.filter((recipe) => {
      if (selectedCategory !== "All" && recipe.category !== selectedCategory) {
        return false;
      }
      if (quickOnly && recipe.activeMinutes > 35) {
        return false;
      }
      if (
        makeAheadOnly &&
        !recipe.tags.some(
          (t) =>
            t.toLowerCase().includes("make-ahead") ||
            t.toLowerCase().includes("freezer")
        )
      ) {
        return false;
      }
      if (
        vegetarianOnly &&
        !recipe.tags.some((t) => t.toLowerCase() === "vegetarian")
      ) {
        return false;
      }
      if (favoritesOnly && !favorites.includes(recipe.id)) {
        return false;
      }

      if (terms.length > 0) {
        const haystack = [
          recipe.title,
          recipe.category,
          recipe.description,
          ...recipe.tags,
          ...recipe.keyIngredients,
          ...recipe.ingredients.flatMap((g) => [g.title ?? "", ...g.items]),
          ...recipe.directions,
          ...(recipe.notes ?? []),
        ]
          .join(" ")
          .toLowerCase();

        return terms.every((term) => haystack.includes(term));
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === "book") {
      sorted.sort((a, b) => a.bookOrder - b.bookOrder);
    } else if (sortBy === "quickest") {
      sorted.sort((a, b) => a.activeMinutes - b.activeMinutes);
    } else if (sortBy === "az") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    }
    return sorted;
  }, [
    recipes,
    query,
    selectedCategory,
    quickOnly,
    makeAheadOnly,
    vegetarianOnly,
    favoritesOnly,
    favorites,
    sortBy,
  ]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedCategory !== "All" ||
    quickOnly ||
    makeAheadOnly ||
    vegetarianOnly ||
    favoritesOnly;

  const resetAllFilters = () => {
    setQuery("");
    setSelectedCategory("All");
    setQuickOnly(false);
    setMakeAheadOnly(false);
    setVegetarianOnly(false);
    setFavoritesOnly(false);
  };

  return (
    <div>
      {/* Hero Banner inspired by the Canva Cookbook Cover */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #F4D35E 0%, transparent 45%), radial-gradient(circle at 85% 75%, #F4D35E 0%, transparent 40%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-saffron-400/40 bg-navy-950/60 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-saffron-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Our Family Recipes · Est. 2017</span>
            </div>

            <h1 className="font-serif text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-6xl">
              The Michal&apos;s Home Recipes
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
              Browse {recipes.length} family favorites from our kitchen—search
              instantly by dish name, ingredient, or cooking time, scale
              servings, and check off steps as you cook.
            </p>

            {/* Primary Search Bar */}
            <div className="mx-auto mt-7 max-w-2xl">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-4 h-5 w-5 text-navy-700/60" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Search dishes or ingredients (e.g. "garlic", "saffron", "cookies")...'
                  aria-label="Search recipes by title, ingredient, or tag"
                  className="w-full rounded-2xl border-2 border-transparent bg-white py-3.5 pl-12 pr-20 text-sm text-navy-950 shadow-xl shadow-navy-950/30 placeholder:text-navy-700/50 focus:border-saffron-400 focus:outline-none sm:py-4 sm:text-base"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="absolute right-3 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-cream-100 text-navy-800 transition hover:bg-cream-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <kbd className="pointer-events-none absolute right-4 hidden rounded-md border border-cream-300 bg-cream-100 px-2 py-0.5 text-xs font-medium text-navy-700/70 sm:inline-block">
                    /
                  </kbd>
                )}
              </div>

              {/* Popular Ingredient Quick Chips */}
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5">
                <span className="mr-1 text-xs font-medium text-white/55">
                  Try:
                </span>
                {POPULAR_INGREDIENTS.map((ing) => {
                  const isActive =
                    query.trim().toLowerCase() === ing.toLowerCase();
                  return (
                    <button
                      key={ing}
                      type="button"
                      onClick={() => setQuery(isActive ? "" : ing)}
                      className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium transition ${
                        isActive
                          ? "bg-saffron-400 text-navy-950 shadow-sm"
                          : "border border-white/15 bg-white/5 text-white/80 hover:border-saffron-400/50 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {ing}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Category Tabs & Filters */}
        <div className="flex flex-col gap-4 border-b border-cream-200 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Category Pills */}
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Recipe categories"
            >
              {(["All", ...visibleCategories] as const).map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-navy-900 text-white shadow-sm"
                        : "border border-cream-300 bg-white text-navy-800 hover:border-navy-800/40 hover:bg-cream-100"
                    }`}
                  >
                    <span>{cat === "All" ? "All Recipes" : cat}</span>
                    <span
                      className={`ml-1.5 text-xs ${
                        active ? "text-saffron-400" : "text-navy-700/60"
                      }`}
                    >
                      {categoryCounts[cat]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Sort Select */}
            <div className="flex items-center gap-2 text-sm text-navy-800">
              <SlidersHorizontal className="h-4 w-4 text-navy-700/60" />
              <label htmlFor="sort-recipes" className="sr-only">
                Sort recipes
              </label>
              <select
                id="sort-recipes"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="cursor-pointer rounded-lg border border-cream-300 bg-white px-3 py-1.5 text-sm font-medium text-navy-900 focus:border-navy-800 focus:outline-none"
              >
                <option value="book">Sort: Cookbook Order</option>
                <option value="quickest">Sort: Quickest Active Time</option>
                <option value="az">Sort: A to Z</option>
              </select>
            </div>
          </div>

          {/* Secondary Quick Filters + Count */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setQuickOnly((v) => !v)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  quickOnly
                    ? "border-navy-900 bg-saffron-400/30 text-navy-950"
                    : "border-cream-300 bg-white text-navy-700 hover:bg-cream-100"
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Under 35 min</span>
              </button>

              <button
                type="button"
                onClick={() => setMakeAheadOnly((v) => !v)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  makeAheadOnly
                    ? "border-navy-900 bg-saffron-400/30 text-navy-950"
                    : "border-cream-300 bg-white text-navy-700 hover:bg-cream-100"
                }`}
              >
                <UtensilsCrossed className="h-3.5 w-3.5" />
                <span>Make-Ahead / Freezer</span>
              </button>

              <button
                type="button"
                onClick={() => setVegetarianOnly((v) => !v)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  vegetarianOnly
                    ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                    : "border-cream-300 bg-white text-navy-700 hover:bg-cream-100"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Vegetarian</span>
              </button>

              <button
                type="button"
                onClick={() => setFavoritesOnly((v) => !v)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  favoritesOnly
                    ? "border-rose-500 bg-rose-50 text-rose-700"
                    : "border-cream-300 bg-white text-navy-700 hover:bg-cream-100"
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${
                    favoritesOnly ? "fill-rose-500 text-rose-500" : ""
                  }`}
                />
                <span>Favorites ({favorites.length})</span>
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="cursor-pointer px-2 py-1 text-xs font-semibold text-navy-700 underline decoration-saffron-500 underline-offset-4 hover:text-navy-950"
                >
                  Clear all
                </button>
              )}
            </div>

            <p className="text-xs font-medium text-navy-700/70">
              Showing{" "}
              <span className="font-semibold text-navy-950">
                {filteredRecipes.length}
              </span>{" "}
              {filteredRecipes.length === 1 ? "recipe" : "recipes"}
            </p>
          </div>
        </div>

        {/* Recipe Cards Grid */}
        {filteredRecipes.length === 0 ? (
          <div className="my-14 rounded-2xl border border-dashed border-cream-300 bg-white px-6 py-14 text-center">
            <p className="font-serif text-2xl font-semibold text-navy-900">
              No matching recipes found
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-navy-700/75">
              Try a different ingredient or dish name, or clear your active
              filters to browse the full family cookbook.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
            >
              Show All {recipes.length} Recipes
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRecipes.map((recipe) => {
              const isFav = favorites.includes(recipe.id);
              const matchedIngredient = findMatchingIngredient(recipe, query);

              return (
                <Link
                  key={recipe.id}
                  href={`/recipes/${recipe.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-saffron-500/50 hover:shadow-lg hover:shadow-navy-900/10"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-cream-100">
                    <Image
                      src={recipe.image}
                      alt={recipe.title}
                      fill
                      unoptimized={recipe.image.startsWith("http")}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/45 via-transparent to-transparent" />

                    <span className="absolute left-3 top-3 rounded-full bg-navy-900/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-saffron-400 backdrop-blur-sm">
                      {recipe.category}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(e, recipe.id)}
                      aria-label={
                        isFav
                          ? `Remove ${recipe.title} from favorites`
                          : `Save ${recipe.title} to favorites`
                      }
                      className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/90 text-navy-800 shadow-sm backdrop-blur-sm transition hover:scale-105 hover:bg-white"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          isFav
                            ? "fill-rose-500 text-rose-500"
                            : "text-navy-800/75"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-serif text-2xl font-semibold leading-snug text-navy-950 transition-colors group-hover:text-navy-700">
                      {recipe.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-navy-700/80">
                      {recipe.description}
                    </p>

                    {matchedIngredient && (
                      <div className="mt-3 rounded-lg border border-saffron-500/35 bg-saffron-400/15 px-2.5 py-1.5 text-xs text-navy-900">
                        <span className="font-semibold">Matches:</span>{" "}
                        <span className="line-clamp-1 inline">
                          {matchedIngredient}
                        </span>
                      </div>
                    )}

                    <div className="mt-auto pt-4">
                      <div className="flex items-center gap-4 border-t border-cream-200 pt-3 text-xs font-medium text-navy-700/80">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-saffron-600" />
                          <span>
                            {recipe.prepTime} prep · {recipe.cookTime}
                          </span>
                        </span>
                        <span className="ml-auto inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-saffron-600" />
                          <span>{recipe.servingsLabel}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      {/* Cookbook Footer */}
      <footer className="mt-12 border-t border-cream-200 bg-navy-900 py-10 text-white/75">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div>
            <p className="font-serif text-xl font-semibold text-white">
              The Michal&apos;s Home Recipes
            </p>
            <p className="mt-1 text-xs text-white/60">
              Digitized from{" "}
              <span className="text-saffron-400">
                The Michal&apos;s Family Recipe Books (Est. 2017)
              </span>{" "}
              · {recipes.length} family recipes across 6 chapters.
            </p>
          </div>
          <div className="flex flex-col items-center gap-1.5 text-xs sm:items-end">
            <p className="text-white/70">
              Looking for more inspiration? Try{" "}
              <a
                href="https://smart-recipe-generator.vercel.app/Home"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-saffron-400 underline decoration-saffron-400/50 underline-offset-4 transition hover:text-white hover:decoration-white"
              >
                Smart Recipe Generator
              </a>
              .
            </p>
            <p className="text-white/50">
              Tip: Press <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-white">/</kbd> anywhere on the home page to jump to search.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
