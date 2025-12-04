"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CarImageCarousel } from "./components/CarImageCarousel";
import { Viewer360 } from "./components/Car360Viewer";
import { DataCard } from "./components/SectionCard";
import { CalculatorConfig, PriceCalculator } from "./components/EmiCalculator";
import { PrimaryButton } from "./components/PrimaryButton";
import { Skeleton, SkeletonCard, SkeletonImage } from "./components/Skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Types for API response
type ProductPhoto = {
  file: {
    url: string;
    file_type?: string;
  };
  file_label: string;
  thumbnail?: string;
};

type ProductPhotos = {
  images: {
    exterior: ProductPhoto[];
    interior: ProductPhoto[];
    engine: ProductPhoto[];
    tyres: ProductPhoto[];
    top_features: ProductPhoto[];
  };
  extra: ProductPhoto[];
};

type ApiCarData = {
  data: {
    make: string;
    model: string;
    variant: {
      display_name: string;
      body_type: string;
    };
    make_year: number;
    make_month: string;
    mileage: string;
    fuel_type: string;
    transmission: string;
    pricing: {
      listing_price: {
        price: string;
        message: string;
      };
      market_price: {
        price: string;
        message: string;
      };
    };
    product_photos: ProductPhotos;
    sold: boolean;
    booked: boolean;
    finance: {
      best: {
        details: {
          loan_amount: { min: number; max: number; best: number };
          roi: number;
          loan_age: { min: number; max: number; best: number };
          emi: { best: string };
        };
      };
    };
    insurance_type: string;
    insurance_validity_month: string;
    insurance_validity_year: number;
    registration_year: number;
    registration_month: string;
  };
};

// Types for processed UI data
type FrameLayer = {
  frames: string[];
  label: string;
};

type CarData = {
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
    layers: FrameLayer[];
    ctaLabel: string;
    helperText: string;
  };
  overview: { label: string; value: string }[];
  priceCalculator: CalculatorConfig;
};

// Helper to ensure URL has protocol
const ensureProtocol = (url: string) => {
  if (url.startsWith("//")) return `https:${url}`;
  if (!url.startsWith("http")) return `https://${url}`;
  return url;
};

// Transform API response to UI data
function transformApiData(apiData: ApiCarData): CarData {
  const { data } = apiData;
  const { product_photos, pricing, finance, variant } = data;

  // Build gallery from exterior images
  const gallery = product_photos.images.exterior
    .filter((photo) => photo.file.file_type === ".JPG")
    .map((photo) => ({
      src: ensureProtocol(photo.file.url),
      alt: photo.file_label,
    }));

  // Define the proper 360° rotation order for exterior images
  // These labels represent a clockwise rotation around the car
  const exteriorRotationOrder = [
    "FRONT VIEW",
    "RIGHT FRONT CORNER VIEW",
    "RIGHT SIDE VIEW",
    "RIGHT REAR CORNER VIEW",
    "BACK VIEW",
    "LEFT REAR CORNER VIEW",
    "LEFT SIDE VIEW",
    "LEFT FRONT CORNER VIEW",
  ];

  // Build exterior 360 frames in proper rotation order
  const exteriorImages = product_photos.images.exterior
    .filter((photo) => photo.file.file_type === ".JPG");
  
  // Sort exterior images according to 360° rotation order
  const sortedExteriorFrames = exteriorRotationOrder
    .map(label => exteriorImages.find(img => img.file_label === label))
    .filter((img): img is ProductPhoto => img !== undefined)
    .map(photo => ensureProtocol(photo.file.url));

  // If we don't have all rotation images, fall back to all exterior images
  const exteriorFrames = sortedExteriorFrames.length >= 4 
    ? sortedExteriorFrames 
    : exteriorImages.map(photo => ensureProtocol(photo.file.url));

  // Build open parts layer from interior images (doors open, boot, engine)
  const openPartsLabels = [
    "RIGHT FRONT DOOR OPEN VIEW",
    "RIGHT REAR DOOR OPEN VIEW",
    "LEFT FRONT DOOR OPEN VIEW",
    "LEFT REAR DOOR OPEN VIEW",
    "DICKY DOOR OPEN VIEW",
    "DICKY INSIDE VIEW",
  ];

  const openPartsFrames = product_photos.images.interior
    .filter((photo) => 
      photo.file.file_type === ".JPG" && 
      openPartsLabels.some(label => photo.file_label.includes(label.replace(" VIEW", "")))
    )
    .map((photo) => ensureProtocol(photo.file.url));

  // Build engine layer
  const engineFrames = product_photos.images.engine
    .filter((photo) => photo.file.file_type === ".JPG")
    .map((photo) => ensureProtocol(photo.file.url));

  // Create layers for 360 viewer
  const layers: FrameLayer[] = [
    { frames: exteriorFrames, label: "Exterior 360°" },
  ];

  // Add open parts layer if we have images
  if (openPartsFrames.length > 0) {
    layers.push({ frames: openPartsFrames, label: "Open Parts" });
  }

  // Add engine layer if we have images  
  if (engineFrames.length > 0) {
    layers.push({ frames: engineFrames, label: "Engine Bay" });
  }

  // Build overview from car data
  const overview = [
    { label: "Make Year", value: `${data.make_month} ${data.make_year}` },
    { label: "Registration", value: `${data.registration_month} ${data.registration_year}` },
    { label: "Fuel Type", value: data.fuel_type.charAt(0).toUpperCase() + data.fuel_type.slice(1) },
    { label: "Transmission", value: data.transmission.charAt(0).toUpperCase() + data.transmission.slice(1) },
    { label: "Kilometers", value: data.mileage },
    { label: "Insurance", value: `${data.insurance_type} till ${data.insurance_validity_month} ${data.insurance_validity_year}` },
    { label: "Body Type", value: variant.body_type.toUpperCase() },
    { label: "Variant", value: variant.display_name },
  ];

  // Build price calculator config from finance data
  const financeDetails = finance.best.details;
  const priceCalculator: CalculatorConfig = {
    title: "EMI Calculator",
    hero: {
      label: "Estimated EMI",
      perText: "per month",
      note: "Get pre-approved loan in minutes",
    },
    ctaLabel: "Get Loan Approval",
    interestRate: financeDetails.roi,
    minPrincipal: financeDetails.loan_amount.min,
    sliders: {
      loanAmount: {
        label: "Loan Amount",
        min: financeDetails.loan_amount.min,
        max: financeDetails.loan_amount.max,
        step: 10000,
        defaultValue: financeDetails.loan_amount.best,
      },
      downPayment: {
        label: "Down Payment",
        min: 0,
        max: financeDetails.loan_amount.max,
        step: 10000,
        defaultValue: financeDetails.loan_amount.max - financeDetails.loan_amount.best,
      },
      duration: {
        label: "Loan Tenure",
        min: financeDetails.loan_age.min * 12,
        max: financeDetails.loan_age.max * 12,
        step: 6,
        defaultValue: financeDetails.loan_age.best * 12,
      },
    },
    disclaimers: [
      "EMI calculated at " + financeDetails.roi + "% p.a. for illustration purposes",
      "Actual rates may vary based on credit profile",
    ],
  };

  return {
    hero: {
      title: `${data.make} ${data.model}`,
      subtitle: variant.display_name,
      price: `₹${pricing.listing_price.price}`,
      soldOut: data.sold,
      location: "Gurgaon",
      badge: data.sold ? "Sold" : data.booked ? "Booked" : "Available",
    },
    gallery,
    viewer360: {
      layers,
      ctaLabel: "View 360°",
      helperText: "Drag to rotate",
    },
    overview,
    priceCalculator,
  };
}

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

// Main Page Component - Composition Root
export default function Home() {
  const { carData, isLoading, error } = useCarData();
  const [isViewerOpen, setViewerOpen] = useState(false);
  const calculatorRef = useRef<HTMLDivElement | null>(null);

  // Scroll handlers
  const scrollToCalculator = () => {
    calculatorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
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
          onView360={() => setViewerOpen(true)}
        />

        <PriceCard
          price={hero.price}
          onCalculateEmi={scrollToCalculator}
          onViewSimilar={scrollToCalculator}
        />
      </div>

      {/* 360 Viewer Modal */}
      <Viewer360
        layers={viewer360.layers}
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
    </main>
  );
}
