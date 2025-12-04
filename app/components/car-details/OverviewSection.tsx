"use client";

import { useMemo } from "react";
import { DataCard } from "./SectionCard";
import type { OverviewItem as OverviewItemType } from "@/types/index";

/**
 * Props for OverviewItem component
 */
type OverviewItemProps = {
  label: string;
  value: string;
};

/**
 * Single overview item (spec display)
 * Follows Single Responsibility Principle
 */
function OverviewItem({ label, value }: OverviewItemProps) {
  return (
    <li className="rounded-xl border bg-muted/50 px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-primary">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-foreground">{value}</p>
    </li>
  );
}

/**
 * Props for OverviewSection component
 */
type OverviewSectionProps = {
  overview: OverviewItemType[];
};

/**
 * Car overview section with specs in three columns
 * Follows Single Responsibility Principle
 */
export function OverviewSection({ overview }: OverviewSectionProps) {
  // Split specs into three balanced columns
  const columns = useMemo(() => {
    const chunk = Math.ceil(overview.length / 3);
    return [
      overview.slice(0, chunk),
      overview.slice(chunk, chunk * 2),
      overview.slice(chunk * 2),
    ];
  }, [overview]);

  return (
    <DataCard title="Car Overview">
      <div className="grid gap-3 md:grid-cols-3">
        {columns.map((column, columnIndex) => (
          <ul key={columnIndex} className="space-y-3">
            {column.map((item) => (
              <OverviewItem key={item.label} label={item.label} value={item.value} />
            ))}
          </ul>
        ))}
      </div>
    </DataCard>
  );
}
