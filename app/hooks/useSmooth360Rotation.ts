"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FrameLayer, Smooth360RotationResult } from "@/types/index";

/**
 * Drag state for tracking pointer movement and velocity
 */
type DragState = {
  lastX: number;
  lastTime: number;
  velocityBuffer: number[];
};

/**
 * Custom hook for smooth 360 rotation with momentum
 * Handles drag interactions and layer switching
 * Follows Single Responsibility Principle
 */
export function useSmooth360Rotation(
  layers: FrameLayer[]
): Smooth360RotationResult {
  const [currentLayer, setCurrentLayer] = useState(0);
  const [position, setPosition] = useState(0); // Continuous position within current layer
  const [hasInteracted, setHasInteracted] = useState(false);
  const [velocity, setVelocity] = useState(0);

  const dragState = useRef<DragState | null>(null);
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
      setPosition((prev) => {
        let newPos = prev + velocity;
        // Keep looping within current layer
        while (newPos < 0) newPos += currentLayerFrames;
        return newPos % currentLayerFrames;
      });
      setVelocity((prev) => prev * 0.95); // Friction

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
      velocityBuffer: [],
    };
    (event.target as HTMLElement).setPointerCapture(event.pointerId);
  }, []);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent) => {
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
      setPosition((prev) => {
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
    },
    [hasInteracted, currentLayerFrames]
  );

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
  const layerProgress =
    currentLayerFrames > 0 ? frameIndex / currentLayerFrames : 0;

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
