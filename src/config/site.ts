export const siteConfig = {
  name: "Elite",
  title: "Elite — Websites for local businesses",
  description:
    "Pick a ready-made theme for your bakery, gym or salon. We set it up, you manage it from your own admin panel, and customers reach you by call, WhatsApp or enquiry.",
  copyright: `© ${new Date().getFullYear()} Elite. All rights reserved.`,
  navLinks: [
    { label: "Themes", href: "/#themes" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Plans", href: "/#plans" },
    { label: "FAQ", href: "/#faq" },
  ],
  footerLinks: {
    product: [
      { label: "Themes", href: "/#themes" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Plans", href: "/#plans" },
      { label: "FAQ", href: "/#faq" },
    ],
    businessTypes: [
      { label: "Bakery websites", href: "/preview/bakery/warm-oven" },
      { label: "Gym websites", href: "/preview/gym/iron" },
      { label: "Salon websites", href: "/preview/salon/luxe" },
      { label: "Browse all themes", href: "/preview" },
    ],
    legal: [
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Book a demo", href: "/#book-a-demo" },
    ],
  },
} as const;
