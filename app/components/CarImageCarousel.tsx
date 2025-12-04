"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { PrimaryButton } from "./PrimaryButton";

export type CarouselImage = {
  src: string;
  alt: string;
};

type CarouselProps = {
  images: CarouselImage[];
  onView360: () => void;
};

export function Carousel({ images, onView360 }: CarouselProps) {
  // Remembers which hero image is currently highlighted.
  const [activeIndex, setActiveIndex] = useState(0);

  // Arrow navigation mimics common marketplace behaviour while looping images.
  const goTo = useCallback(
    (direction: "next" | "prev") => {
      setActiveIndex((current) => {
        if (direction === "next") {
          return (current + 1) % images.length;
        }
        return (current - 1 + images.length) % images.length;
      });
    },
    [images.length]
  );

  if (!images.length) return null;

  const activeImage = images[activeIndex];

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-3xl bg-white shadow-[0_30px_80px_rgba(15,23,42,0.15)]">
        <button
          type="button"
          className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-3 shadow-lg transition hover:bg-white"
          onClick={() => goTo("prev")}
          aria-label="Previous image"
        >
          ‹
        </button>
        <button
          type="button"
          className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-3 shadow-lg transition hover:bg-white"
          onClick={() => goTo("next")}
          aria-label="Next image"
        >
          ›
        </button>

        <div
          className="relative h-[340px] cursor-pointer sm:h-[420px] lg:h-[520px]"
          onClick={onView360}
        >
          <Image
            src={activeImage.src}
            alt={activeImage.alt}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
            <PrimaryButton className="px-6" onClick={onView360}>
              View 360°
            </PrimaryButton>
          </div>
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {images.map((image, index) => (
          <button
            type="button"
            key={image.src}
            onClick={() => setActiveIndex(index)}
            className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
              index === activeIndex
                ? "border-indigo-500 shadow-lg"
                : "border-transparent opacity-70 hover:opacity-100"
            }`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="120px"
              className="object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
}



