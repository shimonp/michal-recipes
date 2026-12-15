import Link from "next/link";
import { ShieldAlert, LogIn } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { AdminPanel } from "@/components/AdminPanel";
import { getCurrentUserSession } from "@/lib/auth";
import { ADMIN_EMAIL } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getCurrentUserSession();

  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar />
      {session.isAdmin ? (
        <AdminPanel adminEmail={session.email ?? ADMIN_EMAIL} />
      ) : (
        <main className="mx-auto max-w-lg px-4 py-20 text-center">
          <div className="rounded-3xl border border-cream-200 bg-white p-8 shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-navy-900 text-saffron-400">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-serif text-3xl font-semibold text-navy-950">
              Admin Access Only
            </h1>
            {!session.signedIn ? (
              <>
                <p className="mt-2 text-sm text-navy-700/80">
                  Please sign in with the Admin account (
                  <span className="font-semibold text-navy-950">
                    {ADMIN_EMAIL}
                  </span>
                  ) to invite family members and manage edit permissions.
                </p>
                <Link
                  href="/sign-in"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
                >
                  <LogIn className="h-4 w-4 text-saffron-400" />
                  <span>Sign In as Admin</span>
                </Link>
              </>
            ) : (
              <>
                <p className="mt-2 text-sm text-navy-700/80">
                  You are signed in as{" "}
                  <span className="font-semibold text-navy-950">
                    {session.email}
                  </span>
                  . Only the Admin account ({ADMIN_EMAIL}) can access this
                  console.
                </p>
                <Link
                  href="/"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
                >
                  Back to Recipes
                </Link>
              </>
            )}
          </div>
        </main>
      )}
    </div>
  );
}
