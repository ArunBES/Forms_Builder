import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Forms Builder",
  description: "Build custom forms and generate notices & letters from templates.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen text-slate-800">
        <header className="no-print border-b bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Link href="/" className="text-lg font-semibold text-brand-700">
              Forms Builder
            </Link>
            <nav className="flex gap-6 text-sm font-medium">
              <Link href="/forms" className="hover:text-brand-600">
                Forms
              </Link>
              <Link href="/notices" className="hover:text-brand-600">
                Notices
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
