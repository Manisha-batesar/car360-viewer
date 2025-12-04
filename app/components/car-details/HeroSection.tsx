"use client";

import { CarImageCarousel } from "./CarImageCarousel";
import type { GalleryImage } from "@/types/index";

/**
 * Props for HeroSection component
 */
type HeroSectionProps = {
  title: string;
  subtitle: string;
  gallery: GalleryImage[];
  onView360: () => void;
};

/**
 * Hero section with car title, subtitle, and image carousel
 * Follows Single Responsibility Principle
 */
export function HeroSection({
  title,
  subtitle,
  gallery,
  onView360,
}: HeroSectionProps) {
  return (
    <div className="min-w-0 space-y-3 sm:space-y-4 md:space-y-6">
      <h1 className="wrap-break-word text-xl font-semibold text-foreground sm:text-2xl md:text-3xl lg:text-4xl">
        {title}
      </h1>
      <p className="text-sm text-muted-foreground sm:text-base md:text-lg">
        {subtitle}
      </p>
      <CarImageCarousel images={gallery} onView360={onView360} />
    </div>
  );
}
