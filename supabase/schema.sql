-- ============================================
-- VelocityRide UP — Supabase PostgreSQL Schema
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- ==================
-- ENUMS
-- ==================

CREATE TYPE user_role AS ENUM ('rider', 'driver', 'admin');
CREATE TYPE ride_status AS ENUM ('searching', 'matched', 'driver_arriving', 'arrived', 'in_progress', 'completed', 'cancelled');
CREATE TYPE payment_method AS ENUM ('wallet', 'cash', 'upi');
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'refunded');
CREATE TYPE doc_status AS ENUM ('pending', 'verified', 'rejected');
CREATE TYPE ride_type AS ENUM ('instant', 'scheduled', 'pool');
CREATE TYPE txn_type AS ENUM ('credit', 'debit');

-- ==================
-- USERS (extends Supabase auth.users)
-- ==================

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  role user_role NOT NULL DEFAULT 'rider',
  language TEXT NOT NULL DEFAULT 'en',
  referral_code TEXT UNIQUE,
  referred_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==================
-- RIDER PROFILES
-- ==================

CREATE TABLE public.rider_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  prefer_female_driver BOOLEAN NOT NULL DEFAULT false,
  default_payment payment_method NOT NULL DEFAULT 'wallet',
  total_rides INTEGER NOT NULL DEFAULT 0,
  rating NUMERIC(2,1) NOT NULL DEFAULT 5.0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==================
-- DRIVER PROFILES
-- ==================

CREATE TABLE public.driver_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  vehicle_type TEXT NOT NULL,
  vehicle_make TEXT,
  vehicle_model TEXT,
  vehicle_color TEXT,
  vehicle_plate TEXT NOT NULL,
  is_online BOOLEAN NOT NULL DEFAULT false,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  current_location GEOGRAPHY(POINT, 4326),
  current_h3_index TEXT,
  rating NUMERIC(2,1) NOT NULL DEFAULT 5.0,
  total_trips INTEGER NOT NULL DEFAULT 0,
  acceptance_rate NUMERIC(4,1) NOT NULL DEFAULT 100.0,
  total_earnings NUMERIC(10,2) NOT NULL DEFAULT 0,
  pending_payout NUMERIC(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for fast spatial queries
CREATE INDEX idx_driver_location ON public.driver_profiles USING GIST (current_location);
CREATE INDEX idx_driver_h3 ON public.driver_profiles (current_h3_index) WHERE is_online = true;
CREATE INDEX idx_driver_online ON public.driver_profiles (is_online, vehicle_type) WHERE is_online = true;

-- ==================
-- DRIVER DOCUMENTS
-- ==================

CREATE TABLE public.driver_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  doc_type TEXT NOT NULL, -- driving_license, vehicle_rc, insurance, aadhaar, pan
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  status doc_status NOT NULL DEFAULT 'pending',
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  reviewer_notes TEXT
);

CREATE INDEX idx_driver_docs ON public.driver_documents (user_id, doc_type);

-- ==================
-- SAVED LOCATIONS
-- ==================

CREATE TABLE public.saved_locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'other', -- home, work, other
  name TEXT NOT NULL,
  address TEXT,
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==================
-- EMERGENCY CONTACTS
-- ==================

CREATE TABLE public.emergency_contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==================
-- RIDES
-- ==================

CREATE TABLE public.rides (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rider_id UUID NOT NULL REFERENCES public.profiles(id),
  driver_id UUID REFERENCES public.profiles(id),
  status ride_status NOT NULL DEFAULT 'searching',
  ride_type ride_type NOT NULL DEFAULT 'instant',
  vehicle_type TEXT NOT NULL,

  -- Locations
  pickup_location GEOGRAPHY(POINT, 4326) NOT NULL,
  pickup_address TEXT NOT NULL,
  dropoff_location GEOGRAPHY(POINT, 4326) NOT NULL,
  dropoff_address TEXT NOT NULL,
  pickup_h3_index TEXT,
  dropoff_h3_index TEXT,

  -- Route
  route_geometry GEOGRAPHY(LINESTRING, 4326),
  distance_km NUMERIC(6,2),
  duration_min NUMERIC(6,1),

  -- Fare
  estimated_fare NUMERIC(8,2) NOT NULL,
  actual_fare NUMERIC(8,2),
  surge_multiplier NUMERIC(3,1) NOT NULL DEFAULT 1.0,
  fare_base NUMERIC(8,2),
  fare_distance NUMERIC(8,2),
  fare_time NUMERIC(8,2),
  fare_surge NUMERIC(8,2),
  fare_waiting NUMERIC(8,2),
  fare_booking NUMERIC(8,2),
  fare_discount NUMERIC(8,2) DEFAULT 0,
  fare_gst NUMERIC(8,2),

  -- Payment
  payment_method payment_method NOT NULL DEFAULT 'wallet',
  payment_status payment_status NOT NULL DEFAULT 'pending',
  promo_code TEXT,

  -- Verification
  pickup_pin TEXT NOT NULL,

  -- Scheduling
  scheduled_at TIMESTAMPTZ,

  -- Rating
  rider_rating SMALLINT CHECK (rider_rating BETWEEN 1 AND 5),
  driver_rating SMALLINT CHECK (driver_rating BETWEEN 1 AND 5),
  feedback TEXT,
  tip_amount NUMERIC(8,2) DEFAULT 0,

  -- Timestamps
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  matched_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  cancellation_reason TEXT
);

CREATE INDEX idx_rides_rider ON public.rides (rider_id, requested_at DESC);
CREATE INDEX idx_rides_driver ON public.rides (driver_id, requested_at DESC);
CREATE INDEX idx_rides_status ON public.rides (status) WHERE status NOT IN ('completed', 'cancelled');
CREATE INDEX idx_rides_h3 ON public.rides (pickup_h3_index);

-- ==================
-- WALLET / TRANSACTIONS
-- ==================

CREATE TABLE public.wallets (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  balance NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (balance >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.wallet_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  type txn_type NOT NULL,
  amount NUMERIC(10,2) NOT NULL CHECK (amount > 0),
  description TEXT NOT NULL,
  ride_id UUID REFERENCES public.rides(id),
  method TEXT, -- upi, promo, ride_fare, etc.
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_wallet_txns ON public.wallet_transactions (user_id, created_at DESC);

-- ==================
-- CHAT MESSAGES
-- ==================

CREATE TABLE public.chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ride_id UUID NOT NULL REFERENCES public.rides(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id),
  sender_role user_role NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_chat_ride ON public.chat_messages (ride_id, created_at);

-- ==================
-- H3 SURGE ZONES (cached)
-- ==================

CREATE TABLE public.h3_surge_zones (
  h3_index TEXT PRIMARY KEY,
  resolution SMALLINT NOT NULL,
  demand_score NUMERIC(4,1) NOT NULL DEFAULT 0,
  supply_count INTEGER NOT NULL DEFAULT 0,
  surge_multiplier NUMERIC(3,1) NOT NULL DEFAULT 1.0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==================
-- NOTIFICATIONS
-- ==================

CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'system', -- ride, promo, system, chat
  read BOOLEAN NOT NULL DEFAULT false,
  data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_notifications ON public.notifications (user_id, read, created_at DESC);

-- ==================
-- ROW LEVEL SECURITY (RLS)
-- ==================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rider_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.driver_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.driver_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read/update their own profile
CREATE POLICY "Users can read own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Rider profiles
CREATE POLICY "Riders can read own profile" ON public.rider_profiles
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Riders can update own profile" ON public.rider_profiles
  FOR UPDATE USING (auth.uid() = user_id);

-- Driver profiles: online drivers are visible to riders
CREATE POLICY "Drivers can manage own profile" ON public.driver_profiles
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Online drivers visible" ON public.driver_profiles
  FOR SELECT USING (is_online = true);

-- Driver documents
CREATE POLICY "Drivers manage own docs" ON public.driver_documents
  FOR ALL USING (auth.uid() = user_id);

-- Saved locations
CREATE POLICY "Users manage own saved locations" ON public.saved_locations
  FOR ALL USING (auth.uid() = user_id);

-- Emergency contacts
CREATE POLICY "Users manage own contacts" ON public.emergency_contacts
  FOR ALL USING (auth.uid() = user_id);

-- Rides: riders and drivers see their own rides
CREATE POLICY "Riders see own rides" ON public.rides
  FOR SELECT USING (auth.uid() = rider_id);
CREATE POLICY "Drivers see assigned rides" ON public.rides
  FOR SELECT USING (auth.uid() = driver_id);
CREATE POLICY "Riders can create rides" ON public.rides
  FOR INSERT WITH CHECK (auth.uid() = rider_id);
CREATE POLICY "Participants can update rides" ON public.rides
  FOR UPDATE USING (auth.uid() = rider_id OR auth.uid() = driver_id);

-- Wallets
CREATE POLICY "Users manage own wallet" ON public.wallets
  FOR ALL USING (auth.uid() = user_id);

-- Wallet transactions
CREATE POLICY "Users see own transactions" ON public.wallet_transactions
  FOR SELECT USING (auth.uid() = user_id);

-- Chat: ride participants only
CREATE POLICY "Chat participants only" ON public.chat_messages
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.rides
      WHERE rides.id = chat_messages.ride_id
      AND (rides.rider_id = auth.uid() OR rides.driver_id = auth.uid())
    )
  );

-- Notifications
CREATE POLICY "Users see own notifications" ON public.notifications
  FOR ALL USING (auth.uid() = user_id);

-- ==================
-- FUNCTIONS
-- ==================

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  INSERT INTO public.wallets (user_id, balance) VALUES (NEW.id, 0);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_wallets_updated_at
  BEFORE UPDATE ON public.wallets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
