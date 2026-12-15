import { SignUp } from "@clerk/nextjs";
import { Navbar } from "@/components/Navbar";

export const dynamic = "force-dynamic";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar />
      <main className="mx-auto flex max-w-lg flex-col items-center px-4 py-12 sm:py-16">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron-600">
            The Stepanov&apos;s Family Cookbook
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-navy-950 sm:text-4xl">
            Create Account
          </h1>
          <p className="mt-2 max-w-md text-sm text-navy-700/80">
            Join with Google, Facebook, or your email—no extra profile details
            needed. Your email address will serve as your username.
          </p>
        </div>

        <SignUp
          routing="path"
          path="/sign-up"
          signInUrl="/sign-in"
          fallbackRedirectUrl="/"
        />
      </main>
    </div>
  );
}
