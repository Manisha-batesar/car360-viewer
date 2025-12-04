"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Crumb } from "./components/CarBreadcrumbs";
import { Carousel } from "./components/CarImageCarousel";
import { Viewer360 } from "./components/Car360Viewer";
import { DataCard } from "./components/SectionCard";
import {
  CalculatorConfig,
  PriceCalculator,
} from "./components/EmiCalculator";
import { InfoChip } from "./components/TagChip";
import { PrimaryButton } from "./components/PrimaryButton";
import { Skeleton } from "./components/Skeleton";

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

export default function Home() {
  // Handles API payload for the entire page.
  const [carData, setCarData] = useState<CarData | null>(null);
  // Tracks asynchronous fetch state for skeleton UI.
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Controls the 360° modal visibility from multiple triggers.
  const [isViewerOpen, setViewerOpen] = useState(false);
  // Lets hero CTAs scroll visitors directly into the calculator card.
  const calculatorRef = useRef<HTMLDivElement | null>(null);
  // Anchor for jumping down to the similar cars shelf from multiple CTAs.
  const similarCarsRef = useRef<HTMLDivElement | null>(null);

  // Fetch JSON via the API route so we match a full-stack hand-off.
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

  // useMemo splits the specs into three balanced columns only when data changes.
  const overviewColumns = useMemo(() => {
    if (!carData) return [];
    const chunk = Math.ceil(carData.overview.length / 3);
    return [
      carData.overview.slice(0, chunk),
      carData.overview.slice(chunk, chunk * 2),
      carData.overview.slice(chunk * 2),
    ];
  }, [carData]);

  if (isLoading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10">
        <Skeleton lines={6} />
      </main>
    );
  }

  if (error || !carData) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold text-slate-800">
          Something went wrong
        </h1>
        <p className="mt-2 text-slate-500">{error}</p>
      </main>
    );
  }

  const { hero, gallery, viewer360, priceCalculator, similarCars } = carData;

  return (
    <main className="mx-auto w-full max-w-6xl min-h-screen space-y-10 px-4 pb-20 pt-6">
      {/* Mobile/tablet stay single column; wide screens use split hero layout */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)] items-start">
        <div className="space-y-3 sm:space-y-4 md:space-y-6">
          <h1 className="wrap-break-word text-xl font-semibold text-slate-900 sm:text-2xl md:text-3xl lg:text-4xl">
            {hero.title}
          </h1>
          <p className="text-sm text-slate-500 sm:text-base md:text-lg">
            {hero.subtitle}
          </p>
          <Carousel images={gallery} onView360={() => setViewerOpen(true)} />
        </div>

        <DataCard
          title="Fixed on road price"
          className="mt-4 w-full max-w-md lg:mt-0 lg:ml-auto"
        >
          <p className="wrap-break-word text-2xl font-semibold leading-tight text-slate-900 sm:text-3xl">
            {hero.price}
          </p>
          <p className="mt-2 text-xs text-slate-500 sm:text-sm">
            Includes RC transfer, insurance & more
          </p>

          <div className="mt-6 space-y-4">
            <PrimaryButton
              className="w-full justify-center"
              onClick={() =>
                calculatorRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                })
              }
            >
              Calculate your EMI
            </PrimaryButton>
            <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
              This inventory is no longer available with us. View similar cars.
            </div>
            <PrimaryButton
              className="w-full justify-center bg-purple-700 px-6 py-3 font-semibold shadow-purple-200"
              onClick={() =>
                similarCarsRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                })
              }
            >
              View similar cars
            </PrimaryButton>
          </div>
        </DataCard>
      </div>

      <Viewer360
        frames={viewer360.frames}
        helperText={viewer360.helperText}
        isOpen={isViewerOpen}
        onClose={() => setViewerOpen(false)}
      />

      <DataCard title="Car Overview">
        <div className="grid gap-3 md:grid-cols-3">
          {overviewColumns.map((column, columnIndex) => (
            <ul key={columnIndex} className="space-y-3">
              {column.map((item) => (
                <li
                  key={item.label}
                  className="rounded-2xl border border-slate-100 bg-slate-50/60 px-3 py-2 shadow-sm shadow-indigo-50"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-indigo-500">
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-900">
                    {item.value}
                  </p>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </DataCard>

      <div ref={calculatorRef}>
        <PriceCalculator config={priceCalculator} />
      </div>

      <section ref={similarCarsRef} className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-slate-900">
            Similar cars
          </h2>
          <PrimaryButton>View all similar cars</PrimaryButton>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {similarCars.map((car) => (
            <article
              key={car.id}
              className="flex gap-4 rounded-3xl border border-white/60 bg-white/80 p-4 shadow-[0_20px_60px_rgba(15,23,42,0.08)] transition hover:-translate-y-1 hover:shadow-[0_30px_80px_rgba(15,23,42,0.12)]"
            >
              <div className="relative h-32 w-40 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
                <Image
                  src={car.image}
                  alt={car.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col">
                <h3 className="text-lg font-semibold text-slate-900">
                  {car.title}
                </h3>
                <p className="text-sm text-slate-500">{car.location}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {car.tags.map((tag) => (
                    <InfoChip key={tag} label={tag} />
                  ))}
                </div>
                <div className="mt-auto flex items-center justify-between pt-4">
                  <div>
                    <p className="text-lg font-semibold text-slate-900">
                      {car.price}
                    </p>
                    <p className="text-xs text-slate-500">{car.emi}</p>
                  </div>
                  <PrimaryButton className="px-4 py-2 text-xs">
                    Book now
                  </PrimaryButton>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
