"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/**
 * Props for ErrorState component
 */
type ErrorStateProps = {
  message: string;
};

/**
 * Error display with retry button
 * Shown when car data fails to load
 */
export function ErrorState({ message }: ErrorStateProps) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-20 text-center">
      <Card>
        <CardContent className="pt-6">
          <h1 className="text-2xl font-semibold text-foreground">
            Something went wrong
          </h1>
          <p className="mt-2 text-muted-foreground">{message}</p>
          <Button onClick={() => window.location.reload()} className="mt-4">
            Try Again
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
