'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container mx-auto px-4 py-16 max-w-2xl">
      <Alert variant="destructive">
        <AlertTriangle className="h-5 w-5" />
        <AlertTitle className="text-lg font-semibold mb-2">
          Something went wrong
        </AlertTitle>
        <AlertDescription className="space-y-4">
          <p>We encountered an error processing your request.</p>
          <Button onClick={reset} variant="outline">
            Try Again
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  );
}
