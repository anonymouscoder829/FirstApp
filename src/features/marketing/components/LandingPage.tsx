import { BookDemoSection } from "./BookDemoSection";
import { FaqSection } from "./FaqSection";
import { FeaturesSection } from "./FeaturesSection";
import { HeroSection } from "./HeroSection";
import { HowItWorksSection } from "./HowItWorksSection";
import { MarketingFooter } from "./MarketingFooter";
import { MarketingHeader } from "./MarketingHeader";
import { PricingSection } from "./PricingSection";
import { TaglineStrip } from "./TaglineStrip";
import { ThemesSection } from "./ThemesSection";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-[#111319]">
      <MarketingHeader />

      <main>
        <HeroSection />
        <TaglineStrip />
        <HowItWorksSection />
        <ThemesSection />
        <FeaturesSection />
        <PricingSection />
        <FaqSection />
        <BookDemoSection />
      </main>

      <MarketingFooter />
    </div>
  );
}
