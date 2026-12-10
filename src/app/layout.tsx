import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "E-Book Marketplace | Discover, Buy & Read Digital Books",
  description: "A premier multi-vendor digital e-book marketplace for authors, publishers, and readers.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "E-Book Marketplace",
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="theme-color" content="#1a2332" />
      </head>
      <body className="min-h-screen flex flex-col">{children}</body>
    </html>
  );
}

