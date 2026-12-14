"use client";

import { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import { smoothScrollTo } from "@/helper";

type Props = {
  ctaText: string;
};

export default function AboutClient({ ctaText }: Props) {
  useEffect(() => {
    AOS.init({
      duration: 1000,
      easing: "ease",
      once: true,
      anchorPlacement: "top-bottom",
    });
  }, []);

  return (
    <div data-aos="zoom-in" data-aos-anchor-placement="top-center">
      <a
        href="#contact"
        className="btn-race mt-8"
        onClick={(e) => {
          e.preventDefault();
          smoothScrollTo("contact", { offset: -100, duration: 800 });
        }}
      >
        {ctaText}
      </a>
    </div>
  );
}
