import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChristConnect - Discover Campus Events",
  description: "Your unified platform for discovering and engaging with campus activities, fests, workshops, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
