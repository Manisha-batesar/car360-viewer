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

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="flex items-center justify-between text-sm font-medium text-foreground"
      >
        {setting.label}
        <span className="text-muted-foreground">{formatValue(value)}</span>
      </label>
      <Slider
        id={id}
        min={setting.min}
        max={setting.max}
        step={setting.step}
        value={[value]}
        onValueChange={(values) => onChange(values[0])}
        className="mt-3"
      />
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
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
    <div>
      <p className="text-sm font-semibold text-muted-foreground">{label}</p>
      <p className="mt-2 text-4xl font-semibold text-violet-600">
        {emi}{" "}
        <span className="text-base font-medium text-muted-foreground">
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
  const gaugeAngle = Math.min(Math.max(interestShare * 180, 5), 175);

  return (
    <div className="flex flex-col items-center justify-center">
      {/* Gauge visual */}
      <div className="relative h-40 w-40 overflow-hidden">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `conic-gradient(#10b981 0deg ${gaugeAngle}deg, #d1fae5 ${gaugeAngle}deg 180deg, transparent 180deg 360deg)`,
          }}
        />
        <div className="absolute inset-[18%] rounded-full bg-muted" />
        <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-muted" />
      </div>

      {/* Legend */}
      <div className="mt-4 w-full border-t pt-4 text-sm">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Principal Loan Amount
          </span>
          <span className="font-semibold text-foreground">
            {formatCurrency(principal)}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-200" />
            Total Interest Payable
          </span>
          <span className="font-semibold text-foreground">
            {formatCurrency(Math.round(totalInterest))}
          </span>
        </div>
      </div>

      {/* Total */}
      <div className="mt-4 flex w-full items-center justify-between rounded-xl bg-card px-4 py-3 text-sm font-semibold shadow-inner">
        <span className="flex items-center gap-2 text-violet-600">
          ₹
          <span className="text-muted-foreground">Total Amount Payable</span>
        </span>
        <span>{formatCurrency(Math.round(totalPayable))}</span>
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
    <div className="mt-6 space-y-2 border-t border-dashed pt-4 text-sm text-muted-foreground">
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
    <DataCard title={title}>
      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
        {/* Left column - EMI display and gauge */}
        <div className="rounded-2xl border bg-muted/50 p-6">
          <EmiDisplay emi={emiDisplay} label={hero.label} perText={hero.perText} />
          <div className="mt-6">
            <GaugeChart
              interestShare={interestShare}
              principal={principal}
              totalInterest={totalInterest}
              totalPayable={totalPayable}
            />
          </div>
        </div>

        {/* Right column - Sliders and CTA */}
        <div className="space-y-8">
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
          <PrimaryButton className="w-full justify-center py-3 text-base font-semibold">
            {ctaLabel}
          </PrimaryButton>
          <p className="text-center text-xs text-muted-foreground">
            {hero.note}
          </p>
        </div>
      </div>

      <Disclaimers disclaimers={disclaimers} />
    </DataCard>
  );
}
