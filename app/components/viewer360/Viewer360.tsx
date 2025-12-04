"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

import type { Viewer360Props } from "@/types/index";
import { useSmooth360Rotation } from "@/hooks/useSmooth360Rotation";
import { SpinOverlay } from "./SpinOverlay";
import { LayerIndicator } from "./LayerIndicator";
import { ZoomControls } from "./ZoomControls";
import { LoadingOverlay } from "./LoadingOverlay";

/**
 * Full-screen 360° car viewer modal
 * Uses composition pattern with sub-components
 */
export function Viewer360({
  layers,
  isOpen,
  onClose,
  carName = "Car",
  isLoading = false,
}: Viewer360Props) {
  const {
    frameIndex,
    currentLayer,
    layerProgress,
    hasInteracted,
    switchToLayer,
    handlers,
  } = useSmooth360Rotation(layers);
  
  const [zoom, setZoom] = useState(1);
  const [preloadedCount, setPreloadedCount] = useState(0);
  const [allImagesLoaded, setAllImagesLoaded] = useState(false);
  const preloadedRef = useRef<Set<string>>(new Set());

  // Get all frames across all layers
  const allFrames = useMemo(() => {
    return layers.flatMap((layer) => layer.frames);
  }, [layers]);

  const totalImages = allFrames.length;

  // Current frame to display
  const currentFrames = layers[currentLayer]?.frames || [];
  const frame = currentFrames[frameIndex] || currentFrames[0] || "";

  // Reset preload state when layers change
  useEffect(() => {
    if (layers.length > 0 && allFrames.length > 0) {
      preloadedRef.current = new Set();
      setPreloadedCount(0);
      setAllImagesLoaded(false);
    }
  }, [layers, allFrames.length]);

  // Preload ALL images before showing the viewer
  useEffect(() => {
    if (!isOpen || isLoading || allFrames.length === 0) return;

    let loadedCount = 0;
    const imagesToLoad = allFrames.filter(
      (src) => !preloadedRef.current.has(src)
    );

    if (imagesToLoad.length === 0 && allFrames.length > 0) {
      // All images already loaded
      setAllImagesLoaded(true);
      setPreloadedCount(allFrames.length);
      return;
    }

    const loadImage = (src: string): Promise<void> => {
      return new Promise((resolve) => {
        if (preloadedRef.current.has(src)) {
          resolve();
          return;
        }

        const img = document.createElement("img");
        img.onload = () => {
          preloadedRef.current.add(src);
          loadedCount++;
          setPreloadedCount(loadedCount);

          if (loadedCount >= allFrames.length) {
            setAllImagesLoaded(true);
          }
          resolve();
        };
        img.onerror = () => {
          // Count errors as loaded to prevent hanging
          loadedCount++;
          setPreloadedCount(loadedCount);
          if (loadedCount >= allFrames.length) {
            setAllImagesLoaded(true);
          }
          resolve();
        };
        img.src = src;
      });
    };

    // Load images in parallel batches for faster loading
    const loadInBatches = async () => {
      const batchSize = 6; // Load 6 images at a time
      for (let i = 0; i < allFrames.length; i += batchSize) {
        const batch = allFrames.slice(i, i + batchSize);
        await Promise.all(batch.map(loadImage));
      }
    };

    loadInBatches();
  }, [isOpen, isLoading, allFrames]);

  // Determine if we should show the loading overlay
  const showLoading = isLoading || (layers.length > 0 && !allImagesLoaded);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.5, 3));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.5, 1));
  const handleFullscreen = () => {
    document.documentElement.requestFullscreen?.();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-w-none! w-screen! h-screen! max-h-screen! inset-0 translate-x-0! translate-y-0! top-0! left-0! m-0 p-0 border-none rounded-none bg-linear-to-b from-gray-100 to-gray-50"
        showCloseButton={false}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>360° Car View</DialogTitle>
          <DialogDescription>
            Drag horizontally to rotate the car view
          </DialogDescription>
        </DialogHeader>

        {/* Loading overlay with progress */}
        <LoadingOverlay
          visible={showLoading}
          progress={preloadedCount}
          totalImages={totalImages}
        />

        {/* Close button - top right */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-4 top-4 z-50 w-10 h-10 rounded-full bg-white/90 hover:bg-white shadow-lg"
          onClick={onClose}
        >
          <X className="w-5 h-5 text-gray-700" />
        </Button>

        {/* Layer indicator - top center (only show when loaded) */}
        {!showLoading && layers.length > 0 && (
          <LayerIndicator
            layers={layers}
            currentLayer={currentLayer}
            onLayerChange={switchToLayer}
            progress={layerProgress}
          />
        )}

        {/* Full screen car viewer */}
        <div
          className="relative w-full h-full cursor-grab active:cursor-grabbing select-none touch-none overflow-hidden"
          {...handlers}
        >
          {/* Spin and explore overlay - visible until first drag (only when loaded) */}
          {!showLoading && layers.length > 0 && (
            <SpinOverlay
              visible={!hasInteracted}
              layerLabel={layers[currentLayer]?.label}
            />
          )}

          {/* Car image - centered and full with smooth transitions */}
          <div
            className="absolute inset-0 flex items-center justify-center transition-transform duration-100 ease-out"
            style={{ transform: `scale(${zoom})` }}
          >
            {frame && !showLoading && (
              <Image
                src={frame}
                alt={`360° view of ${carName} - ${layers[currentLayer]?.label} - frame ${frameIndex + 1}`}
                fill
                className="object-contain will-change-auto"
                priority
                sizes="100vw"
                draggable={false}
                unoptimized
              />
            )}
          </div>

          {/* Adjacent frames preloaded for instant switching */}
          <div className="hidden">
            {[-2, -1, 1, 2].map((offset) => {
              const idx =
                (frameIndex + offset + currentFrames.length) %
                currentFrames.length;
              const preloadFrame = currentFrames[idx];
              return preloadFrame ? (
                <Image
                  key={`preload-${offset}`}
                  src={preloadFrame}
                  alt=""
                  width={1}
                  height={1}
                  priority
                />
              ) : null;
            })}
          </div>

          {/* Subtle floor circle gradient */}
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-1/3 bg-linear-to-t from-gray-200/50 to-transparent" />
        </div>

        {/* Bottom controls bar (only show when loaded) */}
        {!isLoading && layers.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 z-40">
            {/* Layer info */}
            <div className="flex justify-center mb-2">
              <div className="bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                {layers[currentLayer]?.label} • Frame {frameIndex + 1}/
                {currentFrames.length}
              </div>
            </div>

            {/* Zoom controls - bottom right */}
            <div className="flex justify-end px-4 pb-4 sm:px-6 sm:pb-6">
              <ZoomControls
                zoom={zoom}
                onZoomIn={handleZoomIn}
                onZoomOut={handleZoomOut}
                onFullscreen={handleFullscreen}
              />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
