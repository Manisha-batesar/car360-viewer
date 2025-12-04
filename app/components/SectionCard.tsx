import { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Following Open/Closed Principle - extensible via props
type DataCardProps = {
  title: string;
  children: ReactNode;
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  action?: ReactNode;
};

export function DataCard({
  title,
  children,
  className,
  headerClassName,
  contentClassName,
  action,
}: DataCardProps) {
  return (
    <Card
      className={cn(
        "border-border/50 bg-card/90 backdrop-blur",
        className
      )}
    >
      <CardHeader className={cn("flex-row items-center justify-between", headerClassName)}>
        <CardTitle className="text-lg">{title}</CardTitle>
        {action}
      </CardHeader>
      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
  );
}
