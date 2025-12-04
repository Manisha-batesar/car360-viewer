"use client";

import { useRef, useState } from "react";

// Hooks
import { useCarData, use360Images } from "@/hooks/index";

// Components
import { Viewer360 } from "@/app/components/viewer360";
import {
  HeroSection,
  PriceCard,
  OverviewSection,
  PriceCalculator,
} from "@/app/components/car-details";
import { LoadingState, ErrorState } from "@/app/components/states";

/**
 * Main Car Details Page Component
 * Acts as composition root - orchestrates child components
 * Follows Single Responsibility: only handles page layout and state coordination
 */
export default function Home() {
  // Data fetching hooks
  const { carData, isLoading, error } = useCarData();
  const {
    layers: viewer360Layers,
    isLoading: is360Loading,
    fetch360Images,
  } = use360Images();

  // UI state
  const [isViewerOpen, setViewerOpen] = useState(false);
  const calculatorRef = useRef<HTMLDivElement | null>(null);

  // Scroll handlers
  const scrollToCalculator = () => {
    calculatorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Handle opening 360 viewer - fetch images on demand
  const handleOpen360Viewer = () => {
    fetch360Images(); // Fetch 360 images when user clicks to open
    setViewerOpen(true);
  };

  // Loading state
  if (isLoading) {
    return <LoadingState />;
  }

  // Error state
  if (error || !carData) {
    return <ErrorState message={error || "Unknown error occurred"} />;
  }

  const { hero, gallery, viewer360, priceCalculator, overview } = carData;

  return (
    <main className="mx-auto w-full max-w-6xl min-h-screen space-y-6 sm:space-y-8 lg:space-y-10 px-4 pb-20 pt-4 sm:pt-6">
      {/* Hero grid layout - stacks on mobile, side-by-side on desktop */}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] items-center">
        <HeroSection
          title={hero.title}
          subtitle={hero.subtitle}
          gallery={gallery}
          onView360={handleOpen360Viewer}
        />

        <PriceCard
          price={hero.price}
          onCalculateEmi={scrollToCalculator}
          onViewSimilar={scrollToCalculator}
        />
      </div>

      {/* 360 Viewer Modal */}
      <Viewer360
        layers={viewer360Layers}
        helperText={viewer360.helperText}
        isOpen={isViewerOpen}
        onClose={() => setViewerOpen(false)}
        carName={hero.title}
        isLoading={is360Loading}
      />

      {/* Overview Section */}
      <OverviewSection overview={overview} />

      {/* EMI Calculator */}
      <div ref={calculatorRef}>
        <PriceCalculator config={priceCalculator} />
      </div>
    </main>
  );
}
