import { Hero } from "@/components/landing/Hero";
import { FeatureGrid } from "@/components/landing/FeatureGrid";
import { ConfigSection } from "@/components/landing/ConfigSection";
import { PluginMarquee } from "@/components/landing/PluginMarquee";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Backends } from "@/components/landing/Backends";
import { Faq } from "@/components/landing/Faq";
import { CallToAction } from "@/components/landing/CallToAction";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeatureGrid />
      <ConfigSection />
      <PluginMarquee />
      <HowItWorks />
      <Backends />
      <Faq />
      <CallToAction />
    </>
  );
}
