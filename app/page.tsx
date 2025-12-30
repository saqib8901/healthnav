'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2 } from 'lucide-react';

export default function HomePage() {
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (symptoms.trim().length < 10) {
      setError('Please provide more detailed symptoms (at least 10 characters)');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptoms }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to analyze symptoms');
      }

      const data = await response.json();

      // Store session token in sessionStorage (not PII - HIPAA compliant)
      sessionStorage.setItem('triageSessionToken', data.sessionToken);

      // Navigate to results
      router.push(`/results?session=${data.sessionToken}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'An error occurred. Please try again.'
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4 text-blue-600">HealthNav</h1>
        <p className="text-xl text-gray-600">AI-Powered Healthcare Navigation</p>
        <p className="text-sm text-gray-500 mt-2">
          Describe your symptoms and get matched with the right specialist
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="symptoms" className="block text-sm font-medium mb-2">
            What symptoms are you experiencing?
          </label>
          <Textarea
            id="symptoms"
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="Example: I've had a persistent headache for 3 days, especially on my right side. It gets worse with bright lights and I've felt nauseous..."
            rows={6}
            className="w-full"
            disabled={loading}
          />
          <p className="text-xs text-gray-500 mt-1">
            Be as specific as possible. Include duration, severity, and any triggers.
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing symptoms...
            </>
          ) : (
            'Get Recommendations'
          )}
        </Button>
      </form>

      <div className="mt-12 bg-blue-50 rounded-lg p-6">
        <h2 className="font-semibold mb-2">How HealthNav Works</h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
          <li>Describe your symptoms in detail</li>
          <li>AI analyzes and determines urgency level</li>
          <li>Get matched with appropriate specialists</li>
          <li>Book an appointment or download a care summary</li>
        </ol>
      </div>
    </div>
  );
}
