"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import {
  BookOpen,
  LogIn,
  Plus,
  ShieldCheck,
  Shuffle,
} from "lucide-react";
import { RECIPES } from "@/data/recipes";
import { useAppSession } from "@/components/AppSessionContext";
import { RecipeEditorModal } from "@/components/RecipeEditorModal";

interface NavbarProps {
  currentSlug?: string;
  allSlugs?: string[];
}

export function Navbar({ currentSlug, allSlugs }: NavbarProps) {
  const router = useRouter();
  const { signedIn, email, isAdmin, canEdit, loading } = useAppSession();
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

  const handleAddRecipeClick = () => {
    if (signedIn) {
      setCreating(true);
    } else {
      router.push("/sign-in");
    }
  };

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-navy-800/40 bg-navy-900/95 text-white backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-3 focus:outline-none"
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
            <button
              type="button"
              onClick={handleAddRecipeClick}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:border-saffron-400/60 hover:bg-white/15 sm:text-sm"
              title={
                signedIn
                  ? "Add a new recipe to the family cookbook"
                  : "Sign in to add a new recipe"
              }
            >
              <Plus className="h-3.5 w-3.5 text-saffron-400" />
              <span className="hidden sm:inline">Add Recipe</span>
              <span className="sm:hidden">Add</span>
            </button>

            <button
              type="button"
              onClick={handleSurpriseMe}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-saffron-400/50 bg-saffron-400/10 px-3 py-1.5 text-xs font-semibold text-saffron-400 transition hover:bg-saffron-400 hover:text-navy-950 sm:text-sm"
              title="Pick a random recipe to cook"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Surprise Me</span>
            </button>

            {isAdmin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-full border border-saffron-400 bg-saffron-400 px-3 py-1.5 text-xs font-bold text-navy-950 shadow-xs transition hover:bg-saffron-500 sm:text-sm"
                title="Manage family invitations and editor permissions"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin</span>
              </Link>
            )}

            {!loading && signedIn ? (
              <div className="flex items-center gap-2 rounded-full border border-white/15 bg-navy-950/50 py-1 pl-3 pr-1.5">
                <div className="hidden max-w-[180px] flex-col text-right leading-tight lg:flex">
                  <span
                    className="truncate text-xs font-medium text-white"
                    title={email ?? undefined}
                  >
                    {email}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-saffron-400/90">
                    {isAdmin ? "Admin" : canEdit ? "Editor" : "Contributor"}
                  </span>
                </div>
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: "h-7 w-7",
                    },
                  }}
                />
              </div>
            ) : !loading ? (
              <Link
                href="/sign-in"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-950 transition hover:bg-cream-100 sm:text-sm"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </Link>
            ) : null}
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
