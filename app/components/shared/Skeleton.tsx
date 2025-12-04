import { Skeleton as ShadcnSkeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Props for Skeleton component
 */
type SkeletonProps = {
  lines?: number;
  className?: string;
};

/**
 * Props for SkeletonLine component
 */
type SkeletonLineProps = {
  width?: string;
  className?: string;
};

/**
 * Single line skeleton - composable unit
 * Follows Open/Closed Principle
 */
function SkeletonLine({ width = "100%", className }: SkeletonLineProps) {
  return (
    <ShadcnSkeleton
      className={cn("h-4 rounded-full", className)}
      style={{ width }}
    />
  );
}

/**
 * Card skeleton for loading states
 */
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn("space-y-4 rounded-xl border p-6", className)}>
      <ShadcnSkeleton className="h-6 w-1/3" />
      <ShadcnSkeleton className="h-4 w-2/3" />
      <ShadcnSkeleton className="h-32 w-full" />
    </div>
  );
}

/**
 * Image skeleton for gallery loading
 */
export function SkeletonImage({ className }: { className?: string }) {
  return (
    <ShadcnSkeleton
      className={cn("aspect-video w-full rounded-xl", className)}
    />
  );
}

/**
 * Multi-line skeleton - backward compatible
 */
export function Skeleton({ lines = 3, className }: SkeletonProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {Array.from({ length: lines }).map((_, index) => (
        <SkeletonLine
          key={index}
          width={`${80 + (index % 3) * 5}%`}
        />
      ))}
    </div>
  );
}
