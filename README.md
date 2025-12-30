# HealthNav MVP

AI-powered healthcare navigation with symptom triage and provider matching. Built with Next.js 14, OpenAI GPT-4o, and Supabase.

## Features

- **AI-Powered Symptom Triage**: Analyzes symptoms using OpenAI GPT-4o with structured output
- **Emergency Detection**: Pre-screens for life-threatening symptoms before API call
- **Specialist Matching**: Recommends appropriate medical specialists based on symptoms
- **Provider Search**: Find and filter healthcare providers by specialty
- **Appointment Booking**: Submit booking requests with form validation
- **Doctor Pass**: Downloadable/printable care summary for provider visits
- **HIPAA Compliance**: Anonymous sessions, Row Level Security, no PII storage

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **UI Components**: Shadcn/UI (Radix UI primitives)
- **AI**: OpenAI GPT-4o via Vercel AI SDK
- **Database**: Supabase (PostgreSQL + Auth)
- **Validation**: Zod schemas
- **Icons**: Lucide React

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.17 or later
- **npm** or **yarn**
- **OpenAI API Key** (from [platform.openai.com](https://platform.openai.com))
- **Supabase Project** (from [supabase.com](https://supabase.com))

## Setup Instructions

### 1. Install Node.js

If you don't have Node.js installed:

**macOS (using Homebrew)**:
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
brew install node
```

**Or download directly**: Visit [nodejs.org](https://nodejs.org/) and download the LTS version.

Verify installation:
```bash
node --version  # Should show v18.17.0 or higher
npm --version   # Should show npm version
```

### 2. Clone & Install Dependencies

```bash
cd ~/Documents/healthnav
npm install
```

This will install all dependencies listed in [package.json](package.json):
- Next.js 14.2.18
- React 18.3
- OpenAI SDK (via Vercel AI SDK)
- Supabase client libraries
- Tailwind CSS + Shadcn/UI components
- Zod for validation

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your credentials:

```env
# OpenAI API Configuration
OPENAI_API_KEY=sk-your-openai-api-key-here

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

**Getting Supabase Credentials**:
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Navigate to Project Settings → API
3. Copy the Project URL and anon/public key
4. Copy the service_role key (keep this secret!)

### 4. Setup Supabase Database

Run the migration SQL script in your Supabase SQL Editor:

1. Go to your Supabase project dashboard
2. Click "SQL Editor" in the left sidebar
3. Click "New query"
4. Copy the contents of [supabase/migrations/001_initial_schema.sql](supabase/migrations/001_initial_schema.sql)
5. Paste and click "Run"

This will create:
- `users` table (extends Supabase auth.users)
- `triage_sessions` table (stores symptom analysis results)
- `bookings` table (tracks appointment requests)
- Row Level Security (RLS) policies
- Indexes for performance

Verify tables were created:
- Go to "Table Editor" in Supabase dashboard
- You should see `users`, `triage_sessions`, and `bookings` tables

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
healthnav/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── triage/route.ts      # Main triage endpoint (POST/GET)
│   │   └── providers/route.ts   # Provider search endpoint
│   ├── results/page.tsx         # Triage results display
│   ├── providers/page.tsx       # Provider listings
│   ├── book/page.tsx            # Booking form
│   ├── doctor-pass/page.tsx     # Care summary (printable)
│   ├── layout.tsx               # Root layout with Footer
│   ├── page.tsx                 # Home - symptom input
│   ├── error.tsx                # Error boundary
│   ├── loading.tsx              # Loading skeleton
│   └── globals.css              # Tailwind + CSS variables
├── components/
│   ├── ui/                      # Shadcn/UI components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── textarea.tsx
│   │   ├── badge.tsx
│   │   ├── alert.tsx
│   │   └── skeleton.tsx
│   └── Footer.tsx               # Medical disclaimer footer
├── lib/
│   ├── ai/
│   │   └── triage-service.ts    # Core AI triage logic
│   ├── supabase/
│   │   ├── client.ts            # Browser Supabase client
│   │   └── server.ts            # Server Supabase client
│   ├── data/
│   │   └── mock-providers.ts    # Provider database + search
│   ├── schemas.ts               # Zod validation schemas
│   └── utils.ts                 # Utility functions (cn)
├── types/
│   └── index.ts                 # TypeScript interfaces
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql  # Database schema
├── scripts/
│   └── test-ai.ts               # AI engine testing script
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── components.json              # Shadcn config
└── .env.local.example
```

## Testing

### Test AI Triage Engine

Run the AI testing script to validate all severity levels:

```bash
npm run test:ai
```

This tests:
- ✅ Emergency detection ("chest pain" → emergency)
- ✅ Urgent symptoms ("high fever" → urgent)
- ✅ Moderate issues ("sprained ankle" → moderate)
- ✅ Mild conditions ("cold symptoms" → mild)

### Test API Endpoints

**Test Triage API**:
```bash
curl -X POST http://localhost:3000/api/triage \
  -H "Content-Type: application/json" \
  -d '{"symptoms":"I have a headache and feel dizzy"}'
```

**Test Provider Search**:
```bash
curl http://localhost:3000/api/providers?specialty=Cardiology
```

### Manual Testing Checklist

1. **Home Page**
   - [ ] Enter symptoms (min 10 characters)
   - [ ] Submit form
   - [ ] See loading state

2. **Emergency Detection**
   - [ ] Enter "chest pain radiating to left arm"
   - [ ] Should show RED ALERT on results page
   - [ ] Specialty should be "Emergency Medicine"

3. **Normal Flow**
   - [ ] Enter "sprained ankle playing basketball"
   - [ ] Should show "Moderate" or "Mild" severity
   - [ ] Specialty should be "Orthopedics"
   - [ ] Click "Find Providers"

4. **Provider Search**
   - [ ] See list of providers for recommended specialty
   - [ ] Providers sorted by rating
   - [ ] Click "Book Appointment"

5. **Booking Form**
   - [ ] Fill all fields
   - [ ] Submit with invalid phone (should show error)
   - [ ] Submit with valid data
   - [ ] See success message

6. **Doctor Pass**
   - [ ] Go back to results
   - [ ] Click "Download Doctor Pass"
   - [ ] Click "Download PDF"
   - [ ] Print preview should look clean

7. **Database Verification**
   - [ ] Go to Supabase Table Editor
   - [ ] Check `triage_sessions` for new entry
   - [ ] Check `bookings` for new entry

## Key Features Explained

### 1. Emergency Pre-screening

Before calling the OpenAI API, the system checks for emergency keywords:

```typescript
const EMERGENCY_KEYWORDS = [
  'chest pain',
  'difficulty breathing',
  'stroke',
  'severe bleeding',
  // ... more keywords
];
```

If detected, it immediately returns an emergency response (saves API cost + faster response).

### 2. Structured AI Output

Uses Vercel AI SDK's `generateObject()` with Zod schema to guarantee valid JSON:

```typescript
const result = await generateObject({
  model: openai('gpt-4o'),
  schema: triageResultSchema,  // Zod schema
  system: SYSTEM_PROMPT,
  prompt: `Patient symptoms: ${symptoms}`,
  temperature: 0.3,  // Low temp for consistent medical analysis
});
```

### 3. Anonymous Sessions (HIPAA Compliance)

- Uses `nanoid()` to generate session tokens
- Stores only session token in `sessionStorage` (not `localStorage`)
- No PII captured until user books appointment

### 4. Row Level Security (RLS)

Supabase policies ensure:
- Users can only view their own data
- Anonymous triage sessions are accessible via token
- Service role key required for admin operations

### 5. Fuzzy Specialty Matching

Handles variations in specialty names:

```typescript
const SPECIALTY_ALIASES = {
  'heart doctor': 'Cardiology',
  'bone doctor': 'Orthopedics',
  'skin doctor': 'Dermatology',
  // ... more aliases
};
```

Fallback to "General Practitioner" if no match found.

## Deployment (Vercel)

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: HealthNav MVP"
git branch -M main
git remote add origin https://github.com/yourusername/healthnav.git
git push -u origin main
```

### 2. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure:
   - Framework Preset: Next.js
   - Build Command: `next build`
   - Output Directory: `.next`

### 3. Add Environment Variables

In Vercel dashboard → Settings → Environment Variables, add:

- `OPENAI_API_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

### 4. Deploy

Click "Deploy" and wait for build to complete. Your app will be live at `https://healthnav.vercel.app`

## HIPAA Compliance Notes

This MVP implements several HIPAA-friendly practices:

✅ **No PII in Client Storage**: Only anonymous session tokens in sessionStorage
✅ **Row Level Security**: Database-level access control
✅ **SSL/TLS**: Enforced by Vercel and Supabase
✅ **Audit Logging**: All triage sessions stored with timestamps
✅ **Medical Disclaimer**: On every page footer

**For Production HIPAA Compliance**, you'll also need:
- Business Associate Agreement (BAA) with Supabase
- BAA with OpenAI (enterprise plan)
- Encryption at rest (Supabase default)
- Access logs and monitoring
- Data retention policies
- User consent forms

## Troubleshooting

### "Command not found: npm"

Node.js is not installed. See [Prerequisites](#prerequisites).

### "Failed to fetch" on symptom submit

Check:
1. Is `npm run dev` running?
2. Is `.env.local` configured with valid API keys?
3. Check browser console for errors

### "Failed to save triage session"

Check Supabase:
1. Did you run the migration SQL?
2. Are RLS policies enabled?
3. Check Supabase logs in dashboard

### AI returns "Unable to complete analysis"

Check:
1. Is your OpenAI API key valid?
2. Do you have credits in your OpenAI account?
3. Check server console for error details

### Build errors about missing modules

Run:
```bash
rm -rf node_modules package-lock.json
npm install
```

## Contributing

This is an MVP for demonstration purposes. For production use, consider:

- Real provider API integration (Zocdoc, Healthgrades)
- User authentication (Supabase Auth)
- Email notifications (Resend, SendGrid)
- Telemedicine integration
- Mobile app (React Native)
- Analytics and monitoring
- Rate limiting and DDoS protection

## License

MIT License - See LICENSE file for details

## Support

For issues or questions:
- Check the troubleshooting section above
- Review the code comments in critical files
- Check Supabase and OpenAI documentation

---

**Disclaimer**: HealthNav is for informational purposes only and does not provide medical advice, diagnosis, or treatment. Always consult a qualified healthcare professional. In case of emergency, call 911.
