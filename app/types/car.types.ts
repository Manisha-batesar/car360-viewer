/**
 * Configuration for a range slider in EMI calculator
 */
export type RangeSetting = {
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
};

/**
 * Full EMI calculator configuration
 */
export type CalculatorConfig = {
  title: string;
  hero: {
    label: string;
    perText: string;
    note: string;
  };
  ctaLabel: string;
  interestRate: number;
  minPrincipal: number;
  sliders: {
    loanAmount: RangeSetting;
    downPayment: RangeSetting;
    duration: RangeSetting;
  };
  disclaimers: string[];
};

/**
 * Product photo from API
 */
export type ProductPhoto = {
  file: {
    url: string;
    file_type?: string;
  };
  file_label: string;
  thumbnail?: string;
};

/**
 * Categorized product photos from API
 */
export type ProductPhotos = {
  images: {
    exterior: ProductPhoto[];
    interior: ProductPhoto[];
    engine: ProductPhoto[];
    tyres: ProductPhoto[];
    top_features: ProductPhoto[];
  };
  extra: ProductPhoto[];
};

/**
 * Full car data API response structure
 */
export type ApiCarData = {
  data: {
    make: string;
    model: string;
    variant: {
      display_name: string;
      body_type: string;
    };
    make_year: number;
    make_month: string;
    mileage: string;
    fuel_type: string;
    transmission: string;
    pricing: {
      listing_price: {
        price: string;
        message: string;
      };
      market_price: {
        price: string;
        message: string;
      };
    };
    product_photos: ProductPhotos;
    sold: boolean;
    booked: boolean;
    finance: {
      best: {
        details: {
          loan_amount: { min: number; max: number; best: number };
          roi: number;
          loan_age: { min: number; max: number; best: number };
          emi: { best: string };
        };
      };
    };
    insurance_type: string;
    insurance_validity_month: string;
    insurance_validity_year: number;
    registration_year: number;
    registration_month: string;
  };
};

/**
 * Single frame layer for 360 viewer
 */
export type FrameLayer = {
  frames: string[];
  label: string;
};

/**
 * Hero section data for UI
 */
export type HeroData = {
  title: string;
  subtitle: string;
  price: string;
  soldOut: boolean;
  location: string;
  badge: string;
};

/**
 * Gallery image for carousel
 */
export type GalleryImage = {
  src: string;
  alt: string;
};

/**
 * Overview item (spec)
 */
export type OverviewItem = {
  label: string;
  value: string;
};

/**
 * Viewer 360 configuration
 */
export type Viewer360Config = {
  layers: FrameLayer[];
  ctaLabel: string;
  helperText: string;
};

/**
 * Transformed car data for UI consumption
 */
export type CarData = {
  hero: HeroData;
  gallery: GalleryImage[];
  viewer360: Viewer360Config;
  overview: OverviewItem[];
  priceCalculator: CalculatorConfig;
};
