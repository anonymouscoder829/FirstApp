import { BookDemoSection } from "./BookDemoSection";
import { DemoSelectionProvider } from "./DemoSelectionContext";
import { FaqSection } from "./FaqSection";
import { FeaturesSection } from "./FeaturesSection";
import { HeroSection } from "./HeroSection";
import { HowItWorksSection } from "./HowItWorksSection";
import { LandingAssistantWidget } from "./LandingAssistantWidget";
import { MarketingFooter } from "./MarketingFooter";
import { MarketingHeader } from "./MarketingHeader";
import { PricingSection } from "./PricingSection";
import { TaglineStrip } from "./TaglineStrip";
import { ThemePreviewModal } from "./ThemePreviewModal";
import { ThemesSection } from "./ThemesSection";

export function LandingPage() {
  return (
    <DemoSelectionProvider>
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
        <ThemePreviewModal />
        <LandingAssistantWidget />
      </div>
    </DemoSelectionProvider>
  );
}
