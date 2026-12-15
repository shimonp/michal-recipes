import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { AppSessionProvider } from "@/components/AppSessionContext";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"
  ),
  title: "The Stepanov's Home Recipes | Family Cookbook Est. 2017",
  description:
    "Searchable family recipe book featuring The Stepanov's favorite appetizers, salads, soups, dressings, mains, and desserts—with interactive ingredient checklists, serving scaler, and cook mode.",
  openGraph: {
    title: "The Stepanov's Home Recipes",
    description:
      "Our Family Recipes (Est. 2017) — Easy-to-use, searchable digital cookbook with 110 family recipes.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      afterSignOutUrl="/"
      appearance={{
        variables: {
          colorPrimary: "#223042",
          colorForeground: "#1F2630",
          colorBackground: "#FFFFFF",
          borderRadius: "0.75rem",
        },
      }}
    >
      <html lang="en">
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link
            rel="preconnect"
            href="https://fonts.gstatic.com"
            crossOrigin="anonymous"
          />
          <link
            href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
            rel="stylesheet"
          />
        </head>
        <body className="min-h-screen bg-cream-50 text-[#1F2630] antialiased selection:bg-saffron-400/40 selection:text-navy-950">
          <AppSessionProvider>{children}</AppSessionProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
