import type {
  ApiCarData,
  CarData,
  FrameLayer,
  Car360ImagesData,
  CalculatorConfig,
} from "@/types/index";
import { ensureProtocol } from "./url";

/**
 * Transform API car data response to UI-ready CarData format
 */
export function transformApiData(apiData: ApiCarData): CarData {
  const { data } = apiData;
  const { product_photos, pricing, finance, variant } = data;

  // Build gallery from exterior images
  const gallery = product_photos.images.exterior
    .filter((photo) => photo.file.file_type === ".JPG")
    .map((photo) => ({
      src: ensureProtocol(photo.file.url),
      alt: photo.file_label,
    }));

  // Build overview from car data
  const overview = [
    { label: "Make Year", value: `${data.make_month} ${data.make_year}` },
    {
      label: "Registration",
      value: `${data.registration_month} ${data.registration_year}`,
    },
    {
      label: "Fuel Type",
      value: data.fuel_type.charAt(0).toUpperCase() + data.fuel_type.slice(1),
    },
    {
      label: "Transmission",
      value:
        data.transmission.charAt(0).toUpperCase() + data.transmission.slice(1),
    },
    { label: "Kilometers", value: data.mileage },
    {
      label: "Insurance",
      value: `${data.insurance_type} till ${data.insurance_validity_month} ${data.insurance_validity_year}`,
    },
    { label: "Body Type", value: variant.body_type.toUpperCase() },
    { label: "Variant", value: variant.display_name },
    { label: "Milage", value: `15 Kmpl` },
  ];

  // Build price calculator config from finance data
  const financeDetails = finance.best.details;
  const priceCalculator: CalculatorConfig = {
    title: "EMI Calculator",
    hero: {
      label: "Estimated EMI",
      perText: "per month",
      note: "Get pre-approved loan in minutes",
    },
    ctaLabel: "Get Loan Approval",
    interestRate: financeDetails.roi,
    minPrincipal: financeDetails.loan_amount.min,
    sliders: {
      loanAmount: {
        label: "Loan Amount",
        min: financeDetails.loan_amount.min,
        max: financeDetails.loan_amount.max,
        step: 10000,
        defaultValue: financeDetails.loan_amount.best,
      },
      downPayment: {
        label: "Down Payment",
        min: 0,
        max: financeDetails.loan_amount.max,
        step: 10000,
        defaultValue:
          financeDetails.loan_amount.max - financeDetails.loan_amount.best,
      },
      duration: {
        label: "Loan Tenure",
        min: financeDetails.loan_age.min * 12,
        max: financeDetails.loan_age.max * 12,
        step: 6,
        defaultValue: financeDetails.loan_age.best * 12,
      },
    },
    disclaimers: [
      "EMI calculated at " + financeDetails.roi + "% p.a. for illustration purposes",
      "Actual rates may vary based on credit profile",
    ],
  };

  return {
    hero: {
      title: `${data.make} ${data.model}`,
      subtitle: variant.display_name,
      price: `₹${pricing.listing_price.price}`,
      soldOut: data.sold,
      location: "Gurgaon",
      badge: data.sold ? "Sold" : data.booked ? "Booked" : "Available",
    },
    gallery,
    viewer360: {
      layers: [], // Will be populated from 360 images API
      ctaLabel: "View 360°",
      helperText: "Drag to rotate",
    },
    overview,
    priceCalculator,
  };
}

/**
 * Transform 360 Images API response to FrameLayer array
 */
export function transform360ImagesData(data: Car360ImagesData): FrameLayer[] {
  if (!data.is_success || !data.data || data.data.length === 0) {
    return [];
  }

  const carData = data.data[0];
  const layers: FrameLayer[] = [];

  // Add exterior close (main 360° view) - sorted by order/angle
  if (carData.exterior_close?.images?.length > 0) {
    const sortedImages = [...carData.exterior_close.images]
      .sort((a, b) => a.order - b.order)
      .map((img) => ensureProtocol(img.uri));

    layers.push({
      frames: sortedImages,
      label: "Exterior 360°",
    });
  }

  // Add exterior open (doors, boot open view) - sorted by order/angle
  if (carData.exterior_open?.images?.length > 0) {
    const sortedImages = [...carData.exterior_open.images]
      .sort((a, b) => a.order - b.order)
      .map((img) => ensureProtocol(img.uri));

    layers.push({
      frames: sortedImages,
      label: "Open Parts 360°",
    });
  }

  // Add interior view (single image, but we can include it)
  if (carData.interior?.image?.uri) {
    layers.push({
      frames: [ensureProtocol(carData.interior.image.uri)],
      label: "Interior",
    });
  }

  return layers;
}
