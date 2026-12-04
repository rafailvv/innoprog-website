"use client";

import { useEffect, useRef, useState } from "react";
import { trackApplicationConfirmation } from "../../analytics";
import styles from "./success.module.css";

const RETURN_DELAY_MS = 60_000;

export function ReturnCountdown({ href }: { href: string }) {
  const clock = useRef<HTMLDivElement>(null);
  const [seconds, setSeconds] = useState(60);

  useEffect(trackApplicationConfirmation, []);

  useEffect(() => {
    const face = clock.current;
    if (!face) return;

    const startedAt = performance.now();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let previousSeconds = RETURN_DELAY_MS / 1000;
    let frame: number;

    const tick = () => {
      const elapsed = Math.min(RETURN_DELAY_MS, performance.now() - startedAt);
      const remainingSeconds = Math.ceil((RETURN_DELAY_MS - elapsed) / 1000);
      const secondsChanged = remainingSeconds !== previousSeconds;

      if (!reducedMotion.matches || secondsChanged) {
        const visualElapsed = reducedMotion.matches
          ? RETURN_DELAY_MS - remainingSeconds * 1000
          : elapsed;
        face.style.setProperty("--application-countdown-elapsed", `${visualElapsed / RETURN_DELAY_MS * 100}%`);
      }
      if (secondsChanged) {
        previousSeconds = remainingSeconds;
        setSeconds(remainingSeconds);
      }
      if (elapsed < RETURN_DELAY_MS) frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    const redirect = window.setTimeout(() => window.location.replace(href), RETURN_DELAY_MS);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(redirect);
      face.style.removeProperty("--application-countdown-elapsed");
    };
  }, [href]);

  const time = seconds === 60 ? "01:00" : `00:${String(seconds).padStart(2, "0")}`;

  return (
    <div className={styles.countdown}>
      <div className={styles.clock} ref={clock}>
        <span className={styles.time} role="timer" aria-label="Обратный отсчёт">{time}</span>
      </div>
    </div>
  );
}
