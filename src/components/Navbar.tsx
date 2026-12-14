"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Lock, Plus, Shuffle, Unlock } from "lucide-react";
import { RECIPES } from "@/data/recipes";
import { useEditAuth } from "@/components/EditAuthContext";
import { RecipeEditorModal } from "@/components/RecipeEditorModal";

interface NavbarProps {
  currentSlug?: string;
  allSlugs?: string[];
}

export function Navbar({ currentSlug, allSlugs }: NavbarProps) {
  const router = useRouter();
  const { unlocked, openUnlockModal, requireUnlocked, lockEditing } =
    useEditAuth();
  const [creating, setCreating] = useState(false);

  const handleSurpriseMe = () => {
    const slugs =
      allSlugs && allSlugs.length > 0 ? allSlugs : RECIPES.map((r) => r.slug);
    const pool = currentSlug ? slugs.filter((s) => s !== currentSlug) : slugs;
    const random = pool[Math.floor(Math.random() * pool.length)];
    if (random) {
      router.push(`/recipes/${random}`);
    }
  };

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-navy-800/40 bg-navy-900/95 text-white backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="group flex items-center gap-3 focus:outline-none"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-sm border border-saffron-400/70 bg-navy-950/60 text-saffron-400 transition-colors group-hover:border-saffron-400 group-hover:bg-saffron-400 group-hover:text-navy-950">
              <BookOpen className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <span className="block font-serif text-lg font-semibold tracking-wide text-white sm:text-xl">
                The Stepanov&apos;s
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.22em] text-saffron-400/90">
                Family Recipes · Est. 2017
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/"
              className="hidden rounded-full px-3 py-1.5 text-sm font-medium text-white/85 transition hover:bg-white/10 hover:text-white md:inline-flex"
            >
              All Recipes
            </Link>

            <button
              type="button"
              onClick={() => requireUnlocked(() => setCreating(true))}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:border-saffron-400/60 hover:bg-white/15 sm:text-sm"
              title="Add a new family recipe"
            >
              <Plus className="h-3.5 w-3.5 text-saffron-400" />
              <span className="hidden sm:inline">Add Recipe</span>
              <span className="sm:hidden">Add</span>
            </button>

            <button
              type="button"
              onClick={() =>
                unlocked ? void lockEditing() : openUnlockModal()
              }
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                unlocked
                  ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30"
                  : "border-white/15 bg-white/5 text-white/75 hover:bg-white/15 hover:text-white"
              }`}
              title={
                unlocked
                  ? "Editing unlocked (click to lock)"
                  : "Unlock family editing mode"
              }
            >
              {unlocked ? (
                <>
                  <Unlock className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Unlocked</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Edit Mode</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSurpriseMe}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-saffron-400/60 bg-saffron-400/10 px-3 py-1.5 text-xs font-semibold text-saffron-400 transition hover:bg-saffron-400 hover:text-navy-950 sm:px-3.5 sm:text-sm"
              title="Pick a random recipe to cook"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Surprise Me</span>
            </button>
          </div>
        </div>
      </header>

      {creating && (
        <RecipeEditorModal
          mode="create"
          onClose={() => setCreating(false)}
          onSaved={(saved) => {
            setCreating(false);
            router.push(`/recipes/${saved.slug}`);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
