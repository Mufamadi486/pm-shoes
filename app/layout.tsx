import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "P&M SHOES | Step Into Your Style",
  description: "Shop sneakers at P&M SHOES. Find your next everyday pair.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-ZA"><body>{children}</body></html>;
}
