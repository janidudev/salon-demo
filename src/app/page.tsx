import dynamic from "next/dynamic";
import { HeroSection } from "@/components/HeroSection";
import { LazySection } from "@/components/LazySection";
import { Navbar } from "@/components/Navbar";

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

        <LazySection id="about" minHeight={780} contentVisibility>
          <AboutSection />
        </LazySection>

        <LazySection id="services" minHeight={1350} contentVisibility>
          <SignatureServicesSection />
        </LazySection>

        <LazySection id="extensions" minHeight={760} contentVisibility>
          <ExtensionsSection />
        </LazySection>

        <LazySection id="bridal" minHeight={760} contentVisibility>
          <BridalSection />
        </LazySection>

        <LazySection id="gallery" minHeight={1750} contentVisibility>
          <GallerySection />
        </LazySection>

        <LazySection id="experience" minHeight={960}>
          <ExperienceSection />
        </LazySection>

        <LazySection id="testimonials" minHeight={520} contentVisibility>
          <TestimonialsSection />
        </LazySection>

        <LazySection id="faqs" minHeight={940}>
          <FaqSection />
        </LazySection>

        <LazySection id="booking" minHeight={820} contentVisibility>
          <BookingSection />
        </LazySection>
      </main>

      <LazySection id="footer" minHeight={560} contentVisibility>
        <Footer />
      </LazySection>
    </>
  );
}
