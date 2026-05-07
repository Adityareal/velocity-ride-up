# VelocityRide UP

**A production-ready, full-stack ride-hailing MVP built exclusively for Uttar Pradesh, India.**

Uber/Ola-level experience scoped to one state — Lucknow, Noida, Kanpur, Varanasi, Agra, Prayagraj & all UP cities.

## Tech Stack

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS v4
- **shadcn/ui** + Radix UI + Lucide icons + Framer Motion
- **Supabase** — Auth, PostgreSQL, Realtime, Storage
- **Mapbox GL JS** — Interactive maps with UP geofence
- **h3-js** — Hexagonal geospatial grid for driver bucketing & surge pricing
- **Zustand** — Client state management
- **PWA** — Installable, mobile-first, dark-first design

## Features

### Rider Experience
- Live map with UP geofence boundary
- "Where to?" search with autocomplete (Lucknow + UP cities)
- 6 vehicle types: Bike Taxi, Auto-Rickshaw, Mini, Prime, XL, Electric
- Real-time fare estimator with transparent breakdown (base + distance + time + surge + GST)
- Dynamic surge pricing per H3 cell
- Ride booking with matching animation + driver tracking
- In-app chat with driver
- SOS emergency button + Share trip
- PIN verification at pickup
- Trip history, ratings, tips in ₹ INR
- Wallet with UPI recharge (simulated)
- Saved places, female driver preference

### Driver Experience
- Go Online/Offline toggle (UP geofence enforced)
- Live demand heatmap via H3 zones
- Accept/Decline ride flow
- Navigation simulation with pickup PIN
- Earnings dashboard (daily/weekly in ₹ INR)
- Document upload with simulated verification (DL, RC, Insurance, Aadhaar, PAN)
- Referral & incentive system

### Admin Dashboard
- State-wide analytics: active rides, revenue, users
- City-wise breakdown (Lucknow, Noida, Kanpur, etc.)
- User management & driver verification
- Payout overview

### India-Specific
- ₹ INR currency throughout
- Hindi + English toggle (i18n)
- Indian phone OTP authentication
- UP state boundary geofence (no rides outside UP)
- Indian vehicle types (Auto-Rickshaw, etc.)
- GST breakdown on receipts
- UPI payment simulation

## Quick Start

### 1. Clone & Install

```bash
git clone <repo-url>
cd velocity-ride-up
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env.local` and fill in:

```bash
cp .env.example .env.local
```

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only) |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Mapbox public access token |

> **Note:** The app works without env vars in demo mode — auth is simulated and map shows a placeholder.

### 3. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in the SQL Editor
3. Enable Google and Phone auth providers in Authentication settings

### 4. Mapbox Setup

1. Create account at [mapbox.com](https://www.mapbox.com)
2. Copy your default public token
3. Set `NEXT_PUBLIC_MAPBOX_TOKEN` in `.env.local`

### 5. Run Dev Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 6. Build & Deploy

```bash
npm run build   # Production build
npm start       # Start production server
```

**Deploy to Vercel:**

```bash
npx vercel
```

Set environment variables in Vercel dashboard → Settings → Environment Variables.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Landing page
│   ├── login/             # Auth (email, Google, OTP)
│   ├── onboarding/        # Role selection (Rider/Driver)
│   ├── ride/              # Rider experience
│   │   ├── page.tsx       # Main map + booking
│   │   ├── history/       # Trip history
│   │   ├── wallet/        # Wallet & payments
│   │   ├── profile/       # Rider profile
│   │   └── settings/      # App settings
│   ├── driver/            # Driver experience
│   │   ├── page.tsx       # Driver dashboard + accept rides
│   │   ├── earnings/      # Earnings breakdown
│   │   ├── documents/     # Document upload & verification
│   │   └── profile/       # Driver profile
│   └── admin/             # Admin dashboard
├── components/
│   ├── ui/                # shadcn/ui components
│   └── map/               # Mapbox map component
├── lib/
│   ├── constants.ts       # UP cities, vehicles, pricing, H3 config
│   ├── geo.ts             # Geofencing, H3, Haversine distance
│   ├── fare.ts            # Fare calculation engine
│   ├── i18n.ts            # English + Hindi translations
│   ├── simulate.ts        # Driver simulation engine
│   ├── utils.ts           # Helpers (formatINR, cn, etc.)
│   └── supabase/          # Supabase client
├── stores/                # Zustand state stores
│   ├── auth-store.ts
│   ├── ride-store.ts
│   ├── driver-store.ts
│   └── wallet-store.ts
├── types/                 # TypeScript interfaces
└── hooks/                 # Custom hooks
supabase/
└── schema.sql             # Full database schema + RLS policies
```

## Database Schema

Key tables: `profiles`, `rider_profiles`, `driver_profiles`, `rides`, `wallets`, `wallet_transactions`, `chat_messages`, `driver_documents`, `h3_surge_zones`, `notifications`

All tables have Row Level Security (RLS) policies enabled. See `supabase/schema.sql` for full schema.

## License

MIT
