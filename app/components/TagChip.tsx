type InfoChipProps = {
  label: string;
};

export function InfoChip({ label }: InfoChipProps) {
  // Small rounded chip for tags such as mileage/fuel in the similar cars list.
  return (
    <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm">
      {label}
    </span>
  );
}



