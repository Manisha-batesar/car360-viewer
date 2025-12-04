"use client";

import Image from "next/image";
import { useRef, useState } from "react";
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
type Viewer360Props = {
  frames: string[];
  helperText: string;
  isOpen: boolean;
  onClose: () => void;
  carName?: string;
};

// Spin and explore overlay - shown until first interaction
function SpinOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null;
  
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-purple-900">
        {/* 360 rotate icon */}
        <div className="relative">
          <RotateCcw className="w-10 h-10 stroke-[1.5]" />
        </div>
        <div className="text-center">
          <p className="text-xl font-semibold tracking-tight">Spin and explore</p>
          <p className="text-base text-purple-700/80">Click and drag to rotate the car</p>
        </div>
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

// Custom hook for drag rotation with first interaction tracking
function useDragRotation(framesCount: number) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const dragState = useRef<{ lastX: number; buffer: number } | null>(null);
  const isDragging = useRef(false);

  const handlePointerDown = (event: React.PointerEvent) => {
    isDragging.current = true;
    dragState.current = { lastX: event.clientX, buffer: 0 };
    (event.target as HTMLElement).setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent) => {
    if (!isDragging.current || !dragState.current) return;

    const sensitivity = 8;
    const state = dragState.current;
    const delta = event.clientX - state.lastX;
    state.lastX = event.clientX;
    state.buffer += delta;

    while (Math.abs(state.buffer) >= sensitivity) {
      if (!hasInteracted) setHasInteracted(true);
      const direction = state.buffer > 0 ? 1 : -1;
      setFrameIndex((current) => {
        return (current + direction + framesCount) % framesCount;
      });
      state.buffer -= direction * sensitivity;
    }
  };

  const handlePointerUp = (event: React.PointerEvent) => {
    isDragging.current = false;
    dragState.current = null;
    (event.target as HTMLElement).releasePointerCapture(event.pointerId);
  };

  return {
    frameIndex,
    hasInteracted,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerLeave: () => {
        isDragging.current = false;
        dragState.current = null;
      },
    },
  };
}

// Main 360 Viewer component using shadcn Dialog - Full Screen like Spinny
export function Viewer360({
  frames,
  isOpen,
  onClose,
  carName = "Car",
}: Viewer360Props) {
  const { frameIndex, hasInteracted, handlers } = useDragRotation(frames.length);
  const [zoom, setZoom] = useState(1);
  const frame = frames[frameIndex];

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

        {/* Close button - top right */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-4 top-4 z-50 w-10 h-10 rounded-full bg-white/90 hover:bg-white shadow-lg"
          onClick={onClose}
        >
          <X className="w-5 h-5 text-gray-700" />
        </Button>

        {/* Full screen car viewer */}
        <div
          className="relative w-full h-full cursor-grab active:cursor-grabbing select-none touch-none overflow-hidden"
          {...handlers}
        >
          {/* Spin and explore overlay - visible until first drag */}
          <SpinOverlay visible={!hasInteracted} />

          {/* Car image - centered and full */}
          <div
            className="absolute inset-0 flex items-center justify-center transition-transform duration-200"
            style={{ transform: `scale(${zoom})` }}
          >
            <Image
              src={frame}
              alt={`360° view of ${carName} - frame ${frameIndex + 1}`}
              fill
              className="object-contain"
              priority
              sizes="100vw"
              draggable={false}
            />
          </div>

          {/* Subtle floor circle gradient */}
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-1/3 bg-linear-to-t from-gray-200/50 to-transparent" />
        </div>

        {/* Bottom controls bar */}
        <div className="absolute bottom-0 left-0 right-0 z-40">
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
      </DialogContent>
    </Dialog>
  );
}
