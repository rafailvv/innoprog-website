"use client";

import { useNearViewport } from "../components/NearViewportImage";
import styles from "./contacts.module.css";

export default function ContactMap({ src }: { src: string }) {
  const [frame, nearViewport] = useNearViewport<HTMLDivElement>();
  const map = (
    <iframe
      allowFullScreen
      height="100%"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      src={src}
      title="Расположение ИННОПРОГ в Иннополисе на Яндекс Картах"
      width="100%"
    />
  );

  return (
    <div className={styles.mapFrame} ref={frame}>
      {nearViewport && map}
      <noscript>{map}</noscript>
    </div>
  );
}
