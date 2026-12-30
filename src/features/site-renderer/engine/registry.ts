import { aboutPlugin } from "../plugins/core/about.plugin";
import { announcementPlugin } from "../plugins/core/announcement.plugin";
import { cataloguePlugin } from "../plugins/core/catalogue.plugin";
import { contactPlugin } from "../plugins/core/contact.plugin";
import { faqPlugin } from "../plugins/core/faq.plugin";
import { footerPlugin } from "../plugins/core/footer.plugin";
import { galleryPlugin } from "../plugins/core/gallery.plugin";
import { headerPlugin } from "../plugins/core/header.plugin";
import { heroPlugin } from "../plugins/core/hero.plugin";
import { highlightsPlugin } from "../plugins/core/highlights.plugin";
import { quickInfoPlugin } from "../plugins/core/quick-info.plugin";
import { reviewsPlugin } from "../plugins/core/reviews.plugin";
import { schedulePlugin } from "../plugins/core/schedule.plugin";
import { teamPlugin } from "../plugins/core/team.plugin";
import type { SectionPlugin } from "./types";

/**
 * Central plugin registry for the Shared Section Engine.
 * Register all core shared plugins here. Future niche plugins (e.g.
 * `pincode_checker`, `bmi_calculator`, `live_gold_rates`) plug straight into
 * this same Map with zero changes to SiteRenderer or resolver.ts.
 */
const REGISTERED_PLUGINS: SectionPlugin[] = [
  announcementPlugin,
  headerPlugin,
  heroPlugin,
  quickInfoPlugin,
  highlightsPlugin,
  cataloguePlugin,
  schedulePlugin,
  galleryPlugin,
  teamPlugin,
  aboutPlugin,
  reviewsPlugin,
  faqPlugin,
  contactPlugin,
  footerPlugin,
];

export const sectionPluginRegistry = new Map<string, SectionPlugin>(
  REGISTERED_PLUGINS.map((plugin) => [plugin.key, plugin])
);
