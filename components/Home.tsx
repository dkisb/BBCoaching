// components/Home.tsx (server component)
import Hero from "./Hero/Hero";
import Debrief from "./Debrief/Debrief";
import LapReplay from "./LapReplay/LapReplay";
import Services from "./Services/Services";
import Resume from "./Resume/Resume";
import Testimonials from "./Testimonials/Testimonials";
import Contact from "./Contact/Contact";
import About from "./About/About";
import Gallery from "./Gallery/Gallery";
import StickyMobileCTA from "./common/StickyMobileCTA";
import type { Messages } from "@/types/messages";

export default function Home({ t }: { t: Messages }) {
  return (
    <>
      <div id="home" className="overflow-hidden bg-white">
        <Hero t={t.hero} />
        <Debrief t={t.debrief} />
        <LapReplay t={t.replay} />

        <section id="about" className="bg-white py-20 sm:py-28">
          <div className="section-container grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <About t={t.about} />
            <Resume t={t.resume} />
          </div>
        </section>

        <div className="bg-paper">
          <Services t={t.services} />
        </div>

        <div className="bg-white">
          <Testimonials t={t.testimonials} />
        </div>

        <div className="relative bg-navy text-white">
          <Gallery t={t.gallery} />
        </div>

        <div className="bg-paper">
          <Contact t={t.contact} />
        </div>
      </div>
      <StickyMobileCTA />
    </>
  );
}
