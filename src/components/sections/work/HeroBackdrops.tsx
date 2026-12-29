"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import styles from "./HeroBackdrops.module.css";

/**
 * Work: our products together in the studio, real screens on every device.
 * It rises out of the dark on arrival and then drifts very slowly
 * (a translate only, so the large picture is never redrawn).
 */
export function WorkShelf({ src, small, alt }: { src: string; small: string; alt: string }) {
  return (
    <div className={styles.shelf}>
      <picture className={styles.shelfPic}>
        <source media="(max-width: 899px)" srcSet={small} />
        {}
        <img src={src} alt={alt} fetchPriority="high" decoding="async" />
      </picture>
    </div>
  );
}

const MARKS = ["strategy", "design", "engineering", "ai", "brand"] as const;

/**
 * Capabilities: the five capability marks as glass sculptures in the brand's
 * violet light (the squares, the three rings, the stacked layers, the rings
 * rising from one point, the rising bars). One at a time, each comes up out
 * of the dark while it drifts a little, holds, and gives way to the next.
 * Their black studio blends into the night (lighten), so no edge shows.
 * Reduced motion: the first, still.
 */
export function CapabilityMarks() {
  const root = useRef<HTMLDivElement>(null);
  // The other four marks are fetched only once the first has arrived, so on a
  // phone's connection the one on screen never shares it with four that wait.
  const [rest, setRest] = useState(false);
  useEffect(() => {
    const img = root.current?.querySelector<HTMLImageElement>("[data-first] img");
    if (!img || img.complete) return setRest(true);
    const go = () => setRest(true);
    img.addEventListener("load", go, { once: true });
    img.addEventListener("error", go, { once: true });
    return () => {
      img.removeEventListener("load", go);
      img.removeEventListener("error", go);
    };
  }, []);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const shots = gsap.utils.toArray<HTMLElement>("[data-mark]", root.current);
        const [first] = shots;
        const hold = 3.6;
        // The first mark is already rising (CSS, from the first paint, on its
        // picture's image): it drifts, holds and gives way, then the cycle runs
        // from the second, the first coming round again last.
        const open = gsap
          .timeline()
          .to(first, { y: -12, duration: hold, ease: "none" }, 0)
          .to(first, { autoAlpha: 0, duration: 1.2, ease: "power1.inOut" }, hold - 0.4);
        // Nothing in it is drawn until it plays (immediateRender off): built now, it
        // would hide the first mark while that is still on screen.
        const loop = gsap.timeline({ repeat: -1, paused: true });
        [...shots.slice(1), first].forEach((m, i) => {
          const at = i * hold;
          loop
            .fromTo(
              m,
              { autoAlpha: 0, y: 24 },
              { autoAlpha: 1, y: 0, duration: 1.4, ease: "psq", immediateRender: false },
              at,
            )
            .to(m, { y: -12, duration: hold, ease: "none" }, at)
            .to(m, { autoAlpha: 0, duration: 1.2, ease: "power1.inOut" }, at + hold - 0.4);
        });
        open.call(() => void loop.play(0), [], hold);
        return () => {
          open.kill();
          loop.kill();
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <div ref={root} className={styles.marks}>
      {MARKS.map((id, i) => (
        <picture
          key={id}
          data-mark={id}
          className={styles.shot}
          data-first={i === 0 ? "" : undefined}
          data-arrive={i === 0 ? "" : undefined}
        >
          {(i === 0 || rest) && (
            <>
              <source
                media="(max-width: 899px)"
                srcSet={`/media/capabilities/glass/${id}-m2.webp`}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/media/capabilities/glass/${id}.webp`}
                alt=""
                fetchPriority={i === 0 ? "high" : "low"}
                decoding="async"
              />
            </>
          )}
        </picture>
      ))}
      <div aria-hidden="true" className={styles.grain} />
    </div>
  );
}
