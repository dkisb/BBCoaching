"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { GalleryTranslations } from "./Gallery";
import { Maximize2 } from "lucide-react";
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
  image: string;
  alt: string;
};

export default function GalleryCarouselClient({
  items,
  labels,
}: {
  labels: GalleryTranslations;
  items: GalleryItem[];
}) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [lightboxApi, setLightboxApi] = useState<CarouselApi>();
  const [isOpen, setIsOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!api) return;
    const sync = () => setCurrent(api.selectedScrollSnap());
    sync();
    api.on("select", sync).on("reInit", sync);
    return () => {
      api.off("select", sync).off("reInit", sync);
    };
  }, [api]);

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
    <>
      <div className="mt-8 section-container relative">
        <Carousel setApi={setApi} opts={{ align: "center", loop: true }} aria-label={labels.title}>
          <CarouselContent>
            {items.map((g, i) => (
              <CarouselItem key={g.id} className="basis-[84%] sm:basis-[65%] lg:basis-[56%]">
                <button
                  className={`group block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:[clip-path:none] focus-visible:outline-white motion-safe:transition-all motion-safe:duration-300 ${
                    current === i ? "" : "[clip-path:inset(6%_0)] opacity-60 hover:opacity-100"
                  }`}
                  onClick={() => openAt(i)}
                  type="button"
                  aria-label={`${labels.open} · ${g.alt}`}
                >
                  <div className="relative w-full aspect-[4/5] overflow-hidden sm:aspect-[3/2]">
                    <Image
                      src={g.image}
                      alt={g.alt}
                      fill
                      style={{ objectFit: "cover", objectPosition: g.id === 2 ? "center bottom" : "center" }}
                      className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
                      sizes="(max-width: 640px) 84vw, (max-width: 1024px) 65vw, 680px"
                    />
                    <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/30 transition-colors duration-300 flex items-center justify-center">
                      <span className="w-11 h-11 rounded-full bg-white/90 flex items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
                        <Maximize2 className="w-4 h-4 text-slate-900" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="mt-5 flex items-center gap-3 sm:gap-6">
            <output className="shrink-0 font-mono text-sm text-slate-300" aria-live="polite">
              <strong className="text-white">{String(current + 1).padStart(2, "0")}</strong>
              {" / "}{items.length}
            </output>
            <div className="hidden h-px flex-1 bg-white/25 sm:block" />
            <p className="flex-1 text-xs text-slate-200 sm:flex-none sm:text-base">{items[current].alt}</p>
            <div className="flex gap-2">
              <CarouselPrevious aria-label={labels.previous} className="static size-11 translate-y-0 rounded-none border-white/35 bg-transparent text-white hover:bg-white hover:text-navy" />
              <CarouselNext aria-label={labels.next} className="static size-11 translate-y-0 rounded-none border-white/35 bg-transparent text-white hover:bg-white hover:text-navy" />
            </div>
          </div>
        </Carousel>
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
    </>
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
