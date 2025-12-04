import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type InfoChipProps = {
  label: string;
  className?: string;
};

// Simple wrapper using shadcn Badge - Single Responsibility
export function InfoChip({ label, className }: InfoChipProps) {
  return (
    <Badge variant="outline" className={cn("text-xs font-medium", className)}>
      {label}
    </Badge>
  );
}
