import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { EditAuthProvider } from "@/components/EditAuthContext";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"
  ),
  title: "The Stepanov's Home Recipes | Family Cookbook Est. 2017",
  description:
    "Searchable family recipe book featuring The Stepanov's favorite appetizers, salads, mains, and desserts—with interactive ingredient checklists, serving scaler, and cook mode.",
  openGraph: {
    title: "The Stepanov's Home Recipes",
    description:
      "Our Family Recipes (Est. 2017) — Easy-to-use, searchable digital cookbook.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-cream-50 text-[#1F2630] antialiased selection:bg-saffron-400/40 selection:text-navy-950">
        <EditAuthProvider>{children}</EditAuthProvider>
      </body>
    </html>
  );
}
