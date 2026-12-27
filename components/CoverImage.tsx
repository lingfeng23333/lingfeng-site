"use client";

import Image from "next/image";
import { useState } from "react";

export default function CoverImage({
  src,
  fallbackSrc,
  sizes,
  alt,
  className = "",
  fallbackClassName = "",
}: {
  src?: string;
  fallbackSrc?: string;
  sizes?: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const source = [src, fallbackSrc].find((url) => url && !failed.includes(url));

  if (!source) {
    return (
      <div
        className={`flex items-center justify-center bg-paper-200 text-3xl ${fallbackClassName || className}`}
      >
        🎬
      </div>
    );
  }

  if (sizes && source.startsWith("/covers/") && !failed.includes("optimized")) {
    return <Image src={source} alt={alt} fill sizes={sizes} className={className}
      onError={() => setFailed(prev => [...prev, "optimized"])} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={source}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed((prev) => [...prev, source])}
      className={className}
    />
  );
}
