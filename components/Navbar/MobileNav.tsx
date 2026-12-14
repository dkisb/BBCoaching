"use client";

import React, { useEffect } from "react";
import { CgClose } from "react-icons/cg";
import { PiPhone } from "react-icons/pi";
import { useTranslations } from "next-intl";
import { smoothScrollTo } from "../../helper";
import LanguageSwitcher from "@/components/LanguageSwitcher/LanguageSwitcher";

type Props = {
  showNav: boolean;
  closeNav: () => void;
};

export default function MobileNav({ showNav, closeNav }: Props) {
  const t = useTranslations("nav");

  const navLinks = [
    { id: 1, url: "#home", label: t("home") },
    { id: 2, url: "#replay", label: t("replay") },
    { id: 3, url: "#about", label: t("about") },
    { id: 4, url: "#services", label: t("services") },
    { id: 5, url: "#testimonials", label: t("testimonials") },
    { id: 6, url: "#gallery", label: t("gallery") },
    { id: 7, url: "#contact", label: t("contact") },
  ];

  const navOpen = showNav ? "translate-x-0" : "translate-x-[100%]";

  useEffect(() => {
    if (!showNav) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeNav();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [showNav, closeNav]);

  return (
    <div>
      <div
        className={`fixed inset-0 ${navOpen} transition-transform duration-300 motion-reduce:transition-none z-[100002] bg-slate-950/40 w-full h-screen`}
        onClick={closeNav}
        aria-hidden={!showNav}
      />
      <nav
        aria-label="Mobile"
        className={`${navOpen} fixed inset-y-0 flex flex-col justify-safe-center overflow-y-auto py-16 transition-transform duration-300 motion-reduce:transition-none w-[90%] sm:w-[60%] bg-white text-slate-950 ${showNav ? "shadow-2xl" : ""} space-y-6 z-[100005] right-0`}
        role="dialog"
        aria-modal="true"
        inert={!showNav}
      >
        <button
          onClick={closeNav}
          className="absolute top-2 right-3 size-11 p-2 text-slate-900"
          aria-label="Close menu"
          type="button"
        >
          <CgClose className="w-full h-full" />
        </button>

        <div className="px-6 sm:px-12 mb-6">
          <LanguageSwitcher variant="mobile" />
        </div>

        <ul>
          {navLinks.map((link) => (
            <li key={link.id} className="mb-4">
              <a
                href={link.url}
                onClick={(e) => {
                  e.preventDefault();
                  smoothScrollTo(link.url.slice(1), { offset: -80, duration: 500 });
                  closeNav();
                }}
                className="block"
              >
                <span className="w-fit ml-6 sm:ml-12 font-display text-3xl font-extrabold uppercase italic text-navy hover:text-brand sm:text-4xl">
                  {link.label}
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="px-6 sm:px-12 pt-4">
          <a
            href="#contact"
            className="btn-race w-full"
            onClick={(e) => {
              e.preventDefault();
              smoothScrollTo("contact", { offset: -80, duration: 500 });
              closeNav();
            }}
          >
            <PiPhone className="w-5 h-5" aria-hidden="true" />
            {t("bookCall")}
          </a>
        </div>
      </nav>
    </div>
  );
}
