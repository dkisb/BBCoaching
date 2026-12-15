// types/messages.ts
import type { HeroTranslations } from "@/components/Hero/Hero";
import type { DebriefTranslations } from "@/components/Debrief/Debrief";
import type { ReplayTranslations } from "@/components/LapReplay/LapReplay";
import type { AboutTranslations } from "@/components/About/About";
import type { ResumeTranslations } from "@/components/Resume/Resume";
import type { ServicesTranslations } from "@/components/Services/Services";
import type { TestimonialsTranslations } from "@/components/Testimonials/Testimonials";
import type { GalleryTranslations } from "@/components/Gallery/Gallery";
import type { ContactTranslations } from "@/components/Contact/Contact";

export type Messages = {
  metadata: {
    title: string;
    description: string;
  };
  nav: {
    home: string;
    about: string;
    services: string;
    testimonials: string;
    gallery: string;
    replay: string;
    contact: string;
    bookCall: string;
  };
  hero: HeroTranslations;
  debrief: DebriefTranslations;
  replay: ReplayTranslations;
  about: AboutTranslations;
  services: ServicesTranslations;
  resume: ResumeTranslations;
  testimonials: TestimonialsTranslations;
  gallery: GalleryTranslations;
  contact: ContactTranslations;
  footer: {
    copyright: string;
    tagline: string;
    cta: string;
  };
};

