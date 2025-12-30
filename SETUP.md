# Quick Setup Guide

## Before You Start

You need to install **Node.js** first. Without it, you cannot run this project.

### Installing Node.js on macOS

**Option 1: Using Homebrew (Recommended)**
```bash
# Install Homebrew first (if not installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node
```

**Option 2: Direct Download**
1. Visit https://nodejs.org/
2. Download the LTS (Long Term Support) version for macOS
3. Run the installer
4. Follow the installation wizard

**Verify Installation**:
```bash
node --version   # Should show v18.17.0 or higher
npm --version    # Should show npm version
```

---

## Once Node.js is Installed

### Step 1: Install Dependencies
```bash
cd ~/Documents/healthnav
npm install
```

This will take a few minutes to download all packages.

### Step 2: Get Your API Keys

**OpenAI API Key**:
1. Go to https://platform.openai.com/
2. Sign up or log in
3. Navigate to API Keys
4. Create a new secret key
5. Copy it (starts with `sk-`)

**Supabase Credentials**:
1. Go to https://supabase.com
2. Create a new project
3. Go to Project Settings → API
4. Copy:
   - Project URL
   - anon/public key
   - service_role key (keep secret!)

### Step 3: Configure Environment
```bash
# Copy the example file
cp .env.local.example .env.local

# Edit the file with your credentials
# Use any text editor (nano, vim, VS Code, etc.)
nano .env.local
```

Paste your credentials:
```env
OPENAI_API_KEY=sk-your-actual-key-here
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Save and exit (Ctrl+X, then Y, then Enter if using nano).

### Step 4: Setup Database

1. Go to your Supabase project dashboard
2. Click "SQL Editor" in the sidebar
3. Click "New query"
4. Open `supabase/migrations/001_initial_schema.sql` in a text editor
5. Copy all the SQL code
6. Paste into Supabase SQL Editor
7. Click "Run"
8. Verify tables created in "Table Editor"

### Step 5: Run the App

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### Step 6: Test It

1. Enter symptoms like "I have a headache and feel dizzy"
2. Click "Get Recommendations"
3. View the results and triage analysis
4. Click "Find Providers"
5. Book an appointment
6. Download the Doctor Pass

---

## Testing the AI Engine

```bash
npm run test:ai
```

This will run 4 test cases to verify the AI triage logic works correctly.

---

## Common Issues

**"npm: command not found"**
→ Node.js is not installed or not in PATH. Reinstall Node.js.

**"Module not found" errors**
→ Run `npm install` again

**"Failed to fetch" when submitting symptoms**
→ Check that `npm run dev` is running and `.env.local` is configured

**"Database error" messages**
→ Verify you ran the SQL migration in Supabase

---

## Next Steps

Once everything works:

1. Read through [README.md](README.md) for full documentation
2. Explore the code in the `app/` directory
3. Customize provider data in `lib/data/mock-providers.ts`
4. Deploy to Vercel (see README.md deployment section)

---

Need help? Check the troubleshooting section in README.md or review the code comments in critical files.
