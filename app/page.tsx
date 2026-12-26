import { Backends } from "@/components/landing/Backends";
import { ConfigSection } from "@/components/landing/ConfigSection";
import { Faq } from "@/components/landing/Faq";
import { Finale } from "@/components/landing/Finale";
import { FlowSteps } from "@/components/landing/FlowSteps";
import { Hero } from "@/components/landing/Hero";
import { ChallengeMockup, SessionsMockup } from "@/components/landing/Mockups";
import { PluginWall } from "@/components/landing/PluginWall";
import { Showcase } from "@/components/landing/Showcase";
import { showcaseLinks } from "@/lib/content/landing";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Showcase title="Ask for a code only when it matters" lead="A known device signs straight in." rest="A new one, or one that crossed the world in minutes, has to prove it." links={showcaseLinks.checks}>
        <ChallengeMockup />
      </Showcase>
      <ConfigSection />
      <Showcase title="See every session, and end any of them" lead="Sessions live in your own database." rest="List, expire or revoke them, and keep a record of each sign-in." links={showcaseLinks.sessions}>
        <SessionsMockup />
      </Showcase>
      <FlowSteps />
      <PluginWall />
      <Backends />
      <Faq />
      <Finale />
    </>
  );
}
