import Link from "next/link";

export type Crumb = {
  label: string;
  href: string;
};

type BreadcrumbsProps = {
  items: Crumb[];
};

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  // Mirrors a marketplace-style top nav trail while keeping spacing tight.
  return (
    <nav aria-label="breadcrumbs" className="text-xs text-slate-500 md:text-sm">
      <ul className="flex flex-wrap gap-2">
        {items.map((item, index) => (
          <li key={item.href} className="flex items-center gap-2">
            <Link
              href={item.href}
              className="text-slate-600 transition hover:text-indigo-600"
            >
              {item.label}
            </Link>
            {index < items.length - 1 && (
              <span className="text-slate-400">›</span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}



