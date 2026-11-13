"use client";

// The floating navigation: my initials on the left, a pill of section links
// on the right, a thin progress bar along the top, and a full-screen menu on
// phones.
//
// React ideas used here, with the Angular equivalent:
//   useState  -> a signal. Calling the setter redraws the component.
//   useRef    -> @ViewChild. A handle on a real DOM element.
//   useEffect -> ngAfterViewInit + ngOnDestroy. Runs after render; the
//                function it returns cleans up.

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import styles from "./Navigation.module.css";

export type NavItem = { id: string; label: string };

type Props = {
  name: string;
  initials: string;
  items: NavItem[];
};

const DESKTOP_WIDTH = 960; // keep in step with the media query in the CSS file

export function Navigation({ name, initials, items }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const progressRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  // 1. On scroll: switch to the frosted look after 40px and grow the progress bar.
  //    The bar is updated straight on the element (no state), so scrolling
  //    doesn't redraw the component on every frame.
  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 40);

      const distance = document.documentElement.scrollHeight - window.innerHeight;
      const progress = distance > 0 ? window.scrollY / distance : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // 2. Work out which section is in the middle of the screen.
  //    The rootMargin shrinks the "screen" to a thin band just above the
  //    centre, so exactly one section is inside it at a time.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          setActiveId(entry.target.id === "top" ? null : entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );

    for (const id of ["top", ...items.map((item) => item.id)]) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }

    return () => observer.disconnect();
  }, [items]);

  // 3. Slide the dark indicator under the active link.
  useEffect(() => {
    function placeIndicator() {
      const indicator = indicatorRef.current;
      if (!indicator) return;

      const link = activeId
        ? linksRef.current?.querySelector<HTMLElement>(`[data-id="${activeId}"]`)
        : null;

      if (!link) {
        indicator.style.opacity = "0";
        return;
      }

      indicator.style.opacity = "1";
      indicator.style.width = `${link.offsetWidth}px`;
      indicator.style.transform = `translateX(${link.offsetLeft}px)`;
    }

    placeIndicator();
    window.addEventListener("resize", placeIndicator);
    return () => window.removeEventListener("resize", placeIndicator);
  }, [activeId]);

  // 4. While the phone menu is open: Esc closes it, the page behind can't
  //    scroll, and widening the window to desktop size closes it.
  useEffect(() => {
    if (!menuOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    function onResize() {
      if (window.innerWidth >= DESKTOP_WIDTH) setMenuOpen(false);
    }

    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  return (
    <>
      <div ref={progressRef} className={styles.progress} aria-hidden="true" />

      <header className={styles.header} data-scrolled={scrolled}>
        <a href="#top" className={styles.brand} aria-label={`${name}, back to top`}>
          <span className={styles.mark}>{initials}</span>
          <span className={styles.name}>{name}</span>
        </a>

        <nav aria-label="Sections" className={styles.pill}>
          <div ref={linksRef} className={styles.links}>
            <span ref={indicatorRef} className={styles.indicator} aria-hidden="true" />
            {items.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                data-id={item.id}
                className={styles.link}
                aria-current={activeId === item.id ? "true" : undefined}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>

        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={menuOpen}
          aria-controls="phone-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </header>

      {/* "inert" takes the closed menu out of tab order and away from screen
          readers. data-lenis-prevent stops smooth scroll moving the page
          behind the open menu. */}
      <div
        id="phone-menu"
        className={styles.overlay}
        data-open={menuOpen}
        inert={!menuOpen}
        data-lenis-prevent
      >
        <nav aria-label="Sections, phone menu">
          <ol>
            {items.map((item, index) => (
              <li key={item.id} style={{ "--i": index } as CSSProperties}>
                <a href={`#${item.id}`} onClick={() => setMenuOpen(false)}>
                  <span className={styles.overlayIndex}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </>
  );
}
