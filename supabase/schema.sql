-- Supabase Schema for Bus Agency Admin SaaS

-- Set up custom enum types
CREATE TYPE user_role AS ENUM ('superadmin', 'staff');
CREATE TYPE seat_status AS ENUM ('available', 'booked', 'blocked');
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'cancelled');
CREATE TYPE payment_method AS ENUM ('Cash', 'UPI', 'Card');
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded');

-- 1. Users
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role user_role DEFAULT 'staff'::user_role NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Buses
CREATE TABLE public.buses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_number TEXT UNIQUE NOT NULL,
  bus_name TEXT NOT NULL,
  seat_layout TEXT NOT NULL, -- e.g., '2+2', '2+3'
  total_seats INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Routes
CREATE TABLE public.routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_name TEXT NOT NULL,
  source_city TEXT NOT NULL,
  destination_city TEXT NOT NULL,
  departure_time TIME NOT NULL,
  arrival_time TIME NOT NULL,
  duration TEXT NOT NULL,
  fare NUMERIC(10, 2) NOT NULL,
  days_of_operation TEXT[] NOT NULL, -- e.g., ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Trips
CREATE TABLE public.trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id UUID REFERENCES public.routes(id) ON DELETE CASCADE,
  bus_id UUID REFERENCES public.buses(id) ON DELETE CASCADE,
  trip_date DATE NOT NULL,
  status TEXT DEFAULT 'scheduled',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(route_id, bus_id, trip_date)
);

-- 5. Bookings
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_ref TEXT UNIQUE NOT NULL,
  trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE,
  passenger_name TEXT NOT NULL,
  passenger_phone TEXT NOT NULL,
  passenger_age INTEGER,
  passenger_gender TEXT,
  seat_number TEXT NOT NULL,
  status booking_status DEFAULT 'pending',
  fare_paid NUMERIC(10, 2) NOT NULL,
  booked_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(trip_id, seat_number, status) -- Prevents double booking for confirmed/pending but might need a smart partial index
);

-- Add partial index for unique active seat
CREATE UNIQUE INDEX idx_unique_active_seat ON public.bookings (trip_id, seat_number) 
WHERE status IN ('confirmed', 'pending');

-- 6. Payments
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL,
  method payment_method NOT NULL,
  upi_ref TEXT,
  status payment_status DEFAULT 'completed',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Notifications
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
  phone TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Creating basic policies (just examples, proper security needed for prod)
CREATE POLICY "Enable read for authenticated users" ON public.users FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable all for authenticated users" ON public.buses FOR ALL TO authenticated USING (true);
CREATE POLICY "Enable all for authenticated users" ON public.routes FOR ALL TO authenticated USING (true);
CREATE POLICY "Enable all for authenticated users" ON public.trips FOR ALL TO authenticated USING (true);
CREATE POLICY "Enable all for authenticated users" ON public.bookings FOR ALL TO authenticated USING (true);
CREATE POLICY "Enable all for authenticated users" ON public.payments FOR ALL TO authenticated USING (true);
CREATE POLICY "Enable all for authenticated users" ON public.notifications FOR ALL TO authenticated USING (true);
