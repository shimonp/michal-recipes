"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Shuffle } from "lucide-react";
import { RECIPES } from "@/data/recipes";

interface NavbarProps {
  currentSlug?: string;
}

export function Navbar({ currentSlug }: NavbarProps) {
  const router = useRouter();

  const handleSurpriseMe = () => {
    const pool = currentSlug
      ? RECIPES.filter((r) => r.slug !== currentSlug)
      : RECIPES;
    const random = pool[Math.floor(Math.random() * pool.length)];
    if (random) {
      router.push(`/recipes/${random.slug}`);
    }
  };

  return (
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

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="hidden rounded-full px-3.5 py-1.5 text-sm font-medium text-white/85 transition hover:bg-white/10 hover:text-white sm:inline-flex"
          >
            All Recipes
          </Link>
          <button
            type="button"
            onClick={handleSurpriseMe}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-saffron-400/60 bg-saffron-400/10 px-3.5 py-1.5 text-xs font-semibold text-saffron-400 transition hover:bg-saffron-400 hover:text-navy-950 sm:text-sm"
            title="Pick a random recipe to cook"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Surprise Me</span>
          </button>
        </div>
      </div>
    </header>
  );
}
