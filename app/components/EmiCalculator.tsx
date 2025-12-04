"use client";

import { useMemo, useState } from "react";
import { DataCard } from "./SectionCard";
import { PrimaryButton } from "./PrimaryButton";

type RangeSetting = {
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
};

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

type PriceCalculatorProps = {
  config: CalculatorConfig;
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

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

  // Treat the *sum* of loan and down payment as a fixed car price, so moving
  // either slider automatically adjusts the other like the real site.
  const carPrice =
    sliders.loanAmount.defaultValue + sliders.downPayment.defaultValue;

  // Core state keeps track of principal; down payment is derived from it.
  const [loanAmount, setLoanAmount] = useState(sliders.loanAmount.defaultValue);
  const [duration, setDuration] = useState(sliders.duration.defaultValue);

  const currentDownPayment = carPrice - loanAmount;

  const principal = Math.max(loanAmount, minPrincipal);
  const monthlyRate = interestRate / 12 / 100;
  const months = duration;

  const emi = useMemo(() => {
    if (monthlyRate === 0) {
      return principal / months;
    }
    const factor = Math.pow(1 + monthlyRate, months);
    return (principal * monthlyRate * factor) / (factor - 1);
  }, [monthlyRate, months, principal]);

  const totalPayable = emi * months;
  const totalInterest = totalPayable - principal;
  const emiDisplay = formatCurrency(Math.round(emi));

  const interestShare = totalInterest / totalPayable || 0;
  const gaugeAngle = Math.min(Math.max(interestShare * 180, 5), 175);

  const renderSlider = (
    id: string,
    setting: RangeSetting,
    value: number,
    onChange: (next: number) => void,
    suffix = ""
  ) => (
    <div>
      <label
        htmlFor={id}
        className="flex items-center justify-between text-sm font-medium text-slate-700"
      >
        {setting.label}
        <span className="text-slate-600">
          {suffix === "Months" ? `${value} ${suffix}` : formatCurrency(value)}
        </span>
      </label>
      <input
        id={id}
        type="range"
        min={setting.min}
        max={setting.max}
        step={setting.step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-2 w-full accent-indigo-600"
      />
      <div className="mt-1 flex justify-between text-xs text-slate-400">
        <span>
          {suffix === "Months"
            ? `${setting.min} ${suffix}`
            : formatCurrency(setting.min)}
        </span>
        <span>
          {suffix === "Months"
            ? `${setting.max} ${suffix}`
            : formatCurrency(setting.max)}
        </span>
      </div>
    </div>
  );

  return (
    <DataCard title={title}>
      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
        <div className="rounded-3xl border border-slate-100 bg-slate-50/60 p-6">
          <p className="text-sm font-semibold text-slate-500">{hero.label}</p>
          <p className="mt-2 text-4xl font-semibold text-violet-600">
            {emiDisplay}{" "}
            <span className="text-base font-medium text-slate-500">
              {hero.perText}
            </span>
          </p>
          <div className="mt-6 flex flex-col items-center justify-center">
            <div className="relative h-40 w-40 overflow-hidden">
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: `conic-gradient(#10b981 0deg ${
                    gaugeAngle * 1
                  }deg, #d1fae5 ${gaugeAngle}deg 180deg, transparent 180deg 360deg)`,
                }}
              />
              <div className="absolute inset-[18%] rounded-full bg-slate-50" />
              <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-slate-50" />
            </div>
            <div className="mt-4 w-full border-t border-slate-200 pt-4 text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Principal Loan Amount
                </span>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(principal)}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-200" />
                  Total Interest Payable
                </span>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(Math.round(totalInterest))}
                </span>
              </div>
            </div>
            <div className="mt-4 flex w-full items-center justify-between rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-inner">
              <span className="flex items-center gap-2 text-violet-600">
                ₹
                <span className="text-slate-500">Total Amount Payable</span>
              </span>
              <span>{formatCurrency(Math.round(totalPayable))}</span>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {renderSlider("loanAmount", sliders.loanAmount, loanAmount, (next) => {
            // Clamp the new loan so the implied down payment stays within range.
            const rawDown = carPrice - next;
            const clampedDown = Math.min(
              Math.max(rawDown, sliders.downPayment.min),
              sliders.downPayment.max
            );
            const adjustedLoan = carPrice - clampedDown;
            setLoanAmount(
              Math.min(
                Math.max(adjustedLoan, sliders.loanAmount.min),
                sliders.loanAmount.max
              )
            );
          })}
          {renderSlider(
            "downPayment",
            sliders.downPayment,
            currentDownPayment,
            (next) => {
              const clampedDown = Math.min(
                Math.max(next, sliders.downPayment.min),
                sliders.downPayment.max
              );
              const rawLoan = carPrice - clampedDown;
              const clampedLoan = Math.min(
                Math.max(rawLoan, sliders.loanAmount.min),
                sliders.loanAmount.max
              );
              setLoanAmount(clampedLoan);
            }
          )}
          {renderSlider(
            "duration",
            sliders.duration,
            duration,
            setDuration,
            "Months"
          )}
          <PrimaryButton className="w-full justify-center py-3 text-base font-semibold">
            {ctaLabel}
          </PrimaryButton>
          <p className="text-center text-xs text-slate-500">{hero.note}</p>
        </div>
      </div>

      <div className="mt-6 space-y-2 border-t border-dashed border-slate-200 pt-4 text-sm text-slate-500">
        {disclaimers.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </DataCard>
  );
}



