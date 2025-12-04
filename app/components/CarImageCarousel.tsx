"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Types following Interface Segregation Principle
export type CarouselImage = {
  src: string;
  alt: string;
};

type CarImageCarouselProps = {
  images: CarouselImage[];
  onView360: () => void;
  className?: string;
};

// Composable thumbnail component - Single Responsibility
type ThumbnailProps = {
  image: CarouselImage;
  isActive: boolean;
  onClick: () => void;
};

function Thumbnail({ image, isActive, onClick }: ThumbnailProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all",
        isActive
          ? "border-primary ring-2 ring-primary/20"
          : "border-transparent opacity-70 hover:opacity-100"
      )}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes="96px"
        className="object-cover"
      />
    </button>
  );
}

// Composable hero image component - Single Responsibility
type HeroImageProps = {
  image: CarouselImage;
  onClick: () => void;
};

function HeroImage({ image, onClick }: HeroImageProps) {
  return (
    <div
      className="relative h-[340px] cursor-pointer sm:h-[420px] lg:h-[520px]"
      onClick={onClick}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        className="object-cover"
        priority
      />
    </div>
  );
}

// Main carousel component using composition
export function CarImageCarousel({
  images,
  onView360,
  className,
}: CarImageCarouselProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollTo = useCallback(
    (index: number) => {
      api?.scrollTo(index);
      setActiveIndex(index);
    },
    [api]
  );

  // Sync state with carousel API
  const handleSelect = useCallback(() => {
    if (!api) return;
    setActiveIndex(api.selectedScrollSnap());
  }, [api]);

  // Set up the API and event listener
  const handleSetApi = useCallback(
    (newApi: CarouselApi) => {
      setApi(newApi);
      if (newApi) {
        newApi.on("select", handleSelect);
      }
    },
    [handleSelect]
  );

  if (!images.length) return null;

  return (
    <div className={cn("space-y-4", className)}>
      <Carousel
        setApi={handleSetApi}
        className="relative overflow-hidden rounded-2xl bg-card shadow-lg"
        opts={{ loop: true }}
      >
        <CarouselContent>
          {images.map((image) => (
            <CarouselItem key={image.src}>
              <HeroImage image={image} onClick={onView360} />
            </CarouselItem>
          ))}
        </CarouselContent>

        <CarouselPrevious className="left-4 bg-background/90 hover:bg-background" />
        <CarouselNext className="right-4 bg-background/90 hover:bg-background" />

        {/* View 360 CTA */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
          <Button
            onClick={onView360}
            className="rounded-full bg-linear-to-r from-indigo-600 to-purple-600 px-6 shadow-lg"
          >
            View 360°
          </Button>
        </div>
      </Carousel>

      {/* Thumbnail strip */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {images.map((image, index) => (
          <Thumbnail
            key={image.src}
            image={image}
            isActive={index === activeIndex}
            onClick={() => scrollTo(index)}
          />
        ))}
      </div>
    </div>
  );
}
