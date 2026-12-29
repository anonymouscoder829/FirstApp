import type { BusinessCategory } from "@/types/template";

export interface BusinessOwnerLabels {
  catalogueNav: string;
  catalogueTitle: string;
  catalogueSubtitle: string;
  addItemLabel: string;
  highlightsNav: string;
  highlightsTitle: string;
  highlightsSubtitle: string;
  addHighlightLabel: string;
  highlightSingular: string;
  requestsNav: string;
  requestsTitle: string;
  requestsSubtitle: string;
  scheduleNav: string;
  scheduleTitle: string;
  scheduleSubtitle: string;
  addScheduleLabel: string;
  teamNav: string;
  teamTitle: string;
  teamSubtitle: string;
  addTeamLabel: string;
  teamOptional: boolean;
  quickPostAction: string;
  quickAddItemAction: string;
}

/**
 * Plain-English labels tailored to each Business Type — zero developer jargon.
 */
export const businessLabels: Record<BusinessCategory, BusinessOwnerLabels> = {
  bakery: {
    catalogueNav: "Menu",
    catalogueTitle: "Your Menu",
    catalogueSubtitle:
      "Update prices, weights, veg/eggless tags and mark sold-out items in one tap.",
    addItemLabel: "Add menu item",
    highlightsNav: "Today's Specials",
    highlightsTitle: "Today's Specials",
    highlightsSubtitle:
      "Keep your regulars checking back every morning and share straight to WhatsApp status.",
    addHighlightLabel: "Post a special",
    highlightSingular: "special",
    requestsNav: "Cake Orders",
    requestsTitle: "Cake Orders & Enquiries",
    requestsSubtitle:
      "Every custom cake order and message from your website lands right here.",
    scheduleNav: "Hours & Cut-off",
    scheduleTitle: "Opening Hours & Cut-off",
    scheduleSubtitle:
      "Let customers know when ovens open and how early to pre-order custom cakes.",
    addScheduleLabel: "Add timing slot",
    teamNav: "Bakers",
    teamTitle: "Your Bakers",
    teamSubtitle:
      "Optional section — showcase the people behind your daily bakes, or hide it in Page Sections.",
    addTeamLabel: "Add baker",
    teamOptional: true,
    quickPostAction: "Post today's special",
    quickAddItemAction: "Add menu item",
  },
  gym: {
    catalogueNav: "Plans & Pricing",
    catalogueTitle: "Membership Plans",
    catalogueSubtitle:
      "Keep monthly, quarterly and personal training plans clear and up to date.",
    addItemLabel: "Add plan",
    highlightsNav: "Weekly Offers",
    highlightsTitle: "Weekly Offers",
    highlightsSubtitle:
      "Promote limited-time offers and new batches, then share them directly to WhatsApp.",
    addHighlightLabel: "Post an offer",
    highlightSingular: "offer",
    requestsNav: "Trial Requests",
    requestsTitle: "Free Trial Requests",
    requestsSubtitle:
      "Call or WhatsApp prospects quickly while their motivation is high.",
    scheduleNav: "Timetable",
    scheduleTitle: "Class & Batch Timetable",
    scheduleSubtitle:
      "Share morning and evening batches so visitors can pick the slot that fits their day.",
    addScheduleLabel: "Add batch",
    teamNav: "Trainers",
    teamTitle: "Your Trainers",
    teamSubtitle:
      "Introduce your coaches and their specialties to build confidence before a first visit.",
    addTeamLabel: "Add trainer",
    teamOptional: false,
    quickPostAction: "Post weekly offer",
    quickAddItemAction: "Add gym plan",
  },
  salon: {
    catalogueNav: "Services",
    catalogueTitle: "Service Menu",
    catalogueSubtitle:
      "Organise haircuts, skin rituals, bridal combos and prices cleanly.",
    addItemLabel: "Add service",
    highlightsNav: "Offers & Combos",
    highlightsTitle: "Offers & Packages",
    highlightsSubtitle:
      "Highlight seasonal combos and bridal specials — share straight to WhatsApp status.",
    addHighlightLabel: "Post an offer",
    highlightSingular: "offer",
    requestsNav: "Appointments",
    requestsTitle: "Appointment Requests",
    requestsSubtitle:
      "Confirm preferred slots and answer questions in one tap on WhatsApp.",
    scheduleNav: "Working Hours",
    scheduleTitle: "Studio Working Hours",
    scheduleSubtitle:
      "Display opening times, weekly holidays and peak-hour booking notes.",
    addScheduleLabel: "Add timing slot",
    teamNav: "Stylists",
    teamTitle: "Your Stylists",
    teamSubtitle:
      "Showcase senior stylists, makeup artists and skincare specialists.",
    addTeamLabel: "Add stylist",
    teamOptional: false,
    quickPostAction: "Post combo offer",
    quickAddItemAction: "Add service",
  },
};
