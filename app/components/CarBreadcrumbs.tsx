import Link from "next/link";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";

// Types following Interface Segregation Principle
export type Crumb = {
  label: string;
  href: string;
};

type BreadcrumbsProps = {
  items: Crumb[];
  className?: string;
};

// Composable Breadcrumb Item - Single Responsibility
type BreadcrumbItemProps = {
  item: Crumb;
  isLast: boolean;
};

function BreadcrumbItem({ item, isLast }: BreadcrumbItemProps) {
  return (
    <li className="flex items-center gap-2">
      <Link
        href={item.href}
        className={cn(
          "transition-colors hover:text-foreground",
          isLast ? "text-foreground font-medium" : "text-muted-foreground"
        )}
      >
        {item.label}
      </Link>
      {!isLast && (
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      )}
    </li>
  );
}

// Main Breadcrumbs component - Composition
export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav
      aria-label="breadcrumbs"
      className={cn("text-xs md:text-sm", className)}
    >
      <ul className="flex flex-wrap gap-2">
        {items.map((item, index) => (
          <BreadcrumbItem
            key={item.href}
            item={item}
            isLast={index === items.length - 1}
          />
        ))}
      </ul>
    </nav>
  );
}
