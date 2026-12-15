import { clerkMiddleware } from "@clerk/nextjs/server";

// All recipes are publicly readable without login; write permissions are
// enforced per-route via Clerk session + Admin/Editor permission checks.
export default clerkMiddleware();

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
