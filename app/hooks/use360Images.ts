"use client";

import { useState } from "react";
import type { FrameLayer, Car360ImagesData } from "@/types/index";
import { transform360ImagesData } from "@/utils/car-transformers";

/**
 * Custom hook for lazy-loading 360 images on demand
 * Follows Single Responsibility Principle
 */
export function use360Images() {
  const [layers, setLayers] = useState<FrameLayer[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasFetched, setHasFetched] = useState(false);

  const fetch360Images = async () => {
    if (hasFetched) return; // Don't fetch again if already fetched

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/car-images");
      if (!response.ok) throw new Error("Failed to load 360° images");
      const payload: Car360ImagesData = await response.json();
      const transformedLayers = transform360ImagesData(payload);
      setLayers(transformedLayers);
      setHasFetched(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return { layers, isLoading, error, fetch360Images, hasFetched };
}
