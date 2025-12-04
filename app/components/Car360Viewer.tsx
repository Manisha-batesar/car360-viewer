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
import { cn } from "@/lib/utils";

// Types following Interface Segregation
type Viewer360Props = {
  frames: string[];
  helperText: string;
  isOpen: boolean;
  onClose: () => void;
};

// Composable frame indicator - Single Responsibility
type FrameIndicatorProps = {
  helperText: string;
};

function FrameIndicator({
  helperText,
}: FrameIndicatorProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-full bg-background/90 px-4 py-2 text-xs font-medium text-muted-foreground shadow-xl">
      <div className="flex h-8 w-8 items-center justify-center rounded-full border bg-muted text-[10px] font-semibold">
        360°
      </div>
      <span>{helperText}</span>
    </div>
  );
}

// Composable frame counter - Single Responsibility
type FrameCounterProps = {
  currentFrame: number;
  totalFrames: number;
};

function FrameCounter({ currentFrame, totalFrames }: FrameCounterProps) {
  return (
    <p className="mt-4 text-center text-xs uppercase tracking-[0.3em] text-muted-foreground">
      Frame {currentFrame}/{totalFrames}
    </p>
  );
}

// Custom hook for drag rotation - Single Responsibility & Reusability
function useDragRotation(framesCount: number) {
  const [frameIndex, setFrameIndex] = useState(0);
  const dragState = useRef<{ lastX: number; buffer: number } | null>(null);

  const handlePointerDown = () => {
    // No-op: rotation is driven by hover movement
  };

  const handlePointerMove = (event: React.PointerEvent) => {
    if (!dragState.current) {
      dragState.current = { lastX: event.clientX, buffer: 0 };
      return;
    }

    const sensitivity = 8;
    const state = dragState.current;
    const delta = event.clientX - state.lastX;
    state.lastX = event.clientX;
    state.buffer += delta;

    while (Math.abs(state.buffer) >= sensitivity) {
      const direction = state.buffer > 0 ? 1 : -1;
      setFrameIndex((current) => {
        return (current + direction + framesCount) % framesCount;
      });
      state.buffer -= direction * sensitivity;
    }
  };

  const handlePointerUp = () => {
    dragState.current = null;
  };

  return {
    frameIndex,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerLeave: handlePointerUp,
    },
  };
}

// Main 360 Viewer component using shadcn Dialog
export function Viewer360({
  frames,
  helperText,
  isOpen,
  onClose,
}: Viewer360Props) {
  const { frameIndex, handlers } = useDragRotation(frames.length);
  const frame = frames[frameIndex];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-w-5xl border-none bg-linear-to-b from-slate-900 to-slate-800 p-6"
        showCloseButton={false}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>360° Car View</DialogTitle>
          <DialogDescription>
            Drag horizontally to rotate the car view
          </DialogDescription>
        </DialogHeader>

        {/* Custom close button */}
        <Button
          variant="secondary"
          size="sm"
          className="absolute right-4 top-4 z-10 gap-2 rounded-full"
          onClick={onClose}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
            ✕
          </span>
          Close
        </Button>

        {/* Interactive frame viewer */}
        <div
          className={cn(
            "relative h-80 cursor-grab select-none rounded-xl bg-slate-900 touch-none",
            "sm:h-[420px] lg:h-[520px]"
          )}
          {...handlers}
        >
          <Image
            src={frame}
            alt={`360° frame ${frameIndex + 1}`}
            fill
            className="object-contain"
            priority
          />

          {/* Gradient overlay */}
          <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-transparent via-transparent to-slate-900/40" />

          {/* Frame indicator */}
          <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center">
            <FrameIndicator
              helperText={helperText}
            />
          </div>

          {/* Top overlay */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-slate-900/40 backdrop-blur" />
        </div>

        <FrameCounter
          currentFrame={frameIndex + 1}
          totalFrames={frames.length}
        />
      </DialogContent>
    </Dialog>
  );
}
