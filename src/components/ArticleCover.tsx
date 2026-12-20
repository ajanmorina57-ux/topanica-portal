"use client";

import { useState } from "react";
import Image from "next/image";

/** A source-backed article image that disappears cleanly when its remote URL has expired. */
export function ArticleCover({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <div className="article-cover-frame">
      <Image
        src={src}
        alt={alt}
        width={1200}
        height={675}
        sizes="(max-width: 920px) 100vw, 840px"
        unoptimized={src.startsWith("http") || src.startsWith("/api/")}
        className="article-cover-img"
        priority
        onError={() => setFailed(true)}
      />
    </div>
  );
}
