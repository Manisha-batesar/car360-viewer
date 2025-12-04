"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Minus, Plus, Maximize2, RotateCcw } from "lucide-react";

// Types following Interface Segregation
type FrameLayer = {
  frames: string[];
  label: string;
};

type Viewer360Props = {
  layers: FrameLayer[];
  helperText: string;
  isOpen: boolean;
  onClose: () => void;
  carName?: string;
  isLoading?: boolean;
};

// Spin and explore overlay - shown until first interaction
function SpinOverlay({ visible, layerLabel }: { visible: boolean; layerLabel?: string }) {
  if (!visible) return null;
  
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-purple-900">
        {/* 360 rotate icon */}
        <div className="relative">
          <RotateCcw className="w-10 h-10 stroke-[1.5] animate-spin-slow" />
        </div>
        <div className="text-center">
          <p className="text-xl font-semibold tracking-tight">Spin and explore</p>
          <p className="text-base text-purple-700/80">
            {layerLabel ? `Viewing: ${layerLabel}` : "Click and drag to rotate the car"}
          </p>
        </div>
      </div>
    </div>
  );
}

// Layer indicator component
function LayerIndicator({ 
  layers, 
  currentLayer, 
  onLayerChange,
  progress 
}: { 
  layers: FrameLayer[]; 
  currentLayer: number;
  onLayerChange: (layer: number) => void;
  progress: number; // 0-1 progress through current layer
}) {
  if (layers.length <= 1) return null;
  
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-2">
      <div className="flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
        {layers.map((layer, index) => (
          <button
            key={index}
            onClick={() => onLayerChange(index)}
            className={`flex items-center gap-2 px-3 py-1 rounded-full transition-all duration-300 ${
              currentLayer === index 
                ? 'bg-purple-600 text-white' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span className="text-sm font-medium">{layer.label}</span>
          </button>
        ))}
      </div>
      {/* Progress bar for current layer */}
      <div className="w-48 h-1 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className="h-full bg-purple-600 transition-all duration-75"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
}

// Zoom controls component
function ZoomControls({
  zoom,
  onZoomIn,
  onZoomOut,
  onFullscreen,
}: {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFullscreen: () => void;
}) {
  return (
    <div className="flex items-center gap-1 sm:gap-2 bg-white rounded-full px-1.5 sm:px-2 py-1 shadow-lg">
      <button
        onClick={onZoomOut}
        className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors disabled:opacity-50"
        disabled={zoom <= 1}
      >
        <Minus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </button>
      <div className="w-16 sm:w-24 h-1 bg-gray-200 rounded-full relative">
        <div
          className="absolute left-0 top-0 h-full bg-gray-400 rounded-full"
          style={{ width: `${((zoom - 1) / 2) * 100}%` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white border-2 border-gray-400 rounded-full"
          style={{ left: `calc(${((zoom - 1) / 2) * 100}% - 5px)` }}
        />
      </div>
      <button
        onClick={onZoomIn}
        className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors disabled:opacity-50"
        disabled={zoom >= 3}
      >
        <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </button>
      <div className="w-px h-5 sm:h-6 bg-gray-300 mx-0.5 sm:mx-1" />
      <button
        onClick={onFullscreen}
        className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors"
      >
        <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </button>
    </div>
  );
}

// Custom hook for smooth 360 rotation - loops within current layer only
function useSmooth360Rotation(layers: FrameLayer[]) {
  const [currentLayer, setCurrentLayer] = useState(0);
  const [position, setPosition] = useState(0); // Continuous position within current layer
  const [hasInteracted, setHasInteracted] = useState(false);
  const [velocity, setVelocity] = useState(0);
  
  const dragState = useRef<{ 
    lastX: number; 
    lastTime: number;
    velocityBuffer: number[];
  } | null>(null);
  const isDragging = useRef(false);
  const animationRef = useRef<number | null>(null);

  const currentLayerFrames = layers[currentLayer]?.frames.length || 1;

  // Compute frame index from position (derived state using useMemo)
  const frameIndex = useMemo(() => {
    let pos = position;
    // Wrap position within current layer frames (continuous loop)
    while (pos < 0) pos += currentLayerFrames;
    pos = pos % currentLayerFrames;
    return Math.floor(pos);
  }, [position, currentLayerFrames]);

  // Momentum animation - loops within current layer
  useEffect(() => {
    if (isDragging.current || Math.abs(velocity) < 0.1) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    const animate = () => {
      setPosition(prev => {
        let newPos = prev + velocity;
        // Keep looping within current layer
        while (newPos < 0) newPos += currentLayerFrames;
        return newPos % currentLayerFrames;
      });
      setVelocity(prev => prev * 0.95); // Friction

      if (Math.abs(velocity) > 0.1) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [velocity, currentLayerFrames]);

  const handlePointerDown = useCallback((event: React.PointerEvent) => {
    isDragging.current = true;
    setVelocity(0);
    dragState.current = { 
      lastX: event.clientX, 
      lastTime: performance.now(),
      velocityBuffer: []
    };
    (event.target as HTMLElement).setPointerCapture(event.pointerId);
  }, []);

  const handlePointerMove = useCallback((event: React.PointerEvent) => {
    if (!isDragging.current || !dragState.current) return;

    const now = performance.now();
    const state = dragState.current;
    const deltaX = event.clientX - state.lastX;
    const deltaTime = now - state.lastTime;

    // Sensitivity - adjust for smooth rotation
    const sensitivity = Math.max(4, Math.min(12, window.innerWidth / 150));
    const frameMovement = deltaX / sensitivity;

    if (!hasInteracted && Math.abs(deltaX) > 2) {
      setHasInteracted(true);
    }

    // Update position within current layer (will loop automatically)
    setPosition(prev => {
      let newPos = prev + frameMovement;
      while (newPos < 0) newPos += currentLayerFrames;
      return newPos % currentLayerFrames;
    });

    // Track velocity for momentum
    if (deltaTime > 0) {
      const instantVelocity = frameMovement / (deltaTime / 16.67); // Normalize to ~60fps
      state.velocityBuffer.push(instantVelocity);
      if (state.velocityBuffer.length > 5) {
        state.velocityBuffer.shift();
      }
    }

    state.lastX = event.clientX;
    state.lastTime = now;
  }, [hasInteracted, currentLayerFrames]);

  const handlePointerUp = useCallback((event: React.PointerEvent) => {
    if (!dragState.current) return;
    
    // Calculate final velocity from buffer
    const buffer = dragState.current.velocityBuffer;
    if (buffer.length > 0) {
      const avgVelocity = buffer.reduce((a, b) => a + b, 0) / buffer.length;
      setVelocity(avgVelocity * 0.5); // Apply momentum with damping
    }

    isDragging.current = false;
    dragState.current = null;
    (event.target as HTMLElement).releasePointerCapture(event.pointerId);
  }, []);

  const handlePointerLeave = useCallback(() => {
    if (isDragging.current && dragState.current) {
      const buffer = dragState.current.velocityBuffer;
      if (buffer.length > 0) {
        const avgVelocity = buffer.reduce((a, b) => a + b, 0) / buffer.length;
        setVelocity(avgVelocity * 0.3);
      }
    }
    isDragging.current = false;
    dragState.current = null;
  }, []);

  // Switch to a specific layer (only via button click)
  const switchToLayer = useCallback((layerIndex: number) => {
    setCurrentLayer(layerIndex);
    setPosition(0); // Start from first frame of new layer
    setVelocity(0);
  }, []);

  // Calculate progress within current layer (0 to 1)
  const layerProgress = currentLayerFrames > 0 ? frameIndex / currentLayerFrames : 0;

  return {
    frameIndex,
    currentLayer,
    layerProgress,
    hasInteracted,
    switchToLayer,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerLeave: handlePointerLeave,
    },
  };
}

// Loading overlay component with progress
function LoadingOverlay({ 
  visible, 
  progress, 
  totalImages 
}: { 
  visible: boolean; 
  progress: number;
  totalImages: number;
}) {
  if (!visible) return null;
  
  const percentage = totalImages > 0 ? Math.round((progress / totalImages) * 100) : 0;
  
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-gray-100">
      <div className="flex flex-col items-center gap-6">
        {/* Circular progress indicator */}
        <div className="relative w-24 h-24">
          <svg className="w-24 h-24 transform -rotate-90">
            <circle
              cx="48"
              cy="48"
              r="40"
              stroke="#e5e7eb"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx="48"
              cy="48"
              r="40"
              stroke="#9333ea"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={251.2}
              strokeDashoffset={251.2 - (251.2 * percentage) / 100}
              className="transition-all duration-150 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-bold text-purple-600">{percentage}%</span>
          </div>
        </div>
        
        <div className="text-center">
          <p className="text-lg font-medium text-gray-700">Loading 360° view</p>
          <p className="text-sm text-gray-500 mt-1">
            {progress} of {totalImages} images loaded
          </p>
        </div>
      </div>
    </div>
  );
}

// Main 360 Viewer component using shadcn Dialog - Full Screen like Spinny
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
    handlers 
  } = useSmooth360Rotation(layers);
  const [zoom, setZoom] = useState(1);
  const [preloadedCount, setPreloadedCount] = useState(0);
  const [allImagesLoaded, setAllImagesLoaded] = useState(false);
  const preloadedRef = useRef<Set<string>>(new Set());

  // Get all frames across all layers
  const allFrames = useMemo(() => {
    return layers.flatMap(layer => layer.frames);
  }, [layers]);

  const totalImages = allFrames.length;

  // Current frame to display
  const currentFrames = layers[currentLayer]?.frames || [];
  const frame = currentFrames[frameIndex] || currentFrames[0] || '';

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
    const imagesToLoad = allFrames.filter(src => !preloadedRef.current.has(src));
    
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
        
        const img = document.createElement('img');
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
            {[-2, -1, 1, 2].map(offset => {
              const idx = (frameIndex + offset + currentFrames.length) % currentFrames.length;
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
                {layers[currentLayer]?.label} • Frame {frameIndex + 1}/{currentFrames.length}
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
