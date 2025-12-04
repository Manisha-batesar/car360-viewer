"use client";

import { DataCard } from "./SectionCard";
import { PrimaryButton } from "@/app/components/shared/PrimaryButton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/**
 * Props for PriceCard component
 */
type PriceCardProps = {
  price: string;
  onCalculateEmi: () => void;
  onViewSimilar: () => void;
};

/**
 * Price display card with EMI and similar cars CTAs
 * Follows Single Responsibility Principle
 */
export function PriceCard({ price, onCalculateEmi, onViewSimilar }: PriceCardProps) {
  return (
    <DataCard title="Fixed on road price" className="mt-4 w-full max-w-md lg:mt-0 lg:ml-auto">
      <p className="wrap-break-word text-2xl font-semibold leading-tight text-foreground sm:text-3xl">
        {price}
      </p>
      <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
        Includes RC transfer, insurance & more
      </p>

      <div className="mt-6 space-y-4">
        <PrimaryButton className="w-full justify-center" onClick={onCalculateEmi}>
          Calculate your EMI
        </PrimaryButton>
        <Card className="bg-muted/50">
          <CardContent className="p-4 text-sm text-muted-foreground">
            This inventory is no longer available with us. View similar cars.
          </CardContent>
        </Card>
        <Button
          variant="secondary"
          className="w-full rounded-full bg-purple-700 text-white hover:bg-purple-800"
          onClick={onViewSimilar}
        >
          View similar cars
        </Button>
      </div>
    </DataCard>
  );
}
