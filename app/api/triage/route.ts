import { NextRequest, NextResponse } from 'next/server';
import { analyzeTriage } from '@/lib/ai/triage-service';
import { createClient } from '@/lib/supabase/server';
import { nanoid } from 'nanoid';
import { symptomInputSchema } from '@/lib/schemas';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validation = symptomInputSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { symptoms, userId } = validation.data;

    // Run AI analysis
    const triageResult = await analyzeTriage(symptoms);

    // Generate anonymous session token for HIPAA compliance
    const sessionToken = nanoid(32);

    // Save to database
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('triage_sessions')
      .insert({
        user_id: userId || null,
        session_token: sessionToken,
        symptoms,
        severity_level: triageResult.severityLevel,
        recommended_specialty: triageResult.recommendedSpecialty,
        key_findings: triageResult.keyFindings,
        red_flags: triageResult.redFlags,
        ai_raw_response: triageResult,
      })
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json(
        { error: 'Failed to save triage session' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      triageResult,
      sessionToken,
      sessionId: data.id,
    });
  } catch (error) {
    console.error('Triage API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET endpoint to retrieve triage session by token
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sessionToken = searchParams.get('token');

    if (!sessionToken) {
      return NextResponse.json(
        { error: 'Session token is required' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from('triage_sessions')
      .select('*')
      .eq('session_token', sessionToken)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ session: data });
  } catch (error) {
    console.error('GET triage session error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
