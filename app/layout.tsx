import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OG Travels — Go beyond the itinerary",
  description: "Thoughtful flights, boutique stays and local experiences, brought together in one journey.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
