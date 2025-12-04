"use client";

import { Skeleton, SkeletonCard, SkeletonImage } from "@/app/components/shared/Skeleton";

/**
 * Full page loading skeleton state
 * Displays placeholder content while car data is being fetched
 */
export function LoadingState() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 space-y-6">
      <Skeleton lines={2} />
      <SkeletonImage />
      <div className="grid gap-6 lg:grid-cols-2">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </main>
  );
}
