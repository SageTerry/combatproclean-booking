================================================================================
  COMBAT PRO CLEAN — BOOKING SYSTEM
  Built by Zimatik Digital Systems | https://zimatik.com
================================================================================

OVERVIEW
--------
A standalone online booking system for Combat Pro Clean. Customers book a
service online and receive automatic email + WhatsApp confirmations. The
business owner has a secure admin dashboard with a calendar view to manage,
confirm, and track all bookings.

Running cost: $0/month (all services on free tiers)

Tech stack:
  Frontend  — Vite + React + Tailwind CSS v3  (hosted on Vercel, free)
  Database  — Supabase PostgreSQL              (free tier, 500MB)
  Auth      — Supabase Auth (email/password)   (free tier)
  Functions — Supabase Edge Functions (Deno)   (free tier)
  Email     — Resend                           (3,000 emails/month free)
  WhatsApp  — Meta WhatsApp Cloud API          (1,000 conversations/month free)


================================================================================
SECTION 1: PROJECT STRUCTURE
================================================================================

  combatproclean-booking/
  ├── client/                      ← Vite + React frontend
  │   ├── public/
  │   │   └── logo.png             ← Copy logo here before deploying
  │   ├── src/
  │   │   ├── lib/
  │   │   │   └── supabase.js      ← Supabase client (reads from .env.local)
  │   │   ├── components/
  │   │   │   ├── Navbar.jsx       ← Admin navigation bar
  │   │   │   └── ProtectedRoute.jsx ← Auth guard for admin pages
  │   │   ├── pages/
  │   │   │   ├── BookingForm.jsx  ← Public booking form (/)
  │   │   │   ├── Confirmation.jsx ← Success page (/confirmation/:id)
  │   │   │   ├── AdminLogin.jsx   ← Admin login (/admin/login)
  │   │   │   ├── Dashboard.jsx    ← Stats overview (/admin/dashboard)
  │   │   │   ├── Bookings.jsx     ← Booking list + actions (/admin/bookings)
  │   │   │   └── Calendar.jsx     ← FullCalendar view (/admin/calendar)
  │   │   ├── App.jsx              ← Routing (public + protected)
  │   │   ├── main.jsx             ← React entry point
  │   │   └── index.css            ← Tailwind + global styles
  │   ├── .env.local               ← Supabase keys (NEVER commit this file)
  │   ├── tailwind.config.js
  │   └── package.json
  └── supabase/
      ├── schema.sql               ← Run this once in Supabase SQL Editor
      └── functions/
          └── notify/
              └── index.ts         ← Edge Function: email + WhatsApp


================================================================================
SECTION 2: PREREQUISITES
================================================================================

  1. Node.js v18+         https://nodejs.org
  2. Supabase CLI         npm install -g supabase
  3. A Supabase account   https://supabase.com  (free)
  4. A Resend account     https://resend.com    (free)
  5. A Meta Business account (for WhatsApp — optional, email works without it)


================================================================================
SECTION 3: SUPABASE SETUP (REQUIRED)
================================================================================

Step 1 — Create a new Supabase project:
  - Go to https://supabase.com → New Project
  - Note your Project URL and anon key (Settings → API)

Step 2 — Run the database schema:
  - Dashboard → SQL Editor → paste contents of supabase/schema.sql → Run

Step 3 — Create the admin user:
  - Dashboard → Authentication → Users → Add User
  - Enter the admin email and a strong password
  - That user can now sign in at /admin/login

Step 4 — Copy your credentials into client/.env.local:
  VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
  VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY


================================================================================
SECTION 4: RESEND SETUP (EMAIL — REQUIRED)
================================================================================

Step 1 — Sign up at https://resend.com (free — 3,000 emails/month)

Step 2 — Verify your sending domain:
  - Dashboard → Domains → Add Domain → follow the DNS record instructions
  - Use the business domain: combatproclean.co.za

Step 3 — Get your API key:
  - Dashboard → API Keys → Create API Key
  - Copy the key (shown once)

Step 4 — Set it as an Edge Function secret (see Section 6)


================================================================================
SECTION 5: WHATSAPP SETUP (META CLOUD API — OPTIONAL)
================================================================================

WhatsApp notifications are optional. Email works without completing this step.
If WHATSAPP_TOKEN is not set, the Edge Function skips WhatsApp silently.

Step 1 — Create a Meta Business account:
  https://business.facebook.com (free)

Step 2 — Create a WhatsApp Business app:
  - Meta Developer Console → My Apps → Create App → Business
  - Add WhatsApp product to the app

Step 3 — Register your phone number:
  - WhatsApp → Getting Started → add the business phone number

Step 4 — Create a message template (for outbound messages to customers):
  - WhatsApp → Message Templates → Create Template
  - Category: UTILITY
  - Template name: booking_confirmation
  - Submit for Meta approval (usually 24–48 hours)

Step 5 — Get your credentials:
  - Phone Number ID (shown in WhatsApp → Getting Started)
  - Access Token (generate a permanent token in System Users)

Step 6 — Set as Edge Function secrets (see Section 6)

NOTE: Until template approval, the Edge Function sends plain text messages.
These work within 24h of the customer having messaged the business first.
For fully automated outbound messages, the approved template is required.


================================================================================
SECTION 6: EDGE FUNCTION SETUP (REQUIRED FOR EMAIL + WHATSAPP)
================================================================================

The Edge Function runs server-side — API keys are never exposed to the browser.

Step 1 — Install Supabase CLI and log in:
  npm install -g supabase
  supabase login

Step 2 — Link to your Supabase project:
  supabase link --project-ref YOUR_PROJECT_REF

Step 3 — Set secrets (replace placeholder values):
  supabase secrets set RESEND_API_KEY=re_your_key_here
  supabase secrets set ADMIN_EMAIL=info@combatproclean.co.za
  supabase secrets set WHATSAPP_TOKEN=EAAxx_your_token
  supabase secrets set WHATSAPP_PHONE_ID=1234567890
  supabase secrets set ADMIN_WHATSAPP=27610244139

  (Skip WHATSAPP_TOKEN and WHATSAPP_PHONE_ID if not using WhatsApp yet)

Step 4 — Deploy the function:
  supabase functions deploy notify --project-ref YOUR_PROJECT_REF

Verify deployment in: Supabase Dashboard → Edge Functions → notify


================================================================================
SECTION 7: RUNNING LOCALLY (DEVELOPMENT)
================================================================================

Step 1 — Install dependencies:
  cd client
  npm install

Step 2 — Ensure .env.local has your Supabase credentials (see Section 3)

Step 3 — Start the dev server:
  npm run dev
  # Available at: http://localhost:5173

  Public booking form : http://localhost:5173/
  Admin login         : http://localhost:5173/admin/login
  Admin dashboard     : http://localhost:5173/admin/dashboard  (requires login)
  Admin bookings      : http://localhost:5173/admin/bookings
  Admin calendar      : http://localhost:5173/admin/calendar


================================================================================
SECTION 8: BUILDING FOR PRODUCTION
================================================================================

  cd client
  npm run build
  # Output: client/dist/


================================================================================
SECTION 9: DEPLOYMENT (VERCEL — RECOMMENDED)
================================================================================

Option A — Via Vercel dashboard (easiest):
  1. Push the project to GitHub
  2. Go to https://vercel.com → New Project → Import repository
  3. Set Root Directory to: client
  4. Add environment variables:
       VITE_SUPABASE_URL      = https://YOUR_PROJECT_REF.supabase.co
       VITE_SUPABASE_ANON_KEY = YOUR_ANON_KEY
  5. Deploy — Vercel auto-detects Vite

Option B — Via CLI:
  npm install -g vercel
  cd client
  vercel
  # Follow prompts, set env vars when asked

SPA routing: Vercel handles this automatically for Vite projects.
No .htaccess needed.


================================================================================
SECTION 10: ADMIN USAGE GUIDE
================================================================================

LOGGING IN
  Navigate to: https://your-domain.com/admin/login
  Use the email + password created in Supabase Authentication.

DASHBOARD (/admin/dashboard)
  - Shows total bookings, pending count, confirmed count, completed count
  - Lists the 8 most recent bookings
  - Quick links to Bookings list and Calendar

BOOKINGS (/admin/bookings)
  - Filter by status: All / Pending / Confirmed / Completed / Cancelled
  - Click any booking row to expand full details
  - Available actions depend on current status:
      Pending   → Confirm or Cancel
      Confirmed → Complete or Cancel
      Completed → No further actions
      Cancelled → No further actions
  - "WhatsApp Customer" button opens a WhatsApp chat to the customer's number

CALENDAR (/admin/calendar)
  - Month and week views showing all bookings colour-coded by status:
      Amber  = Pending
      Blue   = Confirmed
      Green  = Completed
      Grey   = Blocked date
  - Click any booking event → opens detail modal with same actions as Bookings page
  - Click any empty date → opens "Block Date" modal
      Choose to block for all cities or a specific city
      Add an optional reason (e.g. "Public holiday")
      Blocked dates are immediately disabled on the public booking form
      Remove a block by clicking "Remove" in the modal

SIGNING OUT
  Click "Sign Out" in the top navigation bar.


================================================================================
SECTION 11: BOOKING FORM — CUSTOMER FLOW
================================================================================

  1. Customer visits the booking URL
  2. Fills in: Name, Email, Phone, Service, Vehicle Type, Preferred Date,
     City (Cape Town or Johannesburg), Physical Address, Notes (optional)
  3. Blocked dates show a warning and cannot be submitted
  4. On submit:
     - Booking saved to Supabase
     - Edge Function fires:
         → Customer receives confirmation email
         → Customer receives WhatsApp message
         → Admin receives notification email
         → Admin receives WhatsApp alert
  5. Customer redirected to /confirmation/:id with a reference number


================================================================================
SECTION 12: UPDATING BUSINESS INFORMATION
================================================================================

If any business details change, update these files:

  Contact info / WhatsApp number:
    client/src/pages/BookingForm.jsx   (lines with phone/email/address/wa.me)
    client/src/pages/Confirmation.jsx  (wa.me and tel links)
    supabase/functions/notify/index.ts (ADMIN_WHATSAPP secret + email template content)

  Service list (booking form dropdown):
    client/src/pages/BookingForm.jsx   → SERVICES array at top of file

  Vehicle types:
    client/src/pages/BookingForm.jsx   → VEHICLES array at top of file

  Service cities:
    client/src/pages/BookingForm.jsx   → CITIES array at top of file
    client/src/pages/Calendar.jsx      → city dropdown in Block Date modal

  Admin email:
    supabase secrets set ADMIN_EMAIL=new@email.com
    supabase functions deploy notify --project-ref YOUR_PROJECT_REF

After any source file changes, rebuild and redeploy:
  cd client && npm run build
  # Then push to GitHub — Vercel auto-redeploys on push


================================================================================
SECTION 13: FREE TIER LIMITS
================================================================================

  Supabase    : 500MB database, 2GB storage, 50,000 MAU   — ample for this use
  Vercel      : 100GB bandwidth/month                      — ample for this use
  Resend      : 3,000 emails/month, 100/day                — ~100 bookings/day
  WhatsApp    : 1,000 free conversations/month             — ~33 bookings/day
  Edge Funcs  : 500,000 invocations/month on free tier     — ample for this use

For higher volume, Resend paid plans start at $20/month.


================================================================================
  Built by Zimatik Digital Systems | https://zimatik.com
================================================================================
