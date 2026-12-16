"use client";

import { useEffect } from "react";
import styles from "./redirect.module.css";

const TELEGRAM_CHANNEL_URL = "https://t.me/innoprog";
const TELEGRAM_ATTRIBUTION_STORAGE_KEY = "innoprog_telegram_redirect_attribution";

function readQueryParams(searchParams: URLSearchParams) {
  return Array.from(searchParams.entries()).reduce<Record<string, string>>((params, [key, value]) => {
    params[key] = value;
    return params;
  }, {});
}

export function TelegramRedirectClient() {
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const queryParams = readQueryParams(searchParams);
    const attribution = {
      capturedAt: new Date().toISOString(),
      landingPath: `${window.location.pathname}${window.location.search}`,
      referrer: document.referrer || "",
      queryParams,
    };

    try {
      window.localStorage.setItem(TELEGRAM_ATTRIBUTION_STORAGE_KEY, JSON.stringify(attribution));
    } catch {
      // Redirect should still work when localStorage is unavailable.
    }

    const redirectTimer = window.setTimeout(() => {
      window.location.assign(TELEGRAM_CHANNEL_URL);
    }, 700);

    return () => {
      window.clearTimeout(redirectTimer);
    };
  }, []);

  return (
    <main className={styles.page}>
      <img src="/logo_education.lossless.webp" alt="ИННОПРОГ Education" width={1255} height={301} />
      <div className={styles.track} aria-hidden="true"><div className="site-loader__bar-fill" /></div>
      <h1>Открываем канал в Telegram…</h1>
      <a href={TELEGRAM_CHANNEL_URL}>Перейти в канал</a>
    </main>
  );
}
