import type {
  FaqItem,
  FeatureItem,
  PricingPlan,
  StepItem,
} from "@/types/marketing";

export const howItWorksSteps: StepItem[] = [
  {
    number: "01",
    title: "Tell us about your business",
    description:
      "Share your business name, the subdomain you want, your phone number and the theme style you like.",
    meta: "~2 minutes",
    icon: "message",
  },
  {
    number: "02",
    title: "We launch your site",
    description:
      "Our team sets up your theme, connects your web address and sends your private admin login.",
    meta: "Zero coding required",
    icon: "rocket",
  },
  {
    number: "03",
    title: "Manage it yourself",
    description:
      "Update your menu, plans, photos, specials and contact details anytime from your own admin panel.",
    meta: "Phone-friendly panel",
    icon: "sliders",
  },
];

export const marketingFeatures: FeatureItem[] = [
  {
    title: "Your own web address",
    description:
      "Go live on a clean subdomain such as hk.elite.com from day one — with custom domain support on Super.",
    icon: "globe",
  },
  {
    title: "Simple admin panel",
    description:
      "Edit menus, prices, timings, offers, sections and gallery photos anytime without calling a developer.",
    icon: "layout",
  },
  {
    title: "Enquiry inbox",
    description:
      "Every custom cake request, free-trial enquiry and appointment message lands neatly in one place.",
    icon: "inbox",
  },
  {
    title: "Photos & YouTube videos",
    description:
      "Showcase your work, space and specials with an organised gallery and embedded video sections.",
    icon: "media",
  },
  {
    title: "One-tap WhatsApp button",
    description:
      "Let customers message you straight from your website with sticky mobile call and chat controls.",
    icon: "whatsapp",
  },
  {
    title: "Google reviews",
    description:
      "Highlight real feedback from your Google Business Profile to build instant trust with new visitors.",
    icon: "star",
  },
];

/**
 * Update monthlyPrice / yearlyPrice here once final plan pricing is decided.
 */
export const pricingPlans: PricingPlan[] = [
  {
    id: "normal",
    name: "Normal",
    tagline: "Everything you need to get your local business online cleanly.",
    monthlyPrice: "Custom",
    yearlyPrice: "Custom",
    monthlyNote: "Billed directly each month",
    yearlyNote: "Ask about yearly savings",
    ctaLabel: "Choose Normal",
    features: [
      "Your own subdomain address",
      "Full tenant admin panel",
      "Gallery, videos & enquiry inbox",
      "Contact details, map & opening hours",
      "One-tap WhatsApp button",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Built for growing shops that update offers and attract local leads.",
    monthlyPrice: "Custom",
    yearlyPrice: "Custom",
    monthlyNote: "Billed directly each month",
    yearlyNote: "Ask about yearly savings",
    ctaLabel: "Choose Pro",
    badge: "Most popular",
    featured: true,
    features: [
      "Everything in Normal",
      "Google reviews integration",
      "Share today's specials to WhatsApp",
      "Extra branch locations",
    ],
  },
  {
    id: "super",
    name: "Super",
    tagline: "Complete white-label presence under your own custom domain.",
    monthlyPrice: "Custom",
    yearlyPrice: "Custom",
    monthlyNote: "Billed directly each month",
    yearlyNote: "Ask about yearly savings",
    ctaLabel: "Choose Super",
    features: [
      "Everything in Pro",
      "Connect your own custom domain",
      'Remove "Powered by Elite" footer link',
      "Priority onboarding & support",
    ],
  },
];

export const faqItems: FaqItem[] = [
  {
    question: "Do I need technical skills to run my website?",
    answer:
      "Not at all. We set up your theme, subdomain and initial structure. Afterwards, you update items, offers, photos and hours from a clean admin panel designed for non-technical owners.",
  },
  {
    question: "Will my website look good on mobile phones?",
    answer:
      "Yes. Every theme is built mobile-first with quick Call, WhatsApp and enquiry buttons so customers visiting from Google Maps or Instagram can reach you in one tap.",
  },
  {
    question: "How do customer enquiries reach me?",
    answer:
      "Every enquiry submitted on your site is saved inside your admin inbox with customer name, phone number and message. Customers can also message you directly on WhatsApp.",
  },
  {
    question: "Can I use my own custom domain later?",
    answer:
      "Yes. Start immediately on your own subdomain (for example hk.elite.com), and upgrade to the Super plan whenever you are ready to connect a custom domain.",
  },
  {
    question: "How do I pay for my subscription?",
    answer:
      "Subscription fees are paid directly to us monthly or yearly. There is no payment gateway or transaction commission taken on your customer enquiries.",
  },
  {
    question: "What happens if my subscription expires?",
    answer:
      "Your website displays a polite temporarily unavailable page (HTTP 503) so search engines know it is temporary, and comes right back online once your plan is renewed.",
  },
];
