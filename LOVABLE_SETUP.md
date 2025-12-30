# HealthNav + Lovable.dev Setup Guide

## Quick Start

### Step 1: Prepare Your Backend (Next.js API)

Your Next.js backend is already configured! It includes:
- ✅ API routes for triage and providers
- ✅ CORS middleware for Lovable frontend
- ✅ Supabase database integration

**Start your backend:**
```bash
cd ~/Documents/healthnav
npm run dev
```

Your API will run at `http://localhost:3000`

---

### Step 2: Create Lovable Project

1. Go to [Lovable.dev](https://lovable.dev)
2. Create a new project
3. Name it "HealthNav Frontend" or similar

---

### Step 3: Configure Environment Variables in Lovable

In your Lovable project settings, add these environment variables:

```env
VITE_API_URL=http://localhost:3000
VITE_SUPABASE_URL=https://glmgoytbhftnbdxhlxik.supabase.co
VITE_SUPABASE_ANON_KEY=[Add your Supabase anon key here]
```

**To get your Supabase keys:**
1. Go to [Supabase Dashboard](https://supabase.com/dashboard/project/glmgoytbhftnbdxhlxik/settings/api)
2. Copy the **anon/public** key
3. Paste it in Lovable environment variables

---

### Step 4: Build Pages in Lovable

Use the prompts from [LOVABLE_SPEC.md](./LOVABLE_SPEC.md) to build each page.

**Recommended Order:**

#### 1. Homepage (Symptom Input)
**Prompt for Lovable:**
```
Create a healthcare symptom input page called "HealthNav" with:
- A hero section with title "HealthNav - AI-Powered Healthcare Navigation"
- Subtitle: "Describe your symptoms and get matched with the right specialist"
- A large textarea for symptoms (placeholder: "Example: I've had a persistent headache for 3 days...")
- Min 10 characters validation
- A primary button "Get Recommendations" with loading state
- An info section explaining how it works in 4 numbered steps
- Use Inter font, blue color (#3B82F6), modern design
- On submit: POST to {API_URL}/api/triage with {symptoms}, save sessionToken to sessionStorage, navigate to /results?session={token}
```

#### 2. Results Page
**Prompt for Lovable:**
```
Create a triage results page that:
- Gets session token from URL params (?session=xxx)
- Fetches from GET {API_URL}/api/triage?token={session}
- Shows emergency red alert banner if severity is "emergency" with "CALL 911 IMMEDIATELY"
- Displays severity badge (red/orange/yellow/green based on level)
- Shows recommended specialty prominently
- Lists key findings as bullets
- Shows red flags in red background section if any exist
- Has two buttons: "Find Providers" and "Download Doctor Pass"
- Modern card design with proper spacing
```

#### 3. Providers Page
**Prompt for Lovable:**
```
Create a providers listing page that:
- Gets specialty from URL params (?specialty=xxx&session=xxx)
- Fetches from GET {API_URL}/api/providers?specialty={specialty}
- Shows header with "{specialty} Providers Near You" and count
- Displays provider cards with: name, star rating, years experience, distance, specialty badge, "Accepting New Patients" badge, next available date
- Each card has "Book Appointment" button (disabled if not accepting patients)
- Button navigates to /book?provider={id}&session={token}
- Empty state with "Start New Search" button if no providers
```

#### 4. Booking Page
**Prompt for Lovable:**
```
Create an appointment booking page with:
- Provider summary card at top (fetch from GET {API_URL}/api/providers?id={providerId})
- Booking form with fields: Full Name (min 2 chars), Email (valid email), Phone (10 digits), Preferred Date (date picker, today or future)
- Form validation with error messages
- "Request Appointment" submit button
- On submit: Insert into Supabase bookings table with triage_session_id, provider_id, user details
- Show success message and confirmation
```

#### 5. Doctor Pass Page
**Prompt for Lovable:**
```
Create a printable doctor pass page that:
- Gets session from URL params
- Fetches from GET {API_URL}/api/triage?token={session}
- Displays clean, printable layout with: HealthNav header, date, severity badge, symptoms, key findings, red flags, recommended specialty
- Has "Print" button
- Print-optimized CSS (hide nav, optimize for paper)
- Black and white friendly
```

---

### Step 5: Test Integration

1. **Start both servers:**
   - Next.js backend: `npm run dev` (port 3000)
   - Lovable frontend: Will run on port 5173 or similar

2. **Test the flow:**
   - Enter symptoms on homepage
   - Verify results page displays correctly
   - Check providers list loads
   - Test booking form
   - Try printing doctor pass

3. **Check browser console for errors**
   - If CORS errors appear, add your Lovable URL to `middleware.ts` allowedOrigins

---

### Step 6: Update CORS for Lovable URL

When you get your Lovable preview URL, add it to the backend:

**Edit `middleware.ts`:**
```typescript
const allowedOrigins = [
  'http://localhost:5173',
  'https://your-project.lovableproject.com', // Add your Lovable URL here
];
```

Restart your Next.js backend after adding.

---

## API Endpoints Reference

All endpoints are documented in [LOVABLE_SPEC.md](./LOVABLE_SPEC.md)

**Quick Reference:**
- `POST /api/triage` - Analyze symptoms
- `GET /api/triage?token={token}` - Get triage session
- `GET /api/providers?specialty={specialty}` - List providers
- `GET /api/providers?id={id}` - Get single provider

---

## Troubleshooting

### CORS Errors
**Problem:** "Access to fetch at 'http://localhost:3000/api/triage' from origin 'http://localhost:5173' has been blocked by CORS policy"

**Solution:**
1. Check that `middleware.ts` exists in your healthnav folder
2. Verify your Lovable dev URL is in `allowedOrigins` array
3. Restart Next.js backend: `npm run dev`

### API Not Responding
**Problem:** Requests timing out or 404 errors

**Solution:**
1. Verify backend is running: `http://localhost:3000`
2. Check `VITE_API_URL` environment variable in Lovable
3. Test API directly in browser: `http://localhost:3000/api/providers?specialty=Cardiology`

### Session Not Found
**Problem:** Results page shows "Session not found" error

**Solution:**
1. Verify sessionStorage is saving the token
2. Check URL params are being passed correctly
3. Ensure Supabase keys are configured (see .env.local)

### Booking Not Saving
**Problem:** Bookings not appearing in Supabase

**Solution:**
1. Add Supabase credentials to Lovable env variables
2. Check Supabase RLS policies allow inserts
3. Verify `VITE_SUPABASE_ANON_KEY` is correct

---

## Production Deployment

### Backend (Next.js API)
Deploy to Vercel, Railway, or similar:
1. Push code to GitHub
2. Connect to Vercel
3. Add environment variables:
   - `OPENAI_API_KEY`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Deploy
5. Get production URL (e.g., `https://healthnav-api.vercel.app`)

### Frontend (Lovable)
Lovable handles deployment automatically:
1. Update `VITE_API_URL` to your production backend URL
2. Update `middleware.ts` to include Lovable production URL
3. Deploy in Lovable
4. Optional: Add custom domain

---

## Need Help?

- **Lovable Docs:** [https://docs.lovable.dev](https://docs.lovable.dev)
- **Full API Spec:** See [LOVABLE_SPEC.md](./LOVABLE_SPEC.md)
- **Supabase Dashboard:** [https://supabase.com/dashboard/project/glmgoytbhftnbdxhlxik](https://supabase.com/dashboard/project/glmgoytbhftnbdxhlxik)

---

## Summary

✅ **What You Have:**
- Next.js backend with AI triage API
- Supabase database schema
- CORS configured for Lovable
- Complete API documentation

📋 **What You'll Build in Lovable:**
- Modern, beautiful UI for all 5 pages
- Seamless integration with your backend
- Responsive, mobile-friendly design

🚀 **Get Started:**
1. Start backend: `npm run dev`
2. Go to Lovable.dev
3. Use the prompts above to build each page
4. Test and deploy!

Good luck! 🎉
