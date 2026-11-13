"use client";

// Smooth scrolling with Lenis, the only animation library on the site.
//
// "use client" marks a component that runs in the browser. Everything
// without it runs on the server and sends plain HTML.
//
// useEffect runs after the component is on the page, like ngAfterViewInit.
// The function it returns is the cleanup, like ngOnDestroy.

import { useEffect } from "react";
import Lenis from "lenis";

export function SmoothScroll() {
  useEffect(() => {
    // Respect the device's "reduce motion" setting: keep native scrolling.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      autoRaf: true, // Lenis runs its own animation-frame loop
      anchors: true, // links like href="#work" glide to the section
    });

    return () => lenis.destroy();
  }, []);

  return null; // draws nothing; it only starts Lenis
}
