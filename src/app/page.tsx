import dynamic from "next/dynamic";
import { HeroSection } from "@/components/HeroSection";
import { Navbar } from "@/components/Navbar";

// Defer non-critical below-the-fold JS hydration while preserving SSR HTML & layout
const AboutSection = dynamic(() =>
  import("@/components/AboutSection").then((m) => m.AboutSection)
);
const SignatureServicesSection = dynamic(() =>
  import("@/components/SignatureServicesSection").then(
    (m) => m.SignatureServicesSection
  )
);
const ExtensionsSection = dynamic(() =>
  import("@/components/ExtensionsSection").then((m) => m.ExtensionsSection)
);
const BridalSection = dynamic(() =>
  import("@/components/BridalSection").then((m) => m.BridalSection)
);
const GallerySection = dynamic(() =>
  import("@/components/GallerySection").then((m) => m.GallerySection)
);
const ExperienceSection = dynamic(() =>
  import("@/components/ExperienceSection").then((m) => m.ExperienceSection)
);
const TestimonialsSection = dynamic(() =>
  import("@/components/TestimonialsSection").then((m) => m.TestimonialsSection)
);
const FaqSection = dynamic(() =>
  import("@/components/FaqSection").then((m) => m.FaqSection)
);
const BookingSection = dynamic(() =>
  import("@/components/BookingSection").then((m) => m.BookingSection)
);
const Footer = dynamic(() =>
  import("@/components/Footer").then((m) => m.Footer)
);

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="relative z-10">
        <HeroSection />
        <AboutSection />
        <SignatureServicesSection />
        <ExtensionsSection />
        <BridalSection />
        <GallerySection />
        <ExperienceSection />
        <TestimonialsSection />
        <FaqSection />
        <BookingSection />
      </main>
      <Footer />
    </>
  );
}
