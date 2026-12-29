import type {
  FaqItem,
  FeatureItem,
  PricingPlan,
  StepItem,
  ThemePreviewCard,
} from "@/types/marketing";

export const howItWorksSteps: StepItem[] = [
  {
    number: "1",
    title: "Tell us about your business",
    description:
      "Share your business name, the web address you want, your email and phone.",
  },
  {
    number: "2",
    title: "We set up your site",
    description:
      "We pick your theme, create your address and give you your admin login.",
  },
  {
    number: "3",
    title: "Manage it yourself",
    description:
      "Update your menu, plans, photos and offers from your own admin panel.",
  },
];

export const themePreviewCards: ThemePreviewCard[] = [
  {
    id: "bakery",
    title: "Bakery",
    description:
      "Today's specials, menu, custom cake requests and delivery areas.",
    subdomain: "hk.elite.com",
    brand: "HK Bakery",
    bannerText: "Today's specials",
    href: "#book-a-demo",
    colors: {
      canvas: "#fdf5ec",
      brand: "#a13d12",
      bannerBg: "#bf3f11",
      bannerText: "#ffffff",
      block: "#fcd8b4",
    },
  },
  {
    id: "gym",
    title: "Gym",
    description: "Plans, class timetable, trainers and free trial booking.",
    subdomain: "ironfit.elite.com",
    brand: "IronFit Gym",
    bannerText: "Book a free trial",
    href: "#book-a-demo",
    colors: {
      canvas: "#141920",
      brand: "#c8f526",
      bannerBg: "#c8f526",
      bannerText: "#111319",
      block: "#252b36",
    },
  },
  {
    id: "salon",
    title: "Salon",
    description: "Service menu, offers, stylists and appointment requests.",
    subdomain: "lumi.elite.com",
    brand: "Lumi Salon",
    bannerText: "Book your appointment",
    href: "#book-a-demo",
    colors: {
      canvas: "#faf0f5",
      brand: "#7b2253",
      bannerBg: "#7b2253",
      bannerText: "#ffffff",
      block: "#ecd0df",
    },
  },
];

export const marketingFeatures: FeatureItem[] = [
  {
    title: "Your own web address",
    description: "A subdomain such as hk.elite.com, live from day one.",
  },
  {
    title: "Admin panel",
    description: "Edit, update, delete and monitor your site any time.",
  },
  {
    title: "Enquiry inbox",
    description: "Every request from your site lands in one place.",
  },
  {
    title: "Photos and videos",
    description: "Show your work with a gallery and YouTube videos.",
  },
  {
    title: "WhatsApp button",
    description: "Customers message you in one tap, right from your site.",
  },
  {
    title: "Google reviews",
    description: "Show what customers say about you, automatically.",
  },
];

export const pricingPlans: PricingPlan[] = [
  {
    name: "Normal",
    price: "[YOUR PRICE]",
    period: "/ month",
    yearlyNote: "or [YOUR PRICE] / year",
    features: [
      "Your own subdomain",
      "Admin panel",
      "Gallery and enquiry inbox",
      "Contact and opening hours",
    ],
  },
  {
    name: "Pro",
    price: "[YOUR PRICE]",
    period: "/ month",
    yearlyNote: "or [YOUR PRICE] / year",
    badge: "Most popular",
    featured: true,
    features: [
      "Everything in Normal",
      "Google reviews",
      "WhatsApp share of your specials",
      "Extra branches",
    ],
  },
  {
    name: "Super",
    price: "[YOUR PRICE]",
    period: "/ month",
    yearlyNote: "or [YOUR PRICE] / year",
    features: [
      "Everything in Pro",
      "Your own custom domain",
      'No "Powered by Elite" link',
      "Priority support",
    ],
  },
];

export const faqItems: FaqItem[] = [
  {
    question: "Do I need technical skills?",
    answer:
      "No. We set everything up, and you update content from a simple admin panel.",
  },
  {
    question: "Can I use my own domain later?",
    answer: "Yes, on the Super plan you can connect your own domain.",
  },
  {
    question: "How do I pay?",
    answer:
      "You pay us directly, monthly or yearly. There is no online checkout on the site.",
  },
  {
    question: "What if I stop paying?",
    answer:
      "Your site shows a temporarily unavailable page until your plan is active again.",
  },
];
