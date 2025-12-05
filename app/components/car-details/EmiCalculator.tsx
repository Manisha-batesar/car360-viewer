"use client";

import { useMemo, useState } from "react";
import { DataCard } from "./SectionCard";
import { PrimaryButton } from "@/app/components/shared/PrimaryButton";
import { Slider } from "@/components/ui/slider";
import type { CalculatorConfig, RangeSetting } from "@/types/index";

// Re-export CalculatorConfig for backward compatibility
export type { CalculatorConfig } from "@/types/index";

type PriceCalculatorProps = {
  config: CalculatorConfig;
};

/**
 * Format number as Indian currency
 */
const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

/**
 * Custom hook for EMI calculation
 * Follows Single Responsibility Principle
 */
function useEmiCalculation(
  principal: number,
  monthlyRate: number,
  months: number
) {
  return useMemo(() => {
    if (monthlyRate === 0) {
      return principal / months;
    }
    const factor = Math.pow(1 + monthlyRate, months);
    return (principal * monthlyRate * factor) / (factor - 1);
  }, [monthlyRate, months, principal]);
}

/**
 * Composable Slider with Label
 * Follows Single Responsibility Principle
 */
type LabeledSliderProps = {
  id: string;
  setting: RangeSetting;
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
  className?: string;
};

function LabeledSlider({
  id,
  setting,
  value,
  onChange,
  suffix = "",
  className,
}: LabeledSliderProps) {
  const formatValue = (val: number) =>
    suffix === "Months" ? `${val} ${suffix}` : formatCurrency(val);

  const highlightLabel = id === "loanAmount";

  return (
    <div className={className}>
      <div className="flex items-end justify-between gap-3">
        <div className="flex items-center gap-1 text-base font-semibold text-[#2f1b4d]">
          <span className="relative inline-flex items-center">
            {highlightLabel && (
              <span className="absolute inset-0 -z-10 rounded-md bg-[#e8e1ff]" />
            )}
            <span className={highlightLabel ? "px-1.5 py-0.5" : ""}>
              {setting.label}
            </span>
          </span>
          {id === "downPayment" && (
            <sup className="text-[11px] font-semibold text-[#7b1fd9]">*</sup>
          )}
        </div>
        <span className="text-lg font-semibold text-[#7b1fd9]">
          {formatValue(value)}
        </span>
      </div>

      <Slider
        id={id}
        min={setting.min}
        max={setting.max}
        step={setting.step}
        value={[value]}
        onValueChange={(values) => onChange(values[0])}
        className="mt-4"
        trackClassName="h-2 bg-[#efe8ff]"
        rangeClassName="bg-[#6b17ce]"
        thumbClassName="size-5 border-0 bg-white shadow-[0_10px_20px_rgba(107,23,206,0.35)]"
      />
      <div className="mt-2 flex justify-between text-xs font-medium text-[#7c7c8c]">
        <span>{formatValue(setting.min)}</span>
        <span>{formatValue(setting.max)}</span>
      </div>
    </div>
  );
}

/**
 * Composable EMI Display
 * Follows Single Responsibility Principle
 */
type EmiDisplayProps = {
  emi: string;
  label: string;
  perText: string;
};

function EmiDisplay({ emi, label, perText }: EmiDisplayProps) {
  return (
    <div className="rounded-3xl bg-white/90 px-6 py-5 shadow-[0_10px_30px_rgba(111,26,209,0.05)]">
      <p className="text-sm font-semibold text-[#8f8fa3]">{label}</p>
      <p className="mt-2 text-5xl font-extrabold leading-tight text-[#7b1fd9]">
        {emi}{" "}
        <span className="align-baseline text-xl font-semibold text-[#8f8fa3]">
          {perText}
        </span>
      </p>
    </div>
  );
}

/**
 * Composable Gauge Chart
 * Follows Single Responsibility Principle
 */
type GaugeChartProps = {
  interestShare: number;
  principal: number;
  totalInterest: number;
  totalPayable: number;
};

function GaugeChart({
  interestShare,
  principal,
  totalInterest,
  totalPayable,
}: GaugeChartProps) {
  // Ensure interest share is a finite value between 0 and 1
  const share = Math.max(0, Math.min(1, Number.isFinite(interestShare) ? interestShare : 0));

  // Place the green arc at the end of the circle (near 360deg) so it visually starts at
  // the right edge and grows upward toward the top as `share` increases.
  // startDeg no longer needed when using SVG arc; kept computation removed

  // Use an SVG semicircle for pixel-accurate control. The semicircle path runs from
  // right (3 o'clock) -> top (12 o'clock) -> left (9 o'clock). We control the visible
  // portion of the top arc with strokeDashoffset so the green arc grows from right up to top.
  const R = 84; // radius in SVG user units (keeps similar sizing to previous layout)
  const strokeW = 18; // thinner stroke to match screenshot
  const CX = 100;
  const CY = 100;
  const arcLength = Math.PI * R; // length of semicircle
  const visibleLength = share * arcLength;
  const dashOffset = Math.round(arcLength - visibleLength);

  const topArcPath = `M ${CX + R} ${CY} A ${R} ${R} 0 0 0 ${CX - R} ${CY}`;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative h-36 w-full overflow-hidden">
        <div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2">
          <div className="relative h-full w-full rounded-full">
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet">
              {/* background semicircle */}
              <path d={topArcPath} stroke="#e9f0f4" strokeWidth={strokeW} strokeLinecap="round" fill="none" />
              {/* foreground (green) arc - controlled via strokeDashoffset */}
              <path
                d={topArcPath}
                stroke="#00c7a5"
                strokeWidth={strokeW}
                strokeLinecap="round"
                fill="none"
                strokeDasharray={arcLength}
                strokeDashoffset={dashOffset}
                style={{ transition: "stroke-dashoffset 280ms ease" }}
              />
            </svg>
            <div className="absolute inset-[18%] rounded-full bg-white" />
            <div className="absolute inset-[22%] rounded-full bg-[#f7f9fc]" />
          </div>
        </div>
      </div>

      <div className="mt-4 w-full border-t border-[#efeff6] pt-4 text-sm">
        <div className="flex items-center justify-between text-[#7c7c8c]">
          <span className="flex items-center gap-2 font-medium">
            <span className="h-3 w-3 rounded-[6px] bg-[#b8f1da]" />
            Principal Loan Amount
          </span>
          <span className="font-semibold text-[#444466]">
            {formatCurrency(principal)}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between text-[#7c7c8c]">
          <span className="flex items-center gap-2 font-medium">
            <span className="h-3 w-3 rounded-[6px] bg-[#05c1a4]" />
            Total Interest Payable
          </span>
          <span className="font-semibold text-[#444466]">
            {formatCurrency(Math.round(totalInterest))}
          </span>
        </div>
      </div>

      <div className="mt-5 flex w-full items-center justify-between rounded-2xl border border-[#eeeafc] bg-white px-4 py-3 text-sm font-semibold text-[#292948] shadow-[0_10px_30px_rgba(17,17,66,0.05)]">
        <span className="flex items-center gap-3 text-[#5c0fb8]">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ede3ff] text-base font-bold">
            ₹
          </span>
          <span className="text-sm font-semibold text-[#3a3a5a]">
            Total Amount Payable
          </span>
        </span>
        <span className="text-base font-bold text-[#2d2d4d]">
          {formatCurrency(Math.round(totalPayable))}
        </span>
      </div>
    </div>
  );
}

/**
 * Composable Disclaimers
 * Follows Single Responsibility Principle
 */
type DisclaimersProps = {
  disclaimers: string[];
};

function Disclaimers({ disclaimers }: DisclaimersProps) {
  return (
    <div className="mt-8 space-y-2 border-t border-dashed border-[#d9d9e4] pt-4 text-xs font-medium leading-relaxed text-[#8f8fa3]">
      {disclaimers.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}

/**
 * Main EMI Calculator component using composition
 */
export function PriceCalculator({ config }: PriceCalculatorProps) {
  const {
    title,
    hero,
    ctaLabel,
    interestRate,
    minPrincipal,
    sliders,
    disclaimers,
  } = config;

  // Enforce a hard minimum loan amount (INR)
  const MIN_LOAN = 100000;

  // Treat the sum of loan and down payment as a fixed car price
  const carPrice =
    sliders.loanAmount.defaultValue + sliders.downPayment.defaultValue;

  // Core state
  const [loanAmount, setLoanAmount] = useState(
    Math.max(sliders.loanAmount.defaultValue, MIN_LOAN)
  );
  const [duration, setDuration] = useState(sliders.duration.defaultValue);

  const currentDownPayment = carPrice - loanAmount;
  const principal = Math.max(loanAmount, minPrincipal, MIN_LOAN);
  const monthlyRate = interestRate / 12 / 100;
  const months = duration;

  // Use custom hook for EMI calculation
  const emi = useEmiCalculation(principal, monthlyRate, months);

  const totalPayable = emi * months;
  const totalInterest = totalPayable - principal;
  const interestShare = totalInterest / totalPayable || 0;
  const emiDisplay = formatCurrency(Math.round(emi));

  // Handler for loan amount changes
  const handleLoanChange = (next: number) => {
    const rawDown = carPrice - next;
    const clampedDown = Math.min(
      Math.max(rawDown, sliders.downPayment.min),
      sliders.downPayment.max
    );
    const adjustedLoan = carPrice - clampedDown;
    const minLoanAllowed = Math.max(sliders.loanAmount.min, MIN_LOAN);
    const clampedLoan = Math.min(
      Math.max(adjustedLoan, minLoanAllowed),
      sliders.loanAmount.max
    );
    setLoanAmount(clampedLoan);
  };

  // Handler for down payment changes
  const handleDownPaymentChange = (next: number) => {
    const clampedDown = Math.min(
      Math.max(next, sliders.downPayment.min),
      sliders.downPayment.max
    );
    const rawLoan = carPrice - clampedDown;
    const minLoanAllowed = Math.max(sliders.loanAmount.min, MIN_LOAN);
    const clampedLoan = Math.min(
      Math.max(rawLoan, minLoanAllowed),
      sliders.loanAmount.max
    );
    setLoanAmount(clampedLoan);
  };

  return (
    <DataCard
      title={title}
      className="rounded-[30px] border-[#edeaf7] bg-white shadow-[0_20px_60px_rgba(17,17,66,0.05)]"
      headerClassName="px-8 pt-8"
      contentClassName="px-8 pb-8"
    >
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:divide-x lg:divide-[#f0eff7]">
        {/* Left column - EMI display and gauge */}
        <div className="space-y-6 pr-0 lg:pr-8">
          <EmiDisplay emi={emiDisplay} label={hero.label} perText={hero.perText} />
          <div className="rounded-3xl border border-[#eff2f8] bg-[#f9fbff] px-6 py-6 shadow-inner">
            <GaugeChart
              interestShare={interestShare}
              principal={principal}
              totalInterest={totalInterest}
              totalPayable={totalPayable}
            />
          </div>
        </div>

        {/* Right column - Sliders and CTA */}
        <div className="flex flex-col gap-7 pl-0 lg:pl-8">
          <LabeledSlider
            id="loanAmount"
            setting={{ ...sliders.loanAmount, min: Math.max(sliders.loanAmount.min, MIN_LOAN) }}
            value={loanAmount}
            onChange={handleLoanChange}
          />
          <LabeledSlider
            id="downPayment"
            setting={sliders.downPayment}
            value={currentDownPayment}
            onChange={handleDownPaymentChange}
          />
          <LabeledSlider
            id="duration"
            setting={sliders.duration}
            value={duration}
            onChange={setDuration}
            suffix="Months"
          />
          <PrimaryButton className="w-full justify-center gap-3 rounded-full bg-[#6b17ce] py-4 text-base font-semibold shadow-[0_16px_30px_rgba(107,23,206,0.35)] hover:bg-[#5a12b0]">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f6c923] text-sm font-bold text-[#422200]">
              ₹
            </span>
            {ctaLabel}
          </PrimaryButton>
          <p className="text-sm font-medium text-[#8f8fa3]">{hero.note}</p>
        </div>
      </div>

      <Disclaimers disclaimers={disclaimers} />
    </DataCard>
  );
}
