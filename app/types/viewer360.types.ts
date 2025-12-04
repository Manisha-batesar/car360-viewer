import { FrameLayer } from "./car.types";

/**
 * Single 360 image metadata from API
 */
export type Car360Image = {
  id: number;
  uri: string;
  order: number;
  angle: number;
  slug: string;
};

/**
 * 360 images API response structure
 */
export type Car360ImagesData = {
  data: {
    id: number;
    interior: {
      lead_id: number;
      version_id: number;
      start_frame_order: number;
      view_type: string;
      image: Car360Image;
    };
    exterior_close: {
      lead_id: number;
      version_id: number;
      start_frame_order: number;
      view_type: string;
      images: Car360Image[];
    };
    exterior_open: {
      lead_id: number;
      version_id: number;
      start_frame_order: number;
      view_type: string;
      images: Car360Image[];
    };
  }[];
  is_success: boolean;
  status_code: number;
};

/**
 * Props for the Viewer360 component
 */
export type Viewer360Props = {
  layers: FrameLayer[];
  helperText: string;
  isOpen: boolean;
  onClose: () => void;
  carName?: string;
  isLoading?: boolean;
};

/**
 * Props for SpinOverlay component
 */
export type SpinOverlayProps = {
  visible: boolean;
  layerLabel?: string;
};

/**
 * Props for LayerIndicator component
 */
export type LayerIndicatorProps = {
  layers: FrameLayer[];
  currentLayer: number;
  onLayerChange: (layer: number) => void;
  progress: number;
};

/**
 * Props for ZoomControls component
 */
export type ZoomControlsProps = {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFullscreen: () => void;
};

/**
 * Props for LoadingOverlay component
 */
export type LoadingOverlayProps = {
  visible: boolean;
  progress: number;
  totalImages: number;
};

/**
 * Return type for useSmooth360Rotation hook
 */
export type Smooth360RotationResult = {
  frameIndex: number;
  currentLayer: number;
  layerProgress: number;
  hasInteracted: boolean;
  switchToLayer: (layerIndex: number) => void;
  handlers: {
    onPointerDown: (event: React.PointerEvent) => void;
    onPointerMove: (event: React.PointerEvent) => void;
    onPointerUp: (event: React.PointerEvent) => void;
    onPointerLeave: () => void;
  };
};
