"use client";

import type { LayerIndicatorProps } from "@/types/index";

/**
 * Layer switching tabs with progress bar
 * Shows available view layers (Exterior, Interior, etc.)
 */
export function LayerIndicator({
  layers,
  currentLayer,
  onLayerChange,
  progress,
}: LayerIndicatorProps) {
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
                ? "bg-purple-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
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
