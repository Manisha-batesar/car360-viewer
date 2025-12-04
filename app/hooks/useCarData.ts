"use client";

import { useEffect, useState } from "react";
import type { CarData, ApiCarData } from "@/types/index";
import { transformApiData } from "@/utils/car-transformers";

/**
 * Custom hook for fetching and transforming car data
 * Follows Single Responsibility Principle
 */
export function useCarData() {
  const [carData, setCarData] = useState<CarData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/cars");
        if (!response.ok) throw new Error("Failed to load car details");
        const payload: ApiCarData = await response.json();
        const transformedData = transformApiData(payload);
        setCarData(transformedData);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return { carData, isLoading, error };
}
