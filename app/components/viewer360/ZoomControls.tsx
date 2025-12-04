"use client";

import { Minus, Plus, Maximize2 } from "lucide-react";
import type { ZoomControlsProps } from "@/types/index";

/**
 * Zoom controls with zoom slider and fullscreen button
 */
export function ZoomControls({
  zoom,
  onZoomIn,
  onZoomOut,
  onFullscreen,
}: ZoomControlsProps) {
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
