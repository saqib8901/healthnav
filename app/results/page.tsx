'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, Clock, FileText, Loader2 } from 'lucide-react';
import type { DbTriageSession } from '@/types';

function ResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionToken = searchParams.get('session');

  const [session, setSession] = useState<DbTriageSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionToken) {
      router.push('/');
      return;
    }

    async function fetchSession() {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('triage_sessions')
        .select('*')
        .eq('session_token', sessionToken)
        .single();

      if (error || !data) {
        router.push('/');
        return;
      }

      setSession(data as DbTriageSession);
      setLoading(false);
    }

    fetchSession();
  }, [sessionToken, router]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!session) return null;

  const severityConfig = {
    emergency: {
      color: 'bg-red-100 text-red-800 border-red-300',
      label: 'EMERGENCY',
      icon: AlertTriangle,
      iconColor: 'text-red-600',
    },
    urgent: {
      color: 'bg-orange-100 text-orange-800 border-orange-300',
      label: 'URGENT',
      icon: AlertTriangle,
      iconColor: 'text-orange-600',
    },
    moderate: {
      color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      label: 'MODERATE',
      icon: Clock,
      iconColor: 'text-yellow-600',
    },
    mild: {
      color: 'bg-green-100 text-green-800 border-green-300',
      label: 'MILD',
      icon: FileText,
      iconColor: 'text-green-600',
    },
  };

  const config = severityConfig[session.severity_level as keyof typeof severityConfig];
  const SeverityIcon = config.icon;

  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      {session.severity_level === 'emergency' && (
        <Alert variant="destructive" className="mb-8">
          <AlertTriangle className="h-5 w-5" />
          <AlertDescription className="text-lg font-semibold">
            CALL 911 IMMEDIATELY - This appears to be a medical emergency. Do not
            delay seeking care.
          </AlertDescription>
        </Alert>
      )}

      <Card className="p-8 mb-8">
        <div className="flex items-center gap-3 mb-6">
          <SeverityIcon className={`h-8 w-8 ${config.iconColor}`} />
          <div>
            <h1 className="text-3xl font-bold">Triage Results</h1>
            <Badge className={`mt-2 ${config.color}`}>{config.label}</Badge>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="font-semibold text-lg mb-2">Recommended Specialty</h2>
            <p className="text-2xl text-blue-600">
              {session.recommended_specialty}
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-lg mb-2">Key Findings</h2>
            <ul className="list-disc list-inside space-y-1">
              {session.key_findings.map((finding, idx) => (
                <li key={idx} className="text-gray-700">
                  {finding}
                </li>
              ))}
            </ul>
          </div>

          {session.red_flags.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h2 className="font-semibold text-lg mb-2 text-red-800">
                Red Flags (Concerning Symptoms)
              </h2>
              <ul className="list-disc list-inside space-y-1">
                {session.red_flags.map((flag, idx) => (
                  <li key={idx} className="text-red-700">
                    {flag}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-6 border-t flex gap-4">
            <Button
              onClick={() =>
                router.push(
                  `/providers?specialty=${session.recommended_specialty}&session=${sessionToken}`
                )
              }
              size="lg"
              className="flex-1"
            >
              Find Providers
            </Button>
            <Button
              onClick={() => router.push(`/doctor-pass?session=${sessionToken}`)}
              variant="outline"
              size="lg"
              className="flex-1"
            >
              Download Doctor Pass
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-16 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
