"use client";

// The talking video in the hero, and the round button that controls its voice.
//
// Browsers only let a page play sound after the visitor has interacted with
// it. So the plan is:
//   1. Try to play with sound. If the browser refuses, play silently.
//   2. On the visitor's first click, key press or touch, switch the voice on.
//   3. Pause when the hero is mostly scrolled away, so the voice never talks
//      over another section. Resume when the visitor comes back.
//   4. The button switches the voice off and on at any time.
//
// useRef also holds two plain values here (wantsPlay, heroInView). A ref is
// a box that survives redraws, and changing it does not cause a redraw.

import { useEffect, useRef, useState } from "react";
import styles from "./Hero.module.css";

type Props = {
  webm: string;
  mp4: string;
  poster: string; // still image shown until the video has loaded
  label: string; // what a screen reader says for the video
};

export function HeroVideo({ webm, mp4, poster, label }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const wantsPlay = useRef(false); // should the video be playing when the hero is on screen?
  const heroInView = useRef(true);

  const [soundOn, setSoundOn] = useState(false);
  const [waiting, setWaiting] = useState(false); // the browser is holding the sound back until an interaction

  // 1. Start: with sound if allowed, silently if not.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Visitors who asked their device for less motion get the still poster.
    // The button below still starts the video if they want it.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    wantsPlay.current = true;
    video.muted = false;
    video
      .play()
      .then(() => setSoundOn(true))
      .catch(() => {
        video.muted = true;
        setWaiting(true);
        video.play().catch(() => {});
      });
  }, []);

  // 2. While the browser is holding the sound back, the first interaction
  //    anywhere on the page switches the voice on.
  useEffect(() => {
    if (!waiting) return;

    function unlock(event: Event) {
      const video = videoRef.current;
      if (!video) return;
      // A press on the sound button is handled by the button itself.
      if (event.target instanceof Element && event.target.closest("[data-sound-button]")) return;

      video.muted = false;
      if (heroInView.current) video.play().catch(() => {});
      setSoundOn(true);
      setWaiting(false);
    }

    const events = ["pointerdown", "keydown", "touchend"] as const;
    events.forEach((name) => window.addEventListener(name, unlock));
    return () => events.forEach((name) => window.removeEventListener(name, unlock));
  }, [waiting]);

  // 3. Pause when less than 35% of the hero is on screen; resume when it returns.
  useEffect(() => {
    const video = videoRef.current;
    const hero = video?.closest("section");
    if (!video || !hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        heroInView.current = entry.intersectionRatio >= 0.35;
        if (!heroInView.current) video.pause();
        else if (wantsPlay.current) video.play().catch(() => {});
      },
      { threshold: [0, 0.35, 1] },
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  // 4. The button.
  function toggleSound() {
    const video = videoRef.current;
    if (!video) return;

    const turnOn = video.muted || video.paused;
    video.muted = !turnOn;
    wantsPlay.current = true;
    video.play().catch(() => {});
    setSoundOn(turnOn);
    setWaiting(false);
  }

  return (
    <>
      <div className={`${styles.figure} ${styles.blend}`}>
        {/* webm first: it is the smaller file. Browsers that cannot play it use the mp4. */}
        <video ref={videoRef} className={styles.video} muted loop playsInline preload="auto" poster={poster} aria-label={label}>
          <source src={webm} type="video/webm" />
          <source src={mp4} type="video/mp4" />
        </video>
      </div>

      <button
        type="button"
        className={styles.sound}
        data-sound-button
        data-waiting={waiting}
        aria-pressed={soundOn}
        aria-label={soundOn ? "Turn the voice off" : "Turn the voice on"}
        onClick={toggleSound}
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          {soundOn ? (
            <>
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </>
          ) : (
            <path d="M8 5v14l11-7z" />
          )}
        </svg>
      </button>
    </>
  );
}
