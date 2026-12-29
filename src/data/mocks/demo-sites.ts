// Temporary mock tenant data — swap with database/API queries once connected.
import type { SiteContent } from "@/types/site";
import type { BusinessCategory } from "@/types/template";

export const demoSites: Record<BusinessCategory, SiteContent> = {
  bakery: {
    category: "bakery",
    businessName: "HK Bakery",
    subdomain: "hk.elite.com",
    tagline:
      "Baked fresh every morning with real butter, heritage flour, and zero shortcuts.",
    aboutHeading: "Small-batch baking since 2012",
    aboutText:
      "Every loaf, pastry, and celebration cake is handmade in our neighbourhood kitchen. Pre-order custom cakes directly on WhatsApp or stop by while the ovens are warm.",
    ctaLabel: "Order on WhatsApp",
    navLinks: [
      { label: "Menu", href: "#catalog" },
      { label: "Story", href: "#about" },
      { label: "Contact", href: "#contact" },
    ],
    slides: [
      {
        eyebrow: "Fresh from the oven",
        title: "Today's morning bake is ready",
        subtitle:
          "Warm sourdough loaves, cardamom butter buns, and rich plum cakes made before sunrise.",
        ctaLabel: "Explore menu",
        gradient:
          "linear-gradient(135deg, rgba(124,63,29,0.88), rgba(45,25,15,0.92))",
      },
      {
        eyebrow: "Custom orders",
        title: "Celebration cakes built to order",
        subtitle:
          "Birthdays, weddings, and weekend gatherings. Choose your flavour and pick up fresh.",
        ctaLabel: "View cakes",
        gradient:
          "linear-gradient(135deg, rgba(217,79,130,0.88), rgba(110,36,68,0.9))",
      },
      {
        eyebrow: "Weekend box",
        title: "Pastry assortment for the table",
        subtitle:
          "Mix croissants, cinnamon rolls, and fruit tarts in a gift-ready box.",
        ctaLabel: "Order a box",
        gradient:
          "linear-gradient(135deg, rgba(78,56,42,0.9), rgba(28,24,20,0.94))",
      },
    ],
    catalogHeading: "Menu & Daily Bakes",
    catalogSubheading: "Handmade daily. Availability updates every morning.",
    items: [
      {
        id: "b1",
        name: "Country Sourdough",
        category: "Breads",
        price: "₹280",
        description: "Naturally leavened 24-hour loaf with a blistered crust.",
        badge: "Popular",
      },
      {
        id: "b2",
        name: "Garlic Herb Focaccia",
        category: "Breads",
        price: "₹220",
        description:
          "Olive oil flatbread topped with rosemary and roasted garlic.",
      },
      {
        id: "b3",
        name: "Cardamom Butter Buns",
        category: "Pastries",
        price: "₹140",
        description:
          "Soft brioche spirals glazed with raw sugar and crushed spice.",
        badge: "Fresh",
      },
      {
        id: "b4",
        name: "Almond Croissant",
        category: "Pastries",
        price: "₹190",
        description:
          "Flaky laminated pastry filled with toasted almond frangipane.",
      },
      {
        id: "b5",
        name: "Classic Plum Cake",
        category: "Cakes",
        price: "₹650",
        description:
          "Rich spiced fruit loaf steeped in citrus peel and warm honey.",
        badge: "Bestseller",
      },
      {
        id: "b6",
        name: "Belgian Chocolate Truffle",
        category: "Cakes",
        price: "₹1,200",
        description:
          "Three-layer dark cocoa sponge finished with silky ganache.",
      },
    ],
    highlights: [
      { label: "Daily bake starts", value: "5:00 AM" },
      { label: "Custom cake notice", value: "24 Hours" },
      { label: "Google rating", value: "4.9 / 5" },
    ],
    contact: {
      address: "42 Market Street, Indiranagar",
      phone: "+91 98765 43210",
      hours: "Daily, 7:00 AM – 8:30 PM",
      whatsapp: "https://wa.me/919876543210",
    },
  },

  gym: {
    category: "gym",
    businessName: "IronFit Gym",
    subdomain: "ironfit.elite.com",
    tagline:
      "Strength equipment, guided classes, and coaching built around your schedule.",
    aboutHeading: "Train with focus and real coaching",
    aboutText:
      "Whether you are stepping onto the floor for the first time or chasing a new personal best, our certified trainers and structured programs keep you progressing.",
    ctaLabel: "Book a free trial",
    navLinks: [
      { label: "Programs", href: "#catalog" },
      { label: "Facility", href: "#about" },
      { label: "Contact", href: "#contact" },
    ],
    slides: [
      {
        eyebrow: "Strength & Conditioning",
        title: "Build strength that lasts",
        subtitle:
          "Free weights, power racks, and coached small-group sessions six days a week.",
        ctaLabel: "View plans",
        gradient:
          "linear-gradient(135deg, rgba(225,29,42,0.82), rgba(12,12,13,0.94))",
      },
      {
        eyebrow: "7-day pass",
        title: "Try a free session this week",
        subtitle:
          "Meet a coach, tour the floor, and find the training rhythm that fits your goal.",
        ctaLabel: "Claim free trial",
        gradient:
          "linear-gradient(135deg, rgba(35,55,20,0.92), rgba(14,18,23,0.95))",
      },
      {
        eyebrow: "Mobility & Recovery",
        title: "Move better, recover stronger",
        subtitle:
          "Balanced breathwork, guided stretching, and calm evening classes included.",
        ctaLabel: "See schedule",
        gradient:
          "linear-gradient(135deg, rgba(45,95,78,0.88), rgba(22,38,32,0.92))",
      },
    ],
    catalogHeading: "Plans & Training Programs",
    catalogSubheading: "Flexible memberships with zero hidden lock-ins.",
    items: [
      {
        id: "g1",
        name: "Monthly Floor Access",
        category: "Memberships",
        price: "₹2,500",
        description: "Full access to weights, cardio zone, and locker rooms.",
      },
      {
        id: "g2",
        name: "Quarterly Pro",
        category: "Memberships",
        price: "₹6,500",
        description:
          "Floor access plus unlimited group HIIT and mobility classes.",
        badge: "Popular",
      },
      {
        id: "g3",
        name: "Strength Foundations",
        category: "Classes",
        price: "Included",
        description: "Coach-led barbell technique class every Mon, Wed, Fri.",
      },
      {
        id: "g4",
        name: "HIIT Conditioning",
        category: "Classes",
        price: "Included",
        description:
          "45-minute metabolic circuit built for stamina and agility.",
        badge: "High Energy",
      },
      {
        id: "g5",
        name: "1-on-1 Personal Training",
        category: "Coaching",
        price: "₹1,200",
        description: "Custom programming and form coaching per single session.",
      },
      {
        id: "g6",
        name: "Transformation Pack (12 Sessions)",
        category: "Coaching",
        price: "₹12,000",
        description:
          "Dedicated trainer, nutrition check-ins, and monthly tracking.",
        badge: "Best Value",
      },
    ],
    highlights: [
      { label: "Training floor", value: "6,500 sq ft" },
      { label: "Certified coaches", value: "12" },
      { label: "Weekly classes", value: "36+" },
    ],
    contact: {
      address: "18 Residency Road, 2nd Floor",
      phone: "+91 98765 11223",
      hours: "Mon–Sat, 5:30 AM – 10:00 PM",
      whatsapp: "https://wa.me/919876511223",
    },
  },

  salon: {
    category: "salon",
    businessName: "Lumi Salon",
    subdomain: "lumi.elite.com",
    tagline:
      "Thoughtful hair, skin, and grooming rituals in a calm studio setting.",
    aboutHeading: "Craft, care, and unhurried appointments",
    aboutText:
      "Our senior stylists combine clean products with tailored consultations so every visit leaves you feeling rested, polished, and completely yourself.",
    ctaLabel: "Book appointment",
    navLinks: [
      { label: "Services", href: "#catalog" },
      { label: "Studio", href: "#about" },
      { label: "Contact", href: "#contact" },
    ],
    slides: [
      {
        eyebrow: "Signature Studio",
        title: "Precision cuts & luminous colour",
        subtitle:
          "Bespoke consultations with senior stylists using gentle botanical formulas.",
        ctaLabel: "View services",
        gradient:
          "linear-gradient(135deg, rgba(64,46,24,0.9), rgba(14,12,10,0.94))",
      },
      {
        eyebrow: "Bridal & Events",
        title: "Effortless styling for special days",
        subtitle:
          "Trial sessions, luminous makeup, and private suite bookings available.",
        ctaLabel: "Book consultation",
        gradient:
          "linear-gradient(135deg, rgba(154,59,97,0.88), rgba(66,28,45,0.92))",
      },
      {
        eyebrow: "Skin Rituals",
        title: "Restore calm and radiance",
        subtitle:
          "Hydrating facials, scalp therapy, and restorative weekend treatments.",
        ctaLabel: "Explore menu",
        gradient:
          "linear-gradient(135deg, rgba(45,50,58,0.92), rgba(20,23,28,0.95))",
      },
    ],
    catalogHeading: "Services & Rituals",
    catalogSubheading: "Transparent pricing with complimentary consultation.",
    items: [
      {
        id: "s1",
        name: "Signature Haircut & Style",
        category: "Hair",
        price: "₹950",
        description:
          "Consultation, soothing wash, precision cut, and blowout.",
        badge: "Popular",
      },
      {
        id: "s2",
        name: "Dimensional Balayage",
        category: "Hair",
        price: "₹4,800",
        description: "Hand-painted highlights tailored to your natural tone.",
      },
      {
        id: "s3",
        name: "Hydra Glow Facial",
        category: "Skin",
        price: "₹2,200",
        description:
          "Deep cleanse, gentle exfoliation, and botanical hydration mask.",
        badge: "Guest Favourite",
      },
      {
        id: "s4",
        name: "Calming Scalp Therapy",
        category: "Skin",
        price: "₹1,400",
        description:
          "Warm oil massage, steam infusion, and tension-relief ritual.",
      },
      {
        id: "s5",
        name: "Gel Manicure & Shaping",
        category: "Nails",
        price: "₹1,100",
        description: "Cuticle care, sculpting, and long-wear glossy finish.",
      },
      {
        id: "s6",
        name: "Bridal Styling Trial",
        category: "Events",
        price: "₹3,500",
        description: "90-minute hair and makeup preview with our lead artist.",
      },
    ],
    highlights: [
      { label: "Senior stylists", value: "8" },
      { label: "Client rating", value: "4.9 / 5" },
      { label: "Studio hours", value: "10 AM – 8 PM" },
    ],
    contact: {
      address: "9 Lavelle Avenue, Ground Floor",
      phone: "+91 98765 99887",
      hours: "Tue–Sun, 10:00 AM – 8:00 PM",
      whatsapp: "https://wa.me/919876599887",
    },
  },
};
