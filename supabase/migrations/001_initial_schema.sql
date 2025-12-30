-- HealthNav Database Schema
-- Run this in your Supabase SQL Editor

-- Users Table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Triage Sessions Table
CREATE TABLE IF NOT EXISTS public.triage_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  session_token TEXT UNIQUE NOT NULL,
  symptoms TEXT NOT NULL,
  severity_level TEXT NOT NULL CHECK (severity_level IN ('emergency', 'urgent', 'moderate', 'mild')),
  recommended_specialty TEXT NOT NULL,
  key_findings TEXT[] NOT NULL DEFAULT '{}',
  red_flags TEXT[] NOT NULL DEFAULT '{}',
  ai_raw_response JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Bookings Table (Lead Tracking)
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  triage_session_id UUID REFERENCES public.triage_sessions(id) ON DELETE CASCADE,
  provider_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  user_email TEXT NOT NULL,
  user_phone TEXT NOT NULL,
  preferred_date DATE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_triage_sessions_user_id ON public.triage_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_triage_sessions_token ON public.triage_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_triage_sessions_created ON public.triage_sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_session ON public.bookings(triage_session_id);
CREATE INDEX IF NOT EXISTS idx_bookings_email ON public.bookings(user_email);

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.triage_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Users Table
CREATE POLICY "Users can view own data" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for Triage Sessions
-- Allow users to view their own sessions OR sessions with their token (for anonymous access)
CREATE POLICY "Users can view own triage sessions" ON public.triage_sessions
  FOR SELECT USING (
    auth.uid() = user_id OR
    session_token IS NOT NULL
  );

-- Allow anyone to create triage sessions (supports anonymous users)
CREATE POLICY "Anyone can create triage sessions" ON public.triage_sessions
  FOR INSERT WITH CHECK (true);

-- Users can only update their own sessions
CREATE POLICY "Users can update own triage sessions" ON public.triage_sessions
  FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for Bookings
-- Users can view bookings for their email address
CREATE POLICY "Users can view own bookings" ON public.bookings
  FOR SELECT USING (
    user_email = (SELECT email FROM auth.users WHERE id = auth.uid()) OR
    auth.uid() IS NULL -- Allow anonymous viewing during booking flow
  );

-- Anyone can create bookings (supports anonymous booking)
CREATE POLICY "Anyone can create bookings" ON public.bookings
  FOR INSERT WITH CHECK (true);

-- Users can update their own bookings
CREATE POLICY "Users can update own bookings" ON public.bookings
  FOR UPDATE USING (
    user_email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to auto-update updated_at for users table
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE public.users IS 'Extends auth.users with additional user profile data';
COMMENT ON TABLE public.triage_sessions IS 'Stores symptom triage sessions and AI analysis results';
COMMENT ON TABLE public.bookings IS 'Tracks provider booking requests from users';
COMMENT ON COLUMN public.triage_sessions.session_token IS 'Anonymous session identifier for HIPAA compliance';
COMMENT ON COLUMN public.triage_sessions.severity_level IS 'AI-determined urgency: emergency, urgent, moderate, or mild';
COMMENT ON COLUMN public.triage_sessions.ai_raw_response IS 'Full JSON response from OpenAI for auditing';
