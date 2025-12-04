import { ReactNode } from "react";

type DataCardProps = {
  title: string;
  children: ReactNode;
  className?: string;
};

export function DataCard({ title, children, className }: DataCardProps) {
  // Reusable card shell so every section inherits identical padding/shadows.
  return (
    <section
      className={`rounded-3xl border border-white/60 bg-white/90 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur ${
        className ?? ""
      }`}
    >
      <header className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      </header>
      {children}
    </section>
  );
}



