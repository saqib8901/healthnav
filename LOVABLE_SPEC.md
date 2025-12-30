# HealthNav Frontend - Lovable.dev Specification

## Project Overview
HealthNav is an AI-powered healthcare navigation platform that helps users describe symptoms and get matched with appropriate medical specialists. This document provides complete specifications for building the frontend in Lovable.dev.

---

## Backend API (Already Built)
Your Next.js backend is running at: `http://localhost:3000` (development)

### API Endpoints

#### 1. POST `/api/triage` - Analyze Symptoms
Analyzes user symptoms using AI and returns triage results.

**Request Body:**
```json
{
  "symptoms": "string (10-2000 characters)",
  "userId": "string (optional, UUID)"
}
```

**Response (200):**
```json
{
  "triageResult": {
    "severityLevel": "emergency" | "urgent" | "moderate" | "mild",
    "recommendedSpecialty": "string",
    "keyFindings": ["string", "string", ...],
    "redFlags": ["string", "string", ...],
    "estimatedWaitTime": "string",
    "explanation": "string"
  },
  "sessionToken": "string (32 chars)",
  "sessionId": "string (UUID)"
}
```

**Error Responses:**
- 400: Invalid input (symptoms too short/long)
- 500: Internal server error

---

#### 2. GET `/api/triage?token={sessionToken}` - Get Triage Session
Retrieves a previously saved triage session.

**Query Parameters:**
- `token`: Session token (required)

**Response (200):**
```json
{
  "session": {
    "id": "string (UUID)",
    "session_token": "string",
    "user_id": "string | null",
    "symptoms": "string",
    "severity_level": "emergency" | "urgent" | "moderate" | "mild",
    "recommended_specialty": "string",
    "key_findings": ["string", ...],
    "red_flags": ["string", ...],
    "ai_raw_response": {},
    "created_at": "string (ISO 8601)"
  }
}
```

**Error Responses:**
- 400: Session token missing
- 404: Session not found

---

#### 3. GET `/api/providers?specialty={specialty}` - Get Providers by Specialty
Returns list of healthcare providers for a given specialty.

**Query Parameters:**
- `specialty`: Medical specialty (required, e.g., "Cardiology", "Dermatology")

**Response (200):**
```json
{
  "providers": [
    {
      "id": "string",
      "name": "string",
      "specialty": "string",
      "rating": number (0-5),
      "yearsExperience": number,
      "nextAvailable": "string (e.g., 'Tomorrow', 'Dec 31')",
      "acceptingNewPatients": boolean,
      "distance": "string (e.g., '2.3 miles')"
    }
  ],
  "count": number,
  "specialty": "string"
}
```

---

#### 4. GET `/api/providers?id={providerId}` - Get Single Provider
Returns details for a specific provider.

**Query Parameters:**
- `id`: Provider ID (required)

**Response (200):**
```json
{
  "provider": {
    "id": "string",
    "name": "string",
    "specialty": "string",
    "rating": number,
    "yearsExperience": number,
    "nextAvailable": "string",
    "acceptingNewPatients": boolean,
    "distance": "string"
  }
}
```

**Error Responses:**
- 400: Provider ID missing
- 404: Provider not found

---

## TypeScript Types

```typescript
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
  session_token: string;
  user_id?: string;
  symptoms: string;
  severity_level: 'emergency' | 'urgent' | 'moderate' | 'mild';
  recommended_specialty: string;
  key_findings: string[];
  red_flags: string[];
  ai_raw_response: any;
  created_at: string;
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
```

---

## Page Flow & User Journey

### 1. **Homepage** (`/`)
**Purpose:** Symptom input form

**UI Components:**
- Hero section with branding: "HealthNav - AI-Powered Healthcare Navigation"
- Large textarea for symptom description
  - Placeholder: "Example: I've had a persistent headache for 3 days, especially on my right side. It gets worse with bright lights and I've felt nauseous..."
  - Min 10 characters, max 2000 characters
  - Show character count
- Primary CTA button: "Get Recommendations"
  - Show loading spinner when analyzing
  - Disabled state during submission
- Info section: "How HealthNav Works" (4 steps)
  1. Describe your symptoms in detail
  2. AI analyzes and determines urgency level
  3. Get matched with appropriate specialists
  4. Book an appointment or download a care summary

**User Actions:**
1. User types symptoms
2. Clicks "Get Recommendations"
3. Frontend calls `POST /api/triage`
4. Save `sessionToken` to sessionStorage
5. Navigate to `/results?session={sessionToken}`

**Validation:**
- Symptoms must be 10-2000 characters
- Show error message if validation fails

---

### 2. **Results Page** (`/results?session={sessionToken}`)
**Purpose:** Display triage analysis results

**On Load:**
1. Get `session` param from URL
2. Call `GET /api/triage?token={session}`
3. Display results

**UI Components:**

**EMERGENCY Alert** (if severity = 'emergency'):
- Red alert banner at top
- "CALL 911 IMMEDIATELY - This appears to be a medical emergency. Do not delay seeking care."

**Severity Badge:**
- Emergency: Red badge, alert triangle icon
- Urgent: Orange badge, alert triangle icon
- Moderate: Yellow badge, clock icon
- Mild: Green badge, file icon

**Results Card:**
- Title: "Triage Results"
- Severity badge
- Recommended Specialty (large, prominent text)
- Key Findings (bulleted list)
- Red Flags section (if any, highlighted in red background)

**Action Buttons:**
- Primary: "Find Providers" → Navigate to `/providers?specialty={specialty}&session={token}`
- Secondary: "Download Doctor Pass" → Navigate to `/doctor-pass?session={token}`

---

### 3. **Providers Page** (`/providers?specialty={specialty}&session={token}`)
**Purpose:** List healthcare providers for recommended specialty

**On Load:**
1. Get `specialty` param from URL
2. Call `GET /api/providers?specialty={specialty}`
3. Display provider cards

**UI Components:**

**Header:**
- Title: "{specialty} Providers Near You"
- Count: "{count} providers found"

**Provider Cards** (for each provider):
- Provider name (large, bold)
- Star rating (visual stars + number)
- Years of experience
- Distance (if available)
- Specialty badge
- "Accepting New Patients" badge (green, if true)
- Next available appointment date
- "Book Appointment" button
  - Disabled if not accepting patients
  - On click: Navigate to `/book?provider={providerId}&session={token}`

**Empty State:**
- If no providers found
- Message: "No providers found for this specialty. Please try again or consult a General Practitioner."
- Button: "Start New Search" → Navigate to `/`

---

### 4. **Booking Page** (`/book?provider={providerId}&session={token}`)
**Purpose:** Appointment booking form

**On Load:**
1. Get `provider` and `session` params
2. Call `GET /api/providers?id={provider}`
3. Call `GET /api/triage?token={session}`
4. Display provider info and booking form

**UI Components:**

**Provider Summary Card:**
- Provider name
- Specialty
- Rating
- Next available

**Booking Form:**
- Full Name (text input, required, min 2 chars)
- Email (email input, required, valid email)
- Phone (tel input, required, 10 digits)
- Preferred Date (date picker, required, must be today or future)
- Submit button: "Request Appointment"

**Validation:**
- Name: min 2 characters
- Email: valid email format
- Phone: exactly 10 digits
- Date: today or future date

**On Submit:**
- In Lovable, you'll need to create Supabase function or connect to backend
- Insert into `bookings` table in Supabase
- Show success message
- Navigate to confirmation page

---

### 5. **Doctor Pass Page** (`/doctor-pass?session={token}`)
**Purpose:** Printable summary for doctor visit

**On Load:**
1. Get `session` param
2. Call `GET /api/triage?token={session}`
3. Display formatted summary

**UI Components:**
- Clean, printable layout
- HealthNav branding header
- Date generated
- Severity level badge
- Symptoms (as provided by user)
- Key findings
- Red flags
- Recommended specialty
- Print button
- Download as PDF button (optional)

**Print Styling:**
- Remove navigation
- Optimize for paper size
- Black & white friendly

---

## Design System

### Colors
```css
Primary Blue: #3B82F6 (rgb(59, 130, 246))
Emergency Red: #EF4444 (rgb(239, 68, 68))
Urgent Orange: #F97316 (rgb(249, 115, 22))
Moderate Yellow: #EAB308 (rgb(234, 179, 8))
Mild Green: #22C55E (rgb(34, 197, 94))
```

### Typography
- Font Family: Inter (from Google Fonts)
- Headings: Bold, large sizes
- Body: Regular weight, readable sizes

### Spacing
- Container max-width: 1200px
- Padding: 16px (mobile), 32px (desktop)
- Card padding: 24px-32px

### Components
Use shadcn/ui or similar component library:
- Button
- Card
- Badge
- Alert
- Input
- Textarea
- Loading Spinner (Loader2 from lucide-react)

---

## State Management

### SessionStorage
Store the triage `sessionToken` in sessionStorage for HIPAA compliance:
```javascript
sessionStorage.setItem('triageSessionToken', token);
const token = sessionStorage.getItem('triageSessionToken');
```

### URL Parameters
Pass session token between pages via URL params to maintain flow.

---

## Error Handling

### API Errors
- Network errors: "Connection failed. Please check your internet."
- 400 errors: Display validation message from API
- 404 errors: "Not found. Redirecting..."
- 500 errors: "Something went wrong. Please try again."

### Loading States
- Show loading spinner during API calls
- Disable buttons during submission
- Skeleton loaders for content (optional)

---

## Environment Variables for Lovable

When building in Lovable, you'll need to configure:

```env
VITE_API_URL=http://localhost:3000
# Or your deployed backend URL in production
```

Use this in your API calls:
```typescript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

fetch(`${API_URL}/api/triage`, { ... })
```

---

## Supabase Direct Access (Optional)

If you want Lovable to access Supabase directly for bookings:

**Supabase Config:**
```typescript
VITE_SUPABASE_URL=https://glmgoytbhftnbdxhlxik.supabase.co
VITE_SUPABASE_ANON_KEY=[your-anon-key]
```

**Tables:**
- `triage_sessions` (read-only via session_token)
- `bookings` (insert booking records)

---

## Lovable Implementation Tips

1. **Start with the Homepage:**
   - Create symptom input form
   - Connect to `/api/triage` endpoint
   - Test with sample symptoms

2. **Build Results Page:**
   - Use URL params to get session token
   - Fetch session data
   - Display results with proper severity styling

3. **Add Providers Listing:**
   - Fetch providers by specialty
   - Create provider cards
   - Add booking navigation

4. **Complete Booking Flow:**
   - Form validation
   - Supabase integration for bookings
   - Success confirmation

5. **Polish with Doctor Pass:**
   - Printable layout
   - PDF generation (optional)

---

## Sample Prompts for Lovable

**Homepage:**
"Create a homepage with a hero section titled 'HealthNav - AI-Powered Healthcare Navigation'. Include a large textarea for symptom input (min 10 chars) with placeholder text, a primary button 'Get Recommendations', and an info section explaining how it works in 4 steps. Use Inter font and blue primary color #3B82F6."

**Results Page:**
"Create a results page that fetches triage session data from GET /api/triage?token={token}. Display severity badge (red for emergency, orange for urgent, yellow for moderate, green for mild), recommended specialty prominently, key findings as bullet points, red flags in red background, and two buttons: 'Find Providers' and 'Download Doctor Pass'."

**Providers Page:**
"Create a providers listing page that fetches from GET /api/providers?specialty={specialty}. Display provider cards with name, rating stars, years of experience, distance, specialty badge, 'Accepting New Patients' badge, next available date, and 'Book Appointment' button. Show count at top."

---

## Testing Checklist

- [ ] Homepage symptom submission works
- [ ] Results page displays all severity levels correctly
- [ ] Emergency alert shows for emergency severity
- [ ] Providers list loads and displays correctly
- [ ] Booking form validates all fields
- [ ] Doctor pass generates and prints correctly
- [ ] Loading states show during API calls
- [ ] Error messages display for failed requests
- [ ] Mobile responsive on all pages
- [ ] Session token persists across page navigation

---

## Next Steps

1. **Set up Lovable project** - Create new project in Lovable.dev
2. **Configure environment** - Add backend API URL
3. **Build pages in order** - Homepage → Results → Providers → Booking → Doctor Pass
4. **Test integration** - Ensure all API calls work with your Next.js backend
5. **Deploy** - Deploy Lovable frontend separately from backend

Your Next.js backend will continue running as the API server. Lovable will build a beautiful, modern frontend that connects to it!
