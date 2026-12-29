import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `My Website Admin — ${siteConfig.name}`,
  robots: {
    index: false,
    follow: false,
  },
};

export default function TenantAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
