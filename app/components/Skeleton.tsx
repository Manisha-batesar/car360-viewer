type SkeletonProps = {
  lines?: number;
};

export function Skeleton({ lines = 3 }: SkeletonProps) {
  // Simple pulse loader so the page does not jump while data fetch resolves.
  return (
    <div className="animate-pulse space-y-3">
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className="h-4 w-full rounded-full bg-slate-200/70"
          style={{ width: `${80 + (index % 3) * 5}%` }}
        />
      ))}
    </div>
  );
}

