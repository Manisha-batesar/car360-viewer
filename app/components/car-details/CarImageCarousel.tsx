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

/**
 * Image type for carousel
 */
export type CarouselImage = {
  src: string;
  alt: string;
};

type CarImageCarouselProps = {
  images: CarouselImage[];
  onView360: () => void;
  className?: string;
};

/**
 * Composable thumbnail component
 * Follows Single Responsibility Principle
 */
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
        "relative aspect-video min-w-[70px] sm:min-w-[90px] shrink-0 overflow-hidden rounded-md sm:rounded-lg border-2 transition-all",
        isActive
          ? "border-primary ring-2 ring-primary/20"
          : "border-transparent opacity-70 hover:opacity-100"
      )}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes="(max-width: 640px) 70px, 90px"
        className="object-cover"
      />
    </button>
  );
}

/**
 * Composable hero image component
 * Follows Single Responsibility Principle
 */
type HeroImageProps = {
  image: CarouselImage;
  onClick: () => void;
};

function HeroImage({ image, onClick }: HeroImageProps) {
  return (
    <div
      className="relative aspect-4/3 w-full cursor-pointer"
      onClick={onClick}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        className="object-cover"
        sizes="100vw"
        priority
      />
    </div>
  );
}

/**
 * Main carousel component using composition
 * Combines hero image with thumbnail navigation
 */
export function CarImageCarousel({
  images,
  onView360,
  className,
}: CarImageCarouselProps) {
  const [mainApi, setMainApi] = useState<CarouselApi>();
  const [thumbApi, setThumbApi] = useState<CarouselApi>();
  const [activeIndex, setActiveIndex] = useState(0);

  // Sync main carousel with thumbnail selection
  const scrollTo = useCallback(
    (index: number) => {
      mainApi?.scrollTo(index);
      thumbApi?.scrollTo(index);
      setActiveIndex(index);
    },
    [mainApi, thumbApi]
  );

  // Sync state with main carousel API
  const handleMainSelect = useCallback(() => {
    if (!mainApi) return;
    const index = mainApi.selectedScrollSnap();
    setActiveIndex(index);
    thumbApi?.scrollTo(index);
  }, [mainApi, thumbApi]);

  // Set up the main carousel API and event listener
  const handleSetMainApi = useCallback(
    (newApi: CarouselApi) => {
      setMainApi(newApi);
      if (newApi) {
        newApi.on("select", handleMainSelect);
      }
    },
    [handleMainSelect]
  );

  if (!images.length) return null;

  return (
    <div className={cn("w-full max-w-full overflow-hidden space-y-3", className)}>
      {/* Main Image Carousel */}
      <Carousel
        setApi={handleSetMainApi}
        className="relative w-full rounded-xl sm:rounded-2xl bg-card shadow-lg"
        opts={{ loop: true, containScroll: "trimSnaps" }}
      >
        <CarouselContent className="ml-0">
          {images.map((image) => (
            <CarouselItem key={image.src} className="pl-0 basis-full">
              <HeroImage image={image} onClick={onView360} />
            </CarouselItem>
          ))}
        </CarouselContent>

        <CarouselPrevious className="left-2 sm:left-3 size-8 sm:size-9 bg-background/90 hover:bg-background border-0 shadow-md" />
        <CarouselNext className="right-2 sm:right-3 size-8 sm:size-9 bg-background/90 hover:bg-background border-0 shadow-md" />

        {/* View 360 CTA */}
        <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-10">
          <Button
            onClick={onView360}
            size="sm"
            className="rounded-full bg-linear-to-r from-indigo-600 to-purple-600 px-4 sm:px-5 text-xs sm:text-sm shadow-lg"
          >
            View 360°
          </Button>
        </div>
      </Carousel>

      {/* Thumbnail Carousel - scrollable on all screens */}
      <Carousel
        setApi={setThumbApi}
        className="w-full"
        opts={{
          align: "start",
          containScroll: "keepSnaps",
          dragFree: true,
        }}
      >
        <CarouselContent className="ml-0 gap-2">
          {images.map((image, index) => (
            <CarouselItem
              key={image.src}
              className="pl-0 basis-auto"
            >
              <Thumbnail
                image={image}
                isActive={index === activeIndex}
                onClick={() => scrollTo(index)}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
}
