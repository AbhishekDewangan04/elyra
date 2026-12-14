import { createFileRoute } from "@tanstack/react-router";
import Nav from "@/components/site/Nav";
import Footer from "@/components/site/Footer";
import { Backdrop } from "@/components/site/ui";
import Hero from "@/components/landing/Hero";
import TrustStrip from "@/components/landing/TrustStrip";
import StatsBand from "@/components/landing/StatsBand";
import FeatureStrip from "@/components/landing/FeatureStrip";
import HowItWorks from "@/components/landing/HowItWorks";
import LensesPreview from "@/components/landing/LensesPreview";
import Testimonials from "@/components/landing/Testimonials";
import FAQ from "@/components/landing/FAQ";
import FinalCTA from "@/components/landing/FinalCTA";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Elyra · Think faster" },
      {
        property: "og:title",
        content: "Elyra · A personal AI assistant that remembers",
      },
      {
        property: "og:description",
        content:
          "Elyra is a personal AI assistant that remembers what matters, explains in plain language, and helps you finish real work.",
      },
      { property: "og:url", content: "/" },
      { name: "twitter:title", content: "Elyra · A personal AI assistant that remembers" },
      {
        name: "description",
        content:
          "Elyra is a personal AI assistant that remembers what matters, explains in plain language, and helps you finish real work.",
      },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-background">
      <Backdrop />
      <div className="relative">
        <Nav />
        <main>
          <Hero />
          <TrustStrip />
          <StatsBand />
          <FeatureStrip />
          <HowItWorks />
          <LensesPreview />
          <Testimonials />
          <FAQ />
          <FinalCTA />
        </main>
        <Footer />
      </div>
    </div>
  );
}