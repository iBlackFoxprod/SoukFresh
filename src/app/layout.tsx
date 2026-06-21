import type { Metadata } from "next";
import { AppProvider } from "../context/AppContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "SoukFresh | Casablanca Grocery & Fruit Delivery",
  description: "Fresh fruits, vegetables, organic greens, and daily essentials delivered across Casablanca (Maarif, Anfa, Ain Diab, California) within 45 minutes. Pay Cash on Delivery.",
  keywords: ["SoukFresh", "Casablanca Delivery", "Fruits Casablanca", "Légumes Casablanca", "Morocco Grocery Online", "Organic Farm Casablanca", "Maarif", "Anfa"],
  authors: [{ name: "SoukFresh Team" }],
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body className="antialiased select-none">
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
