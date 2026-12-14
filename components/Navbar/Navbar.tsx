"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { PiPhone } from "react-icons/pi";
import { HiBars3BottomRight } from "react-icons/hi2";
import { useTranslations } from "next-intl";
import LanguageSwitcher from "@/components/LanguageSwitcher/LanguageSwitcher";
import { smoothScrollTo } from "@/helper";

type Props = {
  openNav: () => void;
};

export default function Navbar({ openNav }: Props) {
  const t = useTranslations("nav");
  const [navBg, setNavBg] = useState(false);

  const navLinks = [
    { id: 1, url: "#home", label: t("home") },
    { id: 2, url: "#replay", label: t("replay") },
    { id: 3, url: "#about", label: t("about") },
    { id: 4, url: "#services", label: t("services") },
    { id: 5, url: "#testimonials", label: t("testimonials") },
    { id: 6, url: "#gallery", label: t("gallery") },
    { id: 7, url: "#contact", label: t("contact") },
  ];

  useEffect(() => {
    const onScroll = () => setNavBg(window.scrollY > 90);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`transition-all ${
        navBg ? "bg-white/90 backdrop-blur shadow-sm" : "bg-white"
      } duration-200 h-16 lg:h-20 z-[10000] fixed w-full border-b border-slate-200 text-slate-950`}
    >
      <div className="section-container flex items-center h-full justify-between">
        <div className="flex items-center space-x-2">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              smoothScrollTo("home", { offset: -100 });
            }}
            className="flex items-center w-24 sm:w-28"
            aria-label="Go to home"
          >
            <Image
              src="/images/logoDark.png"
              alt="BB Coaching logo"
              width={180}
              height={180}
              className="object-contain"
              priority
            />
          </a>
        </div>

        <nav aria-label="Primary" className="hidden xl:flex items-center">
          <ul className="flex items-center gap-5 2xl:gap-7">
            {navLinks.map((link) => (
              <li key={link.id}>
                <a
                  href={link.url}
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScrollTo(link.url.slice(1), { offset: -100, duration: 600 });
                  }}
                  className="text-[0.8rem] font-extrabold uppercase tracking-[0.045em] text-slate-700 hover:text-brand transition-colors duration-200"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center space-x-3 sm:space-x-4">
          <div className="hidden xl:block">
            <LanguageSwitcher />
          </div>
          <a
            href="#contact"
            className="btn-race hidden h-11 px-7 text-xs sm:inline-flex"
            onClick={(e) => {
              e.preventDefault();
              smoothScrollTo("contact", { offset: -100, duration: 600 });
            }}
          >
            <PiPhone className="w-4 h-4" aria-hidden="true" />
            {t("bookCall")}
          </a>

          <button onClick={openNav} className="grid size-11 place-items-center xl:hidden text-slate-900" aria-label="Open menu" type="button">
            <HiBars3BottomRight className="w-7 h-7" />
          </button>
        </div>
      </div>
    </header>
  );
}
