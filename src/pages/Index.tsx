import HeroSection from "@/components/home/HeroSection";
import HomeCelebrationBanner from "@/components/home/HomeCelebrationBanner";
import QuickLinksSection from "@/components/home/QuickLinksSection";
import AboutSection from "@/components/home/AboutSection";
import LeadershipSection from "@/components/home/LeadershipSection";
import FacilitiesSection from "@/components/home/FacilitiesSection";
import EventsSection from "@/components/home/EventsSection";
import GallerySection from "@/components/home/GallerySection";
import CTASection from "@/components/home/CTASection";

const Index = () => {
  return (
    <>
      <HeroSection />
      <HomeCelebrationBanner />
      <QuickLinksSection />
      <AboutSection />
      <LeadershipSection />
      <FacilitiesSection />
      <EventsSection />
      <GallerySection />
      <CTASection />
    </>
  );
};

export default Index;
