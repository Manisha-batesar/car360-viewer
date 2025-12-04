"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Crumb } from "./components/CarBreadcrumbs";
import { CarImageCarousel } from "./components/CarImageCarousel";
import { Viewer360 } from "./components/Car360Viewer";
import { DataCard } from "./components/SectionCard";
import { CalculatorConfig, PriceCalculator } from "./components/EmiCalculator";
import { InfoChip } from "./components/TagChip";
import { PrimaryButton } from "./components/PrimaryButton";
import { Skeleton, SkeletonCard, SkeletonImage } from "./components/Skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Types following Interface Segregation Principle
type CarData = {
  breadcrumbs: Crumb[];
  hero: {
    title: string;
    subtitle: string;
    price: string;
    soldOut: boolean;
    location: string;
    badge: string;
  };
  gallery: { src: string; alt: string }[];
  viewer360: {
    frames: string[];
    ctaLabel: string;
    helperText: string;
  };
  overview: { label: string; value: string }[];
  priceCalculator: CalculatorConfig;
  similarCars: {
    id: string;
    title: string;
    price: string;
    emi: string;
    tags: string[];
    location: string;
    image: string;
  }[];
};

// Custom hook for data fetching - Single Responsibility
function useCarData() {
  const [carData, setCarData] = useState<CarData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/cars");
        if (!response.ok) throw new Error("Failed to load car details");
        const payload = await response.json();
        setCarData(payload.data);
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

// Composable Loading State - Single Responsibility
function LoadingState() {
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

// Composable Error State - Single Responsibility
function ErrorState({ message }: { message: string }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-20 text-center">
      <Card>
        <CardContent className="pt-6">
          <h1 className="text-2xl font-semibold text-foreground">
            Something went wrong
          </h1>
          <p className="mt-2 text-muted-foreground">{message}</p>
          <Button onClick={() => window.location.reload()} className="mt-4">
            Try Again
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}

// Composable Hero Section - Single Responsibility
type HeroSectionProps = {
  title: string;
  subtitle: string;
  gallery: { src: string; alt: string }[];
  onView360: () => void;
};

function HeroSection({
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

// Composable Price Card - Single Responsibility
type PriceCardProps = {
  price: string;
  onCalculateEmi: () => void;
  onViewSimilar: () => void;
};

function PriceCard({ price, onCalculateEmi, onViewSimilar }: PriceCardProps) {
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

// Composable Overview Item - Single Responsibility
type OverviewItemProps = {
  label: string;
  value: string;
};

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

// Composable Overview Section - Single Responsibility
type OverviewSectionProps = {
  overview: { label: string; value: string }[];
};

function OverviewSection({ overview }: OverviewSectionProps) {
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

// Composable Similar Car Card - Single Responsibility
type SimilarCarCardProps = {
  car: CarData["similarCars"][0];
};

function SimilarCarCard({ car }: SimilarCarCardProps) {
  return (
    <Card className="flex flex-row gap-4 p-4 transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative h-32 w-40 shrink-0 overflow-hidden rounded-xl bg-muted">
        <Image src={car.image} alt={car.title} fill className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col">
        <h3 className="text-lg font-semibold text-foreground">{car.title}</h3>
        <p className="text-sm text-muted-foreground">{car.location}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {car.tags.map((tag) => (
            <InfoChip key={tag} label={tag} />
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between pt-4">
          <div>
            <p className="text-lg font-semibold text-foreground">{car.price}</p>
            <p className="text-xs text-muted-foreground">{car.emi}</p>
          </div>
          <PrimaryButton className="px-4 py-2 text-xs">Book now</PrimaryButton>
        </div>
      </div>
    </Card>
  );
}

// Composable Similar Cars Section - Single Responsibility
type SimilarCarsSectionProps = {
  cars: CarData["similarCars"];
  sectionRef: React.RefObject<HTMLDivElement | null>;
};

function SimilarCarsSection({ cars, sectionRef }: SimilarCarsSectionProps) {
  return (
    <section ref={sectionRef} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-foreground">Similar cars</h2>
        <PrimaryButton>View all similar cars</PrimaryButton>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {cars.map((car) => (
          <SimilarCarCard key={car.id} car={car} />
        ))}
      </div>
    </section>
  );
}

// Main Page Component - Composition Root
export default function Home() {
  const { carData, isLoading, error } = useCarData();
  const [isViewerOpen, setViewerOpen] = useState(false);
  const calculatorRef = useRef<HTMLDivElement | null>(null);
  const similarCarsRef = useRef<HTMLDivElement | null>(null);

  // Scroll handlers
  const scrollToCalculator = () => {
    calculatorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scrollToSimilarCars = () => {
    similarCarsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Loading state
  if (isLoading) {
    return <LoadingState />;
  }

  // Error state
  if (error || !carData) {
    return <ErrorState message={error || "Unknown error occurred"} />;
  }

  const { hero, gallery, viewer360, priceCalculator, similarCars, overview } = carData;

  return (
    <main className="mx-auto w-full max-w-6xl min-h-screen space-y-6 sm:space-y-8 lg:space-y-10 px-4 pb-20 pt-4 sm:pt-6">
      {/* Hero grid layout - stacks on mobile, side-by-side on desktop */}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] items-start">
        <HeroSection
          title={hero.title}
          subtitle={hero.subtitle}
          gallery={gallery}
          onView360={() => setViewerOpen(true)}
        />

        <PriceCard
          price={hero.price}
          onCalculateEmi={scrollToCalculator}
          onViewSimilar={scrollToSimilarCars}
        />
      </div>

      {/* 360 Viewer Modal */}
      <Viewer360
        frames={viewer360.frames}
        helperText={viewer360.helperText}
        isOpen={isViewerOpen}
        onClose={() => setViewerOpen(false)}
        carName={hero.title}
      />

      {/* Overview Section */}
      <OverviewSection overview={overview} />

      {/* EMI Calculator */}
      <div ref={calculatorRef}>
        <PriceCalculator config={priceCalculator} />
      </div>

      {/* Similar Cars */}
      <SimilarCarsSection cars={similarCars} sectionRef={similarCarsRef} />
    </main>
  );
}
