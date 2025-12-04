"use client";

import type { LoadingOverlayProps } from "@/types/index";

/**
 * Circular progress loading overlay
 * Shows image preload progress before revealing the 360 viewer
 */
export function LoadingOverlay({
  visible,
  progress,
  totalImages,
}: LoadingOverlayProps) {
  if (!visible) return null;

  const percentage =
    totalImages > 0 ? Math.round((progress / totalImages) * 100) : 0;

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
            <span className="text-xl font-bold text-purple-600">
              {percentage}%
            </span>
          </div>
        </div>

        <div className="text-center">
          <p className="text-lg font-medium text-gray-700">
            Loading 360° view
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {progress} of {totalImages} images loaded
          </p>
        </div>
      </div>
    </div>
  );
}
