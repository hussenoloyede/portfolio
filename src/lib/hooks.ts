"use client";

// Small reusable hooks. A hook is a function whose name starts with "use"
// and that can call other hooks (useEffect, useState...). It is how React
// shares behaviour between components, like a small injectable service
// in Angular.

import { useEffect } from "react";
import type { RefObject } from "react";

// Tracks how far the page has scrolled through one element and writes the
// answer, a number from 0 to 1, into the CSS variable --progress on that
// element. CSS then uses it, for example transform: scaleY(var(--progress)).
//
// "tip" is a line across the screen, as a share of its height (0.85 = 85%
// of the way down). Progress is 0 when the element's top reaches that line
// and 1 when its bottom does.
//
// The value goes straight onto the element instead of into React state, so
// scrolling never redraws the component.
export function useScrollProgress(ref: RefObject<HTMLElement | null>, tip = 0.85) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const target: HTMLElement = element;

    let frame = 0;

    function update() {
      frame = 0;
      const box = target.getBoundingClientRect();
      const raw = (window.innerHeight * tip - box.top) / box.height;
      const progress = Math.min(1, Math.max(0, raw));
      target.style.setProperty("--progress", progress.toFixed(4));
    }

    // Scroll events fire many times per frame. requestAnimationFrame
    // limits the work to once per screen refresh.
    function schedule() {
      if (frame === 0) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [ref, tip]);
}
