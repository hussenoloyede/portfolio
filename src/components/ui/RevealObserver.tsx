"use client";

// One observer for the whole page. It watches every .rv and .rv-mask element,
// plus anything marked data-reveal, and adds "is-in" the first time each one
// scrolls into view. The CSS does the actual animation: globals.css for .rv
// and .rv-mask, the component's own CSS file for data-reveal.
//
// IntersectionObserver is a browser API that reports when an element enters
// or leaves the screen, without a scroll listener.

import { useEffect } from "react";

export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("reveal-ready");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target); // animate once only
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );

    document.querySelectorAll(".rv, .rv-mask, [data-reveal]").forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, []);

  return null;
}
