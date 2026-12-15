"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChefHat,
  Clock,
  Copy,
  Flame,
  Heart,
  Lightbulb,
  Pencil,
  Printer,
  RotateCcw,
  Users,
} from "lucide-react";
import type { MergedRecipe } from "@/lib/recipe-store";
import { scaleIngredient } from "@/lib/scale";
import { useAppSession } from "@/components/AppSessionContext";
import { RecipeEditorModal } from "@/components/RecipeEditorModal";

interface RecipeDetailViewProps {
  recipe: MergedRecipe;
  prevRecipe: MergedRecipe | null;
  nextRecipe: MergedRecipe | null;
  relatedRecipes: MergedRecipe[];
}

const FAVORITES_KEY = "stepanov_recipes_favorites_v1";
const MULTIPLIERS = [0.5, 1, 2, 3] as const;

export function RecipeDetailView({
  recipe: initialRecipe,
  prevRecipe,
  nextRecipe,
  relatedRecipes,
}: RecipeDetailViewProps) {
  const router = useRouter();
  const { canEdit } = useAppSession();
  const [recipe, setRecipe] = useState<MergedRecipe>(initialRecipe);
  const [editing, setEditing] = useState(false);
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [multiplier, setMultiplier] = useState<number>(1);

  useEffect(() => {
    setRecipe(initialRecipe);
  }, [initialRecipe]);
  const [checkedIngredients, setCheckedIngredients] = useState<
    Record<string, boolean>
  >({});
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>(
    {}
  );
  const [cookMode, setCookMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      if (saved) {
        const list: string[] = JSON.parse(saved);
        setIsFavorite(list.includes(recipe.id));
      }
    } catch {
      // Ignore storage errors
    }
  }, [recipe.id]);

  // Keep screen awake when Cook Mode is enabled (where browser supports Wake Lock)
  useEffect(() => {
    let active = true;
    const enableWakeLock = async () => {
      if (
        cookMode &&
        typeof navigator !== "undefined" &&
        "wakeLock" in navigator
      ) {
        try {
          const wl = await (
            navigator as unknown as {
              wakeLock: {
                request: (t: "screen") => Promise<{ release: () => Promise<void> }>;
              };
            }
          ).wakeLock.request("screen");
          if (active) wakeLockRef.current = wl;
          else await wl.release();
        } catch {
          // Wake lock not allowed or unsupported
        }
      }
    };

    if (cookMode) {
      void enableWakeLock();
    } else if (wakeLockRef.current) {
      void wakeLockRef.current.release();
      wakeLockRef.current = null;
    }

    return () => {
      active = false;
      if (wakeLockRef.current) {
        void wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
    };
  }, [cookMode]);

  const toggleFavorite = () => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      const list: string[] = saved ? JSON.parse(saved) : [];
      const next = list.includes(recipe.id)
        ? list.filter((id) => id !== recipe.id)
        : [...list, recipe.id];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      setIsFavorite(next.includes(recipe.id));
    } catch {
      setIsFavorite((v) => !v);
    }
  };

  const totalIngredientCount = useMemo(
    () => recipe.ingredients.reduce((acc, g) => acc + g.items.length, 0),
    [recipe.ingredients]
  );

  const checkedIngredientCount = useMemo(
    () => Object.values(checkedIngredients).filter(Boolean).length,
    [checkedIngredients]
  );

  const completedStepCount = useMemo(
    () => Object.values(completedSteps).filter(Boolean).length,
    [completedSteps]
  );

  const scaledServingsText = useMemo(() => {
    if (multiplier === 1) return recipe.servingsLabel;
    const scaled = Math.round(recipe.servingsBase * multiplier * 10) / 10;
    return `~${scaled} (${multiplier}× batch)`;
  }, [multiplier, recipe.servingsBase, recipe.servingsLabel]);

  const handleCopyShoppingList = async () => {
    const lines: string[] = [`${recipe.title} (${scaledServingsText})`, ""];
    recipe.ingredients.forEach((group, gIdx) => {
      const remaining = group.items
        .map((item, iIdx) => ({
          key: `${gIdx}-${iIdx}`,
          text: scaleIngredient(item, multiplier),
        }))
        .filter(({ key }) => !checkedIngredients[key]);

      if (remaining.length > 0) {
        if (group.title) lines.push(`${group.title}:`);
        remaining.forEach(({ text }) => lines.push(`- ${text}`));
        lines.push("");
      }
    });

    try {
      await navigator.clipboard.writeText(lines.join("\n").trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const toggleIngredient = (key: string) => {
    setCheckedIngredients((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Top Breadcrumb Bar */}
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-navy-800 transition hover:text-navy-950"
        >
          <ArrowLeft className="h-4 w-4 text-saffron-600" />
          <span>Back to All Recipes</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {canEdit && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-navy-900 bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-saffron-400 shadow-xs transition hover:bg-navy-800"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Recipe</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleFavorite}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              isFavorite
                ? "border-rose-300 bg-rose-50 text-rose-700"
                : "border-cream-300 bg-white text-navy-800 hover:bg-cream-100"
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${
                isFavorite ? "fill-rose-500 text-rose-500" : ""
              }`}
            />
            <span>{isFavorite ? "Saved" : "Save"}</span>
          </button>

          <button
            type="button"
            onClick={() => setCookMode((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              cookMode
                ? "border-navy-900 bg-navy-900 text-saffron-400"
                : "border-cream-300 bg-white text-navy-800 hover:bg-cream-100"
            }`}
            title="Larger step text and keeps your screen awake while cooking"
          >
            <ChefHat className="h-3.5 w-3.5" />
            <span>{cookMode ? "Cook Mode On" : "Cook Mode"}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyShoppingList}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cream-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-800 transition hover:bg-cream-100"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied List!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy List</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cream-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-800 transition hover:bg-cream-100"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {savedToast && (
        <div className="no-print mb-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <Check className="h-4 w-4 text-emerald-600" />
          <span>{savedToast}</span>
        </div>
      )}

      {/* Main Recipe Card */}
      <article className="print-clean-card overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-sm">
        {/* Hero Dish Photo */}
        <div className="relative aspect-[16/7] w-full overflow-hidden bg-cream-100 sm:aspect-[21/8]">
          <Image
            src={recipe.image}
            alt={recipe.title}
            fill
            priority
            unoptimized={recipe.image.startsWith("http")}
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-navy-950/10 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2 sm:bottom-6 sm:left-8 sm:right-8">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-navy-900/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-saffron-400 backdrop-blur-sm">
                {recipe.category}
              </span>
              {recipe.isCustomized && (
                <span className="no-print rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-navy-900 backdrop-blur-sm">
                  {recipe.isCustomNew ? "Family Addition" : "Edited"}
                </span>
              )}
            </div>
            {cookMode && (
              <span className="no-print rounded-full bg-saffron-400 px-3 py-1 text-xs font-bold text-navy-950 shadow">
                Cook Mode Active · Screen Awake
              </span>
            )}
          </div>
        </div>

        {/* Title & Metadata Header */}
        <div className="border-b border-cream-200 px-5 py-6 sm:px-8 sm:py-8">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-navy-950 sm:text-5xl">
            {recipe.title}
          </h1>
          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-navy-700/85 sm:text-base">
            {recipe.description}
          </p>

          {/* Key Stats Row */}
          <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl border border-cream-200 bg-cream-50 p-4 sm:max-w-xl">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-navy-700/65">
                <Users className="h-3.5 w-3.5 text-saffron-600" />
                <span>Servings</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-navy-950 sm:text-base">
                {scaledServingsText}
              </p>
            </div>
            <div className="border-l border-cream-200 pl-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-navy-700/65">
                <Clock className="h-3.5 w-3.5 text-saffron-600" />
                <span>Prep Time</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-navy-950 sm:text-base">
                {recipe.prepTime}
              </p>
            </div>
            <div className="border-l border-cream-200 pl-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-navy-700/65">
                <Flame className="h-3.5 w-3.5 text-saffron-600" />
                <span>Cook Time</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-navy-950 sm:text-base">
                {recipe.cookTime}
              </p>
            </div>
          </div>

          {/* Tags & Attribution */}
          <div className="no-print mt-4 flex flex-wrap items-center gap-1.5">
            {recipe.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-cream-100 px-3 py-1 text-xs font-medium text-navy-800"
              >
                {tag}
              </span>
            ))}
            {recipe.createdBy && (
              <span className="ml-auto text-xs text-navy-700/65">
                Added by <span className="font-medium text-navy-900">{recipe.createdBy}</span>
              </span>
            )}
            {!recipe.createdBy && recipe.updatedBy && (
              <span className="ml-auto text-xs text-navy-700/65">
                Edited by <span className="font-medium text-navy-900">{recipe.updatedBy}</span>
              </span>
            )}
          </div>
        </div>

        {/* Two-Column Body: Ingredients + Directions */}
        <div className="grid grid-cols-1 gap-8 px-5 py-7 sm:px-8 sm:py-9 lg:grid-cols-12">
          {/* Ingredients Column */}
          <section className="lg:col-span-5">
            <div className="lg:sticky lg:top-20">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-2xl font-semibold text-navy-950">
                  Ingredients
                </h2>
                {checkedIngredientCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setCheckedIngredients({})}
                    className="no-print inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-navy-700/75 hover:text-navy-950"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>
                      Reset ({checkedIngredientCount}/{totalIngredientCount})
                    </span>
                  </button>
                )}
              </div>

              {/* Servings Scaler */}
              <div className="no-print mt-3 flex items-center justify-between rounded-xl border border-cream-200 bg-cream-50 px-3 py-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-navy-700/75">
                  Scale Batch
                </span>
                <div className="flex items-center gap-1">
                  {MULTIPLIERS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMultiplier(m)}
                      className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                        multiplier === m
                          ? "bg-navy-900 text-saffron-400 shadow-xs"
                          : "bg-white text-navy-800 hover:bg-cream-200"
                      }`}
                    >
                      {m === 0.5 ? "½×" : `${m}×`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ingredient Groups */}
              <div className="mt-5 space-y-5">
                {recipe.ingredients.map((group, gIdx) => (
                  <div key={group.title ?? `group-${gIdx}`}>
                    {group.title && (
                      <h3 className="mb-2.5 border-b border-cream-200 pb-1 text-xs font-bold uppercase tracking-[0.16em] text-navy-800">
                        {group.title}
                      </h3>
                    )}
                    <ul className="space-y-2">
                      {group.items.map((item, iIdx) => {
                        const key = `${gIdx}-${iIdx}`;
                        const isChecked = !!checkedIngredients[key];
                        const displayItem = scaleIngredient(item, multiplier);

                        return (
                          <li key={key}>
                            <label
                              className={`flex cursor-pointer items-start gap-3 rounded-xl px-2.5 py-1.5 transition hover:bg-cream-100/80 ${
                                isChecked ? "opacity-55" : ""
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleIngredient(key)}
                                className="no-print mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-cream-300 accent-navy-900"
                              />
                              <span
                                className={`leading-relaxed text-navy-950 ${
                                  cookMode ? "text-base" : "text-sm sm:text-[15px]"
                                } ${isChecked ? "line-through" : ""}`}
                              >
                                {displayItem}
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Directions Column */}
          <section className="lg:col-span-7 lg:border-l lg:border-cream-200 lg:pl-8">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-2xl font-semibold text-navy-950">
                Directions
              </h2>
              <div className="no-print flex items-center gap-3">
                <span className="text-xs font-medium text-navy-700/70">
                  {completedStepCount} / {recipe.directions.length} done
                </span>
                {completedStepCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setCompletedSteps({})}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-navy-700/75 hover:text-navy-950"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            {/* Subtle Progress Bar */}
            <div className="no-print mt-3 h-1.5 w-full overflow-hidden rounded-full bg-cream-200">
              <div
                className="h-full rounded-full bg-saffron-500 transition-all duration-300"
                style={{
                  width: `${
                    (completedStepCount / Math.max(1, recipe.directions.length)) *
                    100
                  }%`,
                }}
              />
            </div>

            <ol className="mt-5 space-y-3.5">
              {recipe.directions.map((step, idx) => {
                const isDone = !!completedSteps[idx];
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      onClick={() => toggleStep(idx)}
                      className={`group flex w-full cursor-pointer items-start gap-4 rounded-2xl border p-4 text-left transition ${
                        isDone
                          ? "border-cream-200 bg-cream-50/70 opacity-60"
                          : "border-cream-200 bg-white hover:border-saffron-500/50 hover:bg-cream-50/50"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                          isDone
                            ? "bg-emerald-600 text-white"
                            : "bg-navy-900 text-saffron-400 group-hover:bg-saffron-400 group-hover:text-navy-950"
                        }`}
                      >
                        {isDone ? <Check className="h-4 w-4" /> : idx + 1}
                      </span>
                      <span
                        className={`leading-relaxed text-navy-950 ${
                          cookMode ? "text-lg leading-8" : "text-sm sm:text-[15px]"
                        } ${isDone ? "line-through" : ""}`}
                      >
                        {step}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* Optional Step Folding Guide (e.g. Bourekas) */}
            {recipe.stepGuideImage && (
              <figure className="mt-6 overflow-hidden rounded-2xl border border-cream-200 bg-cream-50 p-4">
                <div className="relative aspect-[500/240] w-full overflow-hidden rounded-xl bg-white">
                  <Image
                    src={recipe.stepGuideImage.src}
                    alt={recipe.stepGuideImage.caption}
                    fill
                    sizes="(max-width: 768px) 100vw, 600px"
                    className="object-contain"
                  />
                </div>
                <figcaption className="mt-2.5 text-center text-xs text-navy-700/80">
                  {recipe.stepGuideImage.caption}
                </figcaption>
              </figure>
            )}

            {/* Family Notes / Freezing Tips */}
            {recipe.notes && recipe.notes.length > 0 && (
              <div className="mt-6 rounded-2xl border border-saffron-500/40 bg-saffron-400/15 p-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-navy-900">
                  <Lightbulb className="h-4 w-4 text-saffron-600" />
                  <span>Kitchen Notes &amp; Tips</span>
                </div>
                <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-navy-900">
                  {recipe.notes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      </article>

      {/* Previous / Next Book Navigation */}
      <nav
        aria-label="Cookbook pagination"
        className="no-print mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        {prevRecipe ? (
          <Link
            href={`/recipes/${prevRecipe.slug}`}
            className="group flex items-center gap-3 rounded-2xl border border-cream-200 bg-white p-4 transition hover:border-saffron-500/50 hover:shadow-sm"
          >
            <ArrowLeft className="h-5 w-5 shrink-0 text-saffron-600 transition-transform group-hover:-translate-x-0.5" />
            <div className="min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-navy-700/60">
                Previous Recipe
              </span>
              <span className="block truncate font-serif text-lg font-semibold text-navy-950">
                {prevRecipe.title}
              </span>
            </div>
          </Link>
        ) : (
          <div />
        )}

        {nextRecipe && (
          <Link
            href={`/recipes/${nextRecipe.slug}`}
            className="group flex items-center justify-end gap-3 rounded-2xl border border-cream-200 bg-white p-4 text-right transition hover:border-saffron-500/50 hover:shadow-sm"
          >
            <div className="min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-navy-700/60">
                Next Recipe
              </span>
              <span className="block truncate font-serif text-lg font-semibold text-navy-950">
                {nextRecipe.title}
              </span>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-saffron-600 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </nav>

      {/* Related Recipes */}
      {relatedRecipes.length > 0 && (
        <section className="no-print mt-12">
          <h2 className="font-serif text-2xl font-semibold text-navy-950">
            More from {recipe.category}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {relatedRecipes.map((rel) => (
              <Link
                key={rel.id}
                href={`/recipes/${rel.slug}`}
                className="group overflow-hidden rounded-2xl border border-cream-200 bg-white transition hover:-translate-y-0.5 hover:border-saffron-500/50 hover:shadow-md"
              >
                <div className="relative aspect-[16/9] w-full bg-cream-100">
                  <Image
                    src={rel.image}
                    alt={rel.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-xl font-semibold text-navy-950 group-hover:text-navy-700">
                    {rel.title}
                  </h3>
                  <p className="mt-1 text-xs text-navy-700/75">
                    {rel.prepTime} prep · {rel.cookTime}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
      {editing && (
        <RecipeEditorModal
          mode="edit"
          recipe={recipe}
          onClose={() => setEditing(false)}
          onSaved={(updated) => {
            setRecipe(updated);
            setEditing(false);
            setSavedToast("Recipe saved! Everyone in the family can now see your changes.");
            setTimeout(() => setSavedToast(null), 4500);
            router.refresh();
          }}
          onResetOrDeleted={(action) => {
            setEditing(false);
            if (action === "deleted") {
              router.push("/");
              router.refresh();
            } else {
              setSavedToast("Reverted to original cookbook recipe.");
              setTimeout(() => setSavedToast(null), 4000);
              router.refresh();
            }
          }}
        />
      )}
    </main>
  );
}
