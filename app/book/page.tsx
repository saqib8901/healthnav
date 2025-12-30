'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { findProviderById } from '@/lib/data/mock-providers';
import { bookingFormSchema } from '@/lib/schemas';
import { createClient } from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';

function BookingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const providerId = searchParams.get('provider');
  const sessionToken = searchParams.get('session');

  const [formData, setFormData] = useState({
    userName: '',
    userEmail: '',
    userPhone: '',
    preferredDate: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const provider = providerId ? findProviderById(providerId) : null;

  useEffect(() => {
    if (!providerId || !provider) {
      router.push('/');
    }
  }, [providerId, provider, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    // Validate with Zod
    const validation = bookingFormSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0].toString()] = err.message;
        }
      });
      setErrors(fieldErrors);
      setLoading(false);
      return;
    }

    // Save to database
    try {
      const supabase = createClient();

      // First, get the triage session ID from the token
      const { data: sessionData } = await supabase
        .from('triage_sessions')
        .select('id')
        .eq('session_token', sessionToken)
        .single();

      const { error } = await supabase.from('bookings').insert({
        triage_session_id: sessionData?.id || null,
        provider_id: providerId,
        user_name: formData.userName,
        user_email: formData.userEmail,
        user_phone: formData.userPhone,
        preferred_date: formData.preferredDate,
      });

      if (error) throw error;

      setSuccess(true);
      setTimeout(() => router.push('/'), 3000);
    } catch (err) {
      setErrors({
        general: 'Failed to submit booking. Please try again.',
      });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!provider) return null;

  if (success) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl">
        <Alert className="bg-green-50 border-green-200">
          <AlertDescription className="text-green-800 text-lg">
            Booking request submitted successfully! The provider will contact you
            shortly at {formData.userEmail}. Redirecting...
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-2xl">
      <Card className="p-8">
        <h1 className="text-3xl font-bold mb-6">Book Appointment</h1>

        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <h2 className="font-semibold text-lg">{provider.name}</h2>
          <p className="text-gray-600">{provider.specialty}</p>
          <p className="text-sm text-gray-500 mt-1">
            Next available: {provider.nextAvailable}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Full Name</label>
            <Input
              value={formData.userName}
              onChange={(e) =>
                setFormData({ ...formData, userName: e.target.value })
              }
              placeholder="John Doe"
              disabled={loading}
            />
            {errors.userName && (
              <p className="text-sm text-red-600 mt-1">{errors.userName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <Input
              type="email"
              value={formData.userEmail}
              onChange={(e) =>
                setFormData({ ...formData, userEmail: e.target.value })
              }
              placeholder="john@example.com"
              disabled={loading}
            />
            {errors.userEmail && (
              <p className="text-sm text-red-600 mt-1">{errors.userEmail}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Phone Number
            </label>
            <Input
              type="tel"
              value={formData.userPhone}
              onChange={(e) =>
                setFormData({ ...formData, userPhone: e.target.value })
              }
              placeholder="1234567890"
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">
              Enter 10 digits (numbers only, no spaces or dashes)
            </p>
            {errors.userPhone && (
              <p className="text-sm text-red-600 mt-1">{errors.userPhone}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Preferred Date
            </label>
            <Input
              type="date"
              value={formData.preferredDate}
              onChange={(e) =>
                setFormData({ ...formData, preferredDate: e.target.value })
              }
              min={new Date().toISOString().split('T')[0]}
              disabled={loading}
            />
            {errors.preferredDate && (
              <p className="text-sm text-red-600 mt-1">{errors.preferredDate}</p>
            )}
          </div>

          {errors.general && (
            <Alert variant="destructive">
              <AlertDescription>{errors.general}</AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              'Submit Booking Request'
            )}
          </Button>
        </form>
      </Card>
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-16 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      }
    >
      <BookingContent />
    </Suspense>
  );
}
