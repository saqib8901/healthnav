import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <Skeleton className="h-12 w-64 mb-8" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}
