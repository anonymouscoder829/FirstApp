import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Template Previews — Elite",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PreviewLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
