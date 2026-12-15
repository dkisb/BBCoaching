"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { PiPhone } from "react-icons/pi";
import { smoothScrollTo } from "@/helper";

export default function StickyMobileCTA() {
  const t = useTranslations("nav");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Keep booking available in the reading sections without covering interactive controls.
    const clearAreas = document.querySelectorAll("#hero, #replay, #gallery, #contact, footer");
    const inView = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) inView.add(entry.target);
        else inView.delete(entry.target);
      }
      setVisible(inView.size === 0);
    });
    clearAreas.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <div
      inert={!visible}
      className={`lg:hidden fixed inset-x-0 bottom-0 z-[9999] p-3 bg-white/95 backdrop-blur border-t border-slate-200 transition-transform duration-300 ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <a
        href="#contact"
        className="btn-race w-full"
        onClick={(e) => {
          e.preventDefault();
          smoothScrollTo("contact", { offset: -100, duration: 600 });
        }}
      >
        <PiPhone className="w-4 h-4" aria-hidden="true" />
        {t("bookCall")}
      </a>
    </div>
  );
}
