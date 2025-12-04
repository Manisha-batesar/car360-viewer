import { ReactNode } from "react";

type PrimaryButtonProps = {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
};

export function PrimaryButton({
  children,
  onClick,
  className,
  type = "button",
  disabled,
}: PrimaryButtonProps) {
  // Shared CTA button to keep purple treatment consistent everywhere.
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-full bg-linear-to-r from-indigo-600 to-purple-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:translate-y-0.5 hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50 ${
        className ?? ""
      }`}
    >
      {children}
    </button>
  );
}

