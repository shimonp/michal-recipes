import { SignIn } from "@clerk/nextjs";
import { Navbar } from "@/components/Navbar";

export const dynamic = "force-dynamic";

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar />
      <main className="mx-auto flex max-w-lg flex-col items-center px-4 py-12 sm:py-16">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron-600">
            The Stepanov&apos;s Family Cookbook
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-navy-950 sm:text-4xl">
            Sign In
          </h1>
          <p className="mt-2 max-w-md text-sm text-navy-700/80">
            Sign in with Google, Facebook, or your email to contribute new
            recipes—or edit recipes if you&apos;ve been granted editor access.
            Your email is used as your username.
          </p>
        </div>

        <SignIn
          routing="path"
          path="/sign-in"
          signUpUrl="/sign-up"
          fallbackRedirectUrl="/"
        />
      </main>
    </div>
  );
}
