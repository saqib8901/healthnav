'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, Calendar, MapPin, Loader2 } from 'lucide-react';
import type { Provider } from '@/types';

function ProvidersContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const specialty = searchParams.get('specialty');
  const sessionToken = searchParams.get('session');

  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!specialty) {
      router.push('/');
      return;
    }

    async function fetchProviders() {
      const response = await fetch(`/api/providers?specialty=${specialty}`);
      const data = await response.json();
      setProviders(data.providers);
      setLoading(false);
    }

    fetchProviders();
  }, [specialty, router]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{specialty} Providers Near You</h1>
        <p className="text-gray-600">{providers.length} providers found</p>
      </div>

      <div className="grid gap-6">
        {providers.map((provider) => (
          <Card key={provider.id} className="p-6">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h2 className="text-2xl font-semibold mb-2">{provider.name}</h2>

                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold">{provider.rating}</span>
                  </div>
                  <span className="text-gray-600">
                    {provider.yearsExperience} years experience
                  </span>
                  {provider.distance && (
                    <div className="flex items-center gap-1 text-gray-600">
                      <MapPin className="h-4 w-4" />
                      {provider.distance}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <Badge variant="outline">{provider.specialty}</Badge>
                  {provider.acceptingNewPatients && (
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                      Accepting New Patients
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="h-4 w-4" />
                  Next available: {provider.nextAvailable}
                </div>
              </div>

              <Button
                onClick={() =>
                  router.push(`/book?provider=${provider.id}&session=${sessionToken}`)
                }
                disabled={!provider.acceptingNewPatients}
              >
                {provider.acceptingNewPatients
                  ? 'Book Appointment'
                  : 'Not Accepting Patients'}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {providers.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600">
            No providers found for this specialty. Please try again or consult a
            General Practitioner.
          </p>
          <Button
            onClick={() => router.push('/')}
            variant="outline"
            className="mt-4"
          >
            Start New Search
          </Button>
        </div>
      )}
    </div>
  );
}

export default function ProvidersPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-16 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      }
    >
      <ProvidersContent />
    </Suspense>
  );
}
