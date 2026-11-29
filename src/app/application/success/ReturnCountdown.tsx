"use client";

import { useEffect, useRef, useState } from "react";
import { trackApplicationConfirmation } from "../../analytics";
import styles from "./success.module.css";

const RETURN_DELAY_MS = 60_000;

export function ReturnCountdown() {
  const clock = useRef<HTMLDivElement>(null);
  const [seconds, setSeconds] = useState(60);

  useEffect(trackApplicationConfirmation, []);

  useEffect(() => {
    const deadline = Date.now() + RETURN_DELAY_MS;
    const face = clock.current;
    face?.setAttribute("data-running", "");
    const tick = window.setInterval(() => {
      setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    }, 200);
    const redirect = window.setTimeout(() => window.location.replace("/"), RETURN_DELAY_MS);

    return () => {
      face?.removeAttribute("data-running");
      window.clearInterval(tick);
      window.clearTimeout(redirect);
    };
  }, []);

  const time = seconds === 60 ? "01:00" : `00:${String(seconds).padStart(2, "0")}`;

  return (
    <div className={styles.countdown}>
      <div className={styles.clock} ref={clock}>
        <span className={styles.time} role="timer" aria-label="Обратный отсчёт">{time}</span>
      </div>
    </div>
  );
}
