-- SQL Script to create tables for the College Website
-- INSTRUCTIONS: Copy and paste this script into the Supabase 'SQL Editor' to execute it.

-- 1. Events Table
CREATE TABLE IF NOT EXISTS public.events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    event_date DATE NOT NULL,
    type TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Achievements Table
CREATE TABLE IF NOT EXISTS public.achievements (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    year TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Results Table
CREATE TABLE IF NOT EXISTS public.results (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    semester TEXT NOT NULL,
    declared_date TEXT NOT NULL,
    result_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Placements Table
CREATE TABLE IF NOT EXISTS public.placements (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_name TEXT NOT NULL,
    package TEXT,
    year TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Enable Row Level Security (RLS) on the tables
-- This ensures data is secure. By default, we will allow anyone to READ (since it's a public college website),
-- but only authenticated users (or nobody directly) to WRITE.

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.placements ENABLE ROW LEVEL SECURITY;

-- Create policies for public reading
CREATE POLICY "Allow public read-only access for Events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Allow public read-only access for Achievements" ON public.achievements FOR SELECT USING (true);
CREATE POLICY "Allow public read-only access for Results" ON public.results FOR SELECT USING (true);
CREATE POLICY "Allow public read-only access for Placements" ON public.placements FOR SELECT USING (true);

-- (Optional) If you want Admins to insert data via API, you can rely on the Service Role key 
-- used by the FastAPI backend, which safely bypasses RLS policies automatically!
