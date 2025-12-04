"use client";

import { RotateCcw } from "lucide-react";
import type { SpinOverlayProps } from "@/types/index";

/**
 * Overlay shown until first user interaction
 * Instructs user to drag to rotate the car
 */
export function SpinOverlay({ visible, layerLabel }: SpinOverlayProps) {
  if (!visible) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-purple-900">
        {/* 360 rotate icon */}
        <div className="relative">
          <RotateCcw className="w-10 h-10 stroke-[1.5] animate-spin-slow" />
        </div>
        <div className="text-center">
          <p className="text-xl font-semibold tracking-tight">
            Spin and explore
          </p>
          <p className="text-base text-purple-700/80">
            {layerLabel
              ? `Viewing: ${layerLabel}`
              : "Click and drag to rotate the car"}
          </p>
        </div>
      </div>
    </div>
  );
}
