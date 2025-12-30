# Deploy HealthNav Backend to Vercel

## Prerequisites
- GitHub account
- Vercel account (sign up at [vercel.com](https://vercel.com))
- Your HealthNav backend code ready to deploy

---

## Step 1: Initialize Git Repository

Since this isn't a git repo yet, let's initialize it:

```bash
cd ~/Documents/healthnav
git init
git add .
git commit -m "Initial commit - HealthNav backend"
```

---

## Step 2: Push to GitHub

### Option A: Using GitHub CLI (gh)
```bash
# Install GitHub CLI if you don't have it
brew install gh

# Authenticate
gh auth login

# Create repo and push
gh repo create healthnav-backend --public --source=. --remote=origin --push
```

### Option B: Manual GitHub Setup
1. Go to [github.com/new](https://github.com/new)
2. Create new repository named `healthnav-backend`
3. **Don't** initialize with README (you already have code)
4. Copy the commands shown and run them:

```bash
git remote add origin https://github.com/YOUR_USERNAME/healthnav-backend.git
git branch -M main
git push -u origin main
```

---

## Step 3: Deploy to Vercel

### Method 1: Vercel CLI (Recommended)

1. **Install Vercel CLI:**
```bash
npm install -g vercel
```

2. **Login to Vercel:**
```bash
vercel login
```

3. **Deploy:**
```bash
vercel
```

Follow the prompts:
- Set up and deploy? **Y**
- Which scope? Select your account
- Link to existing project? **N**
- What's your project's name? `healthnav-backend`
- In which directory is your code? `./`
- Want to override settings? **N**

4. **Deploy to Production:**
```bash
vercel --prod
```

### Method 2: Vercel Dashboard

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click "Import Git Repository"
3. Select your `healthnav-backend` repo from GitHub
4. Configure project:
   - **Framework Preset:** Next.js
   - **Root Directory:** ./
   - **Build Command:** `npm run build` (auto-detected)
   - **Output Directory:** .next (auto-detected)
5. Click "Deploy"

---

## Step 4: Configure Environment Variables

After deployment, you need to add your environment variables:

### Via Vercel Dashboard:
1. Go to your project on Vercel
2. Click **Settings** → **Environment Variables**
3. Add the following variables:

| Variable Name | Value | Environment |
|--------------|-------|-------------|
| `OPENAI_API_KEY` | `sk-proj-jnfwByu8...` (your key) | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://glmgoytbhftnbdxhlxik.supabase.co` | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `[your-anon-key]` | Production, Preview, Development |
| `SUPABASE_SERVICE_ROLE_KEY` | `[your-service-role-key]` | Production, Preview, Development |

**IMPORTANT:** Make sure to check all three environments (Production, Preview, Development) for each variable.

### Via Vercel CLI:
```bash
vercel env add OPENAI_API_KEY
# Paste your key when prompted
# Select: Production, Preview, Development

vercel env add NEXT_PUBLIC_SUPABASE_URL
# Paste: https://glmgoytbhftnbdxhlxik.supabase.co

vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
# Paste your anon key

vercel env add SUPABASE_SERVICE_ROLE_KEY
# Paste your service role key
```

---

## Step 5: Redeploy with Environment Variables

After adding environment variables, trigger a new deployment:

```bash
vercel --prod
```

Or via dashboard: **Deployments** → **Redeploy**

---

## Step 6: Get Your Production URL

After successful deployment, you'll get a URL like:
```
https://healthnav-backend.vercel.app
```

Or with your custom domain:
```
https://api.healthnav.com
```

---

## Step 7: Update CORS for Production

Now that you have a production URL, update your middleware to allow requests from your Lovable frontend.

**Edit `middleware.ts`:**

```typescript
const allowedOrigins = [
  'http://localhost:5173', // Lovable local dev
  'http://localhost:3001',
  'http://localhost:4173',
  'https://your-project.lovableproject.com', // Add your Lovable URL
  'https://healthnav.lovableproject.com', // Example
];
```

After updating, commit and push:
```bash
git add middleware.ts
git commit -m "Update CORS for production"
git push
```

Vercel will auto-deploy the changes.

---

## Step 8: Test Your Production API

Test your endpoints:

```bash
# Test triage endpoint
curl -X POST https://healthnav-backend.vercel.app/api/triage \
  -H "Content-Type: application/json" \
  -d '{"symptoms": "I have a headache for 3 days"}'

# Test providers endpoint
curl https://healthnav-backend.vercel.app/api/providers?specialty=Cardiology
```

---

## Step 9: Update Lovable Environment Variables

In your Lovable project, update the API URL:

```env
VITE_API_URL=https://healthnav-backend.vercel.app
```

Now your Lovable frontend will use the production backend!

---

## Automatic Deployments

Vercel automatically deploys when you push to GitHub:
- **Push to `main`** → Production deployment
- **Push to other branches** → Preview deployment

---

## Custom Domain (Optional)

### Add Custom Domain in Vercel:

1. Go to **Settings** → **Domains**
2. Add your domain: `api.healthnav.com`
3. Configure DNS with your domain provider:
   - Add CNAME record pointing to `cname.vercel-dns.com`
4. Wait for DNS propagation (can take up to 48 hours)

---

## Monitoring & Logs

### View Logs:
- **Dashboard:** Deployments → Click deployment → Function Logs
- **CLI:** `vercel logs [deployment-url]`

### Performance Monitoring:
- Vercel provides analytics in the dashboard
- View API response times and errors

---

## Troubleshooting

### Deployment Failed
**Check build logs:**
```bash
vercel logs
```

Common issues:
- Missing environment variables
- TypeScript errors
- Build command failed

### API Returns 500 Error
**Check function logs in Vercel dashboard**

Common issues:
- Missing `OPENAI_API_KEY`
- Missing Supabase credentials
- Database connection errors

### CORS Errors in Production
**Update `middleware.ts`:**
- Add your Lovable production URL to `allowedOrigins`
- Commit and push to trigger deployment

### Environment Variables Not Working
- Ensure variables are set for **Production** environment
- Redeploy after adding variables
- Check variable names match exactly (case-sensitive)

---

## Vercel Project Settings Checklist

✅ **General:**
- Framework: Next.js
- Root Directory: ./
- Node.js Version: 18.x or 20.x (latest)

✅ **Build & Development:**
- Build Command: `npm run build`
- Output Directory: `.next`
- Install Command: `npm install`
- Development Command: `npm run dev`

✅ **Environment Variables:**
- [ ] OPENAI_API_KEY
- [ ] NEXT_PUBLIC_SUPABASE_URL
- [ ] NEXT_PUBLIC_SUPABASE_ANON_KEY
- [ ] SUPABASE_SERVICE_ROLE_KEY

✅ **Domains:**
- [ ] Default: `healthnav-backend.vercel.app`
- [ ] Custom (optional): `api.healthnav.com`

---

## Production URL Update Checklist

After deployment, update these locations with your production URL:

- [ ] **Lovable Environment Variables:** `VITE_API_URL`
- [ ] **LOVABLE_SPEC.md:** Update "Backend API" section
- [ ] **LOVABLE_SETUP.md:** Update API URL references
- [ ] **README.md:** Add production URL

---

## Useful Commands

```bash
# Deploy to preview
vercel

# Deploy to production
vercel --prod

# View logs
vercel logs

# List deployments
vercel ls

# View environment variables
vercel env ls

# Remove deployment
vercel remove [deployment-id]

# Link local project to Vercel
vercel link
```

---

## Cost

**Vercel Hobby Plan (Free):**
- Unlimited deployments
- Automatic HTTPS
- 100GB bandwidth/month
- Serverless functions

**When to upgrade:**
- Need more bandwidth (>100GB/month)
- Team collaboration
- Advanced analytics

---

## Next Steps After Deployment

1. ✅ Backend deployed to Vercel
2. ✅ Production URL obtained
3. ⏭️ Update Lovable with production API URL
4. ⏭️ Test full integration (Lovable → Vercel)
5. ⏭️ Deploy Lovable frontend
6. ⏭️ Add custom domains (optional)

---

## Summary

Your HealthNav backend will be:
- 🚀 Automatically deployed on every push
- 🔒 Secured with HTTPS
- ⚡ Fast with edge network
- 📊 Monitored with built-in analytics
- 🌍 Accessible globally at `https://healthnav-backend.vercel.app`

You're all set to deploy! Run `vercel` in your terminal to get started.
