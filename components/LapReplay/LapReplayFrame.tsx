"use client";

import { useEffect, useRef } from "react";

const REPLAY_SRC = "/lap-replay/index.html";
// Extra room below the replay so its last border is not cut off.
const HEIGHT_PADDING = 12;
// Share of the replay that must be on screen before playback starts.
const AUTOPLAY_THRESHOLD = 0.35;

// The replay is a self-contained page (built from lap-replay/), so it can be tested and themed on its own.
// It is same-origin, so the frame can size itself to the content and start playback once in view.
export default function LapReplayFrame({ title }: { title: string }) {
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let resize: ResizeObserver | undefined;
    let watch: IntersectionObserver | undefined;

    const setup = () => {
      const doc = frame.contentDocument;
      const main = doc?.querySelector("main");
      if (!doc || !main || resize) return;

      resize = new ResizeObserver(() => {
        frame.style.height = `${Math.ceil(main.getBoundingClientRect().height + HEIGHT_PADDING)}px`;
      });
      resize.observe(main);

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      watch = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          doc.getElementById("play")?.click();
          watch?.disconnect();
        },
        { threshold: AUTOPLAY_THRESHOLD },
      );
      watch.observe(frame);
    };

    frame.addEventListener("load", setup);
    setup();
    return () => {
      frame.removeEventListener("load", setup);
      resize?.disconnect();
      watch?.disconnect();
    };
  }, []);

  return (
    <iframe
      ref={frameRef}
      src={REPLAY_SRC}
      title={title}
      loading="lazy"
      className="block h-[900px] w-full border-0 bg-navy"
    />
  );
}
