"use client";

import Image from "next/image";
import { useRef, useState } from "react";

type Viewer360Props = {
  frames: string[];
  helperText: string;
  isOpen: boolean;
  onClose: () => void;
};

export function Viewer360({
  frames,
  helperText,
  isOpen,
  onClose,
}: Viewer360Props) {
  // Frame index drives which still from the sprite sheet visible.
  const [frameIndex, setFrameIndex] = useState(0);
  // Pointer state lives in a ref so drags feel smooth without extra renders.
  const dragState = useRef<{ lastX: number; buffer: number } | null>(null);

  const handlePointerDown = () => {
    // No-op: rotation is driven by hover movement, not explicit press.
  };

  const handlePointerMove = (event: React.PointerEvent) => {
    if (!dragState.current) {
      // First movement across the image primes the starting position.
      dragState.current = { lastX: event.clientX, buffer: 0 };
      return;
    }

    const sensitivity = 8; // higher value → slower, smoother spin
    const state = dragState.current;

    const delta = event.clientX - state.lastX;
    state.lastX = event.clientX;
    state.buffer += delta;

    // Consume the buffered movement in fixed-size steps to keep motion fluid.
    while (Math.abs(state.buffer) >= sensitivity) {
      const direction = state.buffer > 0 ? 1 : -1;
      setFrameIndex((current) => {
        const next = (current + direction + frames.length) % frames.length;
        return next;
      });
      state.buffer -= direction * sensitivity;
    }
  };

  const handlePointerUp = () => {
    dragState.current = null;
  };

  if (!isOpen) return null;

  const frame = frames[frameIndex];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur"
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        aria-label="Close 360° view"
        className="group absolute right-6 top-6 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-lg shadow-slate-900/30 ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:bg-slate-900 hover:text-white hover:ring-slate-900/60"
        onClick={onClose}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-semibold text-white group-hover:bg-white group-hover:text-slate-900">
          ✕
        </span>
        <span className="pr-1">Close</span>
      </button>
      <div className="relative mx-auto mt-16 w-[90%] max-w-5xl overflow-hidden rounded-3xl bg-linear-to-b from-slate-900 to-slate-800 p-6 shadow-2xl">
        <div
          className="relative h-[320px] cursor-grab select-none rounded-2xl bg-slate-900 touch-none sm:h-[420px] lg:h-[520px]"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          <Image
            src={frame}
            alt={`360° frame ${frameIndex + 1}`}
            fill
            className="object-contain"
            priority
          />
          <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-transparent via-transparent to-slate-900/40" />
          <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center">
            <div className="flex flex-col items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-xs font-medium text-slate-700 shadow-xl">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-[10px] font-semibold">
                360°
              </div>
              <span>{helperText}</span>
            </div>
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-slate-900/40 backdrop-blur">
            {/* Soft overlay fades out any brand logos on top corners. */}
          </div>
        </div>
        <p className="mt-4 text-center text-xs uppercase tracking-[0.3em] text-slate-200">
          Frame {frameIndex + 1}/{frames.length}
        </p>
      </div>
    </div>
  );
}



