"use client";

import { useState } from "react";
import Image from "next/image";

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  className?: string;
};

/** Hides an optional editorial thumbnail when its source URL cannot be loaded. */
export function ArticleResponsiveImage({ src, alt, ...props }: Props) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      unoptimized={src.startsWith("http") || src.startsWith("/api/")}
      onError={() => setFailed(true)}
    />
  );
}
