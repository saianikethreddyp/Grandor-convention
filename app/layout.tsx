import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

const figtree = localFont({
  variable: "--font-figtree",
  src: [
    { path: "../public/fonts/Figtree-Regular.ttf", weight: "400" },
    { path: "../public/fonts/Figtree-Medium.ttf", weight: "500" },
    { path: "../public/fonts/Figtree-SemiBold.ttf", weight: "600" },
    { path: "../public/fonts/Figtree-Bold.ttf", weight: "700" },
  ],
});

export const metadata: Metadata = {
  title: "Convention Centre Booking & Quotation System",
  description: "Internal booking and quotation tool",
  robots: { index: false, follow: false },
  icons: { icon: "/logo.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={figtree.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
