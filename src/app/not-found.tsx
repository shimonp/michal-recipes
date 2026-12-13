import Link from "next/link";
import { Navbar } from "@/components/Navbar";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar />
      <main className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-saffron-600">
          Page Not Found
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-navy-950">
          Recipe Not Found
        </h1>
        <p className="mt-3 text-sm text-navy-700/80">
          We couldn&apos;t find that recipe in The Stepanov&apos;s Family
          Cookbook.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-full bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
        >
          Browse All Recipes
        </Link>
      </main>
    </div>
  );
}
