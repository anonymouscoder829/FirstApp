import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Elite — Websites for local businesses",
  description:
    "Pick a ready-made theme for your bakery, gym or salon. We set it up, you manage it from your own admin panel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
