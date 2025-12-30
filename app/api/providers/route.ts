import { NextRequest, NextResponse } from 'next/server';
import { findProvidersBySpecialty, findProviderById } from '@/lib/data/mock-providers';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const specialty = searchParams.get('specialty');
  const providerId = searchParams.get('id');

  // Get specific provider by ID
  if (providerId) {
    const provider = findProviderById(providerId);
    if (!provider) {
      return NextResponse.json(
        { error: 'Provider not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ provider });
  }

  // Get providers by specialty
  if (!specialty) {
    return NextResponse.json(
      { error: 'Specialty parameter is required' },
      { status: 400 }
    );
  }

  const providers = findProvidersBySpecialty(specialty);

  return NextResponse.json({
    providers,
    count: providers.length,
    specialty: specialty,
  });
}
