// Core Domain Types for HealthNav

export interface TriageResult {
  severityLevel: 'emergency' | 'urgent' | 'moderate' | 'mild';
  recommendedSpecialty: string;
  keyFindings: string[];
  redFlags: string[];
  estimatedWaitTime: string;
  explanation: string;
}

export interface Provider {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  yearsExperience: number;
  nextAvailable: string;
  acceptingNewPatients: boolean;
  distance?: string;
  imageUrl?: string;
}

export interface TriageSession {
  id: string;
  sessionToken: string;
  userId?: string;
  symptoms: string;
  severityLevel: TriageResult['severityLevel'];
  recommendedSpecialty: string;
  keyFindings: string[];
  redFlags: string[];
  aiRawResponse: any;
  createdAt: string;
}

export interface Booking {
  id: string;
  triageSessionId: string;
  providerId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  preferredDate: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
}

// Database types (snake_case to match Supabase)
export interface DbTriageSession {
  id: string;
  session_token: string;
  user_id?: string;
  symptoms: string;
  severity_level: string;
  recommended_specialty: string;
  key_findings: string[];
  red_flags: string[];
  ai_raw_response: any;
  created_at: string;
}

export interface DbBooking {
  id: string;
  triage_session_id: string;
  provider_id: string;
  user_name: string;
  user_email: string;
  user_phone: string;
  preferred_date: string;
  status: string;
  created_at: string;
}
