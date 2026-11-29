import { createFileRoute } from "@tanstack/react-router";
import { JourneySection } from "@/components/site/Journey";
import { BusinessEdgeSection } from "@/components/site/BusinessEdge";
import { AboutSection, ContactSection, HomeSection, PortfolioSection, ProjectCta, QualificationSection, ServicesSection, SkillsSection, TestimonialSection } from "@/components/site/Sections";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Roberto Carcamo — Fullstack Developer" },
      { name: "description", content: "Hi, I am Roberto Carcamo, a fullstack developer. See my skills, experience, services and recent work." },
      { property: "og:title", content: "Roberto Carcamo — Fullstack Developer" },
      { property: "og:description", content: "Skills, experience, services and recent work of fullstack developer Roberto Carcamo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <HomeSection />
      <AboutSection />
      <JourneySection />
      <BusinessEdgeSection />
      <SkillsSection />
      <QualificationSection />
      <ServicesSection />
      <PortfolioSection />
      <TestimonialSection />
      <ProjectCta />
      <ContactSection />
      <Footer />
    </>
  );
}
