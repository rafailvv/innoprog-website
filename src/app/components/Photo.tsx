"use client";

import { forwardRef, useState, type ComponentPropsWithoutRef } from "react";
import previews from "./photoPreviews.json";
import styles from "./Photo.module.css";

type Props = ComponentPropsWithoutRef<"img"> & {
  // Deferred images do not yet have a src when the placeholder renders.
  previewSrc?: string;
};

const byName: Record<string, string> = previews;

const Photo = forwardRef<HTMLImageElement, Props>(function Photo(
  { previewSrc, src, className, onLoad, onError, style, ...props }, ref,
) {
  const [loaded, setLoaded] = useState<string>();
  const name = (previewSrc || src || "").split("/").pop()?.replace(/\.[a-f\d]{8,}(?=\.)/i, "") ?? "";
  const preview = name && loaded !== name ? byName[name] : null;
  return (
    <img
      {...props}
      ref={(node) => {
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
        if (node?.complete && node.naturalWidth && preview) setLoaded(name);
      }}
      src={src}
      className={[className, name && byName[name] && styles.photo, preview && styles.pending].filter(Boolean).join(" ")}
      style={preview ? { ...style, backgroundImage: `url(data:image/webp;base64,${preview})` } : style}
      onError={(event) => {
        if (preview) setLoaded(name);
        onError?.(event);
      }}
      onLoad={(event) => {
        if (preview && event.currentTarget.naturalWidth) setLoaded(name);
        onLoad?.(event);
      }}
    />
  );
});

export default Photo;
