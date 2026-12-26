import { Backends } from "@/components/landing/Backends";
import { Chapters } from "@/components/landing/Chapters";
import { ConfigSection } from "@/components/landing/ConfigSection";
import { Faq } from "@/components/landing/Faq";
import { FeatureMosaic } from "@/components/landing/FeatureMosaic";
import { Finale } from "@/components/landing/Finale";
import { Hero } from "@/components/landing/Hero";
import { PluginWall } from "@/components/landing/PluginWall";
import { Statement } from "@/components/landing/Statement";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Statement />
      <Chapters />
      <FeatureMosaic />
      <ConfigSection />
      <PluginWall />
      <Backends />
      <Faq />
      <Finale />
    </>
  );
}
