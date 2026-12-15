"use client";

import { useEffect, useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import type { GalleryTranslations } from "./Gallery";
import styles from "./Gallery.module.css";
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

type GalleryItem = {
  id: number;
  image: StaticImageData;
  alt: string;
};

export default function GalleryClient({
  items,
  labels,
}: {
  labels: GalleryTranslations;
  items: GalleryItem[];
}) {
  const section = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [lightboxApi, setLightboxApi] = useState<CarouselApi>();
  const [isOpen, setIsOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const container = section.current;
    const strip = rail.current;
    if (!container || !strip) return;
    return bindGalleryScroll(container, strip);
  }, []);

  const openAt = (index: number) => {
    triggerRef.current = document.activeElement as HTMLElement | null;
    setIsOpen(true);
    lightboxApi?.scrollTo(index, true);
  };

  // Escape closes; focus moves into the dialog and returns to the trigger on close.
  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        return;
      }
      if (e.key === "Tab") trapFocus(e, dialogRef.current);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      triggerRef.current?.focus();
    };
  }, [isOpen]);

  return (
    <section id="gallery" ref={section} className={styles.gallery}>
      <div className={styles.panel}>
        <div className="trackside-stripes pointer-events-none absolute inset-y-0 right-[6%] w-[14%]" aria-hidden="true" />
        <div className="section-container relative w-full sm:flex sm:items-end sm:justify-between sm:gap-6">
          <div>
            <span className="race-label">{labels.eyebrow}</span>
            <h2 className="mt-3 section-heading text-white">{labels.title}</h2>
          </div>
          <p className="mt-3 text-slate-300 sm:mb-1 sm:text-lg">{labels.intro}</p>
        </div>
        <div ref={rail} data-photos className={styles.rail}>
          {items.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              className={styles.photo}
              style={{ aspectRatio: photo.image.width / photo.image.height }}
              aria-label={`${labels.open} · ${photo.alt}`}
              onClick={() => openAt(index)}
              onFocus={(event) => {
                if (event.target.matches(":focus-visible")) {
                  event.target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
                }
              }}
            >
              <Image
                src={photo.image}
                alt={photo.alt}
                sizes="(max-width: 640px) 85vw, 55vw"
                className="h-full w-auto max-w-none motion-safe:transition-transform motion-safe:duration-500 hover:scale-[1.035]"
              />
            </button>
          ))}
        </div>
      </div>

      <div
        className={`fixed inset-0 z-[10001] flex items-center justify-center bg-navy/95 ${
          isOpen ? "" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setIsOpen(false)}
        role="dialog"
        aria-modal="true"
        aria-label={labels.title}
        ref={dialogRef}
        inert={!isOpen}
      >
        <div
          className="relative w-[90vw] max-w-5xl"
          onClick={(e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation()}
        >
          <button
            ref={closeButtonRef}
            className="absolute -top-12 right-0 text-white text-3xl font-bold bg-black/50 rounded-full size-11 flex items-center justify-center hover:bg-navy/95 transition z-10"
            onClick={() => setIsOpen(false)}
            aria-label={labels.close}
            type="button"
          >
            ×
          </button>

          <Carousel setApi={setLightboxApi} opts={{ align: "start", loop: true }} className="w-full">
            <CarouselContent>
              {items.map((g) => (
                <CarouselItem key={g.id}>
                  <div className="relative w-full h-[70svh]">
                    <Image
                      src={g.image}
                      alt={g.alt}
                      fill
                      sizes="(max-width: 1138px) 90vw, 1024px"
                      style={{ objectFit: "contain" }}
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious aria-label={labels.previous} className="size-11 -left-2 xl:-left-14 top-1/2 -translate-y-1/2 bg-white/90 text-slate-900 hover:bg-white" />
            <CarouselNext aria-label={labels.next} className="size-11 -right-2 xl:-right-14 top-1/2 -translate-y-1/2 bg-white/90 text-slate-900 hover:bg-white" />
          </Carousel>
        </div>
      </div>
    </section>
  );
}

// Keep Tab / Shift+Tab cycling inside the open dialog.
function trapFocus(e: KeyboardEvent, container: HTMLElement | null) {
  if (!container) return;
  const focusable = Array.from(
    container.querySelectorAll<HTMLElement>("button:not([disabled]), [href], [tabindex]:not([tabindex='-1'])")
  );
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;
  const isOutside = !container.contains(active);
  if (e.shiftKey && (active === first || isOutside)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (active === last || isOutside)) {
    e.preventDefault();
    first.focus();
  }
}

// On desktop one vertical pixel advances the strip by one pixel.
// Touch and reduced-motion visitors use the native horizontal scroller.
function bindGalleryScroll(section: HTMLElement, rail: HTMLDivElement) {
  const desktop = window.matchMedia(
    "(min-width: 1024px) and (min-height: 640px) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
  );
  let distance = 0;
  let inset = 0;
  const sync = () => {
    const progress = inset - section.getBoundingClientRect().top;
    if (progress < -window.innerHeight || progress > distance + window.innerHeight) return;
    rail.scrollLeft = Math.min(distance, Math.max(0, progress));
  };
  const measure = () => {
    window.removeEventListener("scroll", sync);
    if (!desktop.matches) {
      section.removeAttribute("data-pinned");
      section.style.removeProperty("--travel");
      return;
    }
    section.setAttribute("data-pinned", "");
    inset = parseFloat(getComputedStyle(section).scrollMarginTop);
    distance = rail.scrollWidth - rail.clientWidth;
    section.style.setProperty("--travel", distance + "px");
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  };
  const observer = new ResizeObserver(measure);
  observer.observe(rail);
  desktop.addEventListener("change", measure);
  measure();
  return () => {
    observer.disconnect();
    desktop.removeEventListener("change", measure);
    window.removeEventListener("scroll", sync);
  };
}
