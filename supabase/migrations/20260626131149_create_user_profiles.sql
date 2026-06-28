/*
# Create user profiles table for Weather Prediction System

1. New Tables
- `user_profiles` - stores user-specific weather preferences and settings
- `search_history` - stores user's search history with proper ownership
- `favorite_cities` - stores user's favorite cities
- `export_history` - stores user's exported reports metadata

2. Security
- Enable RLS on all tables
- Owner-scoped CRUD: each authenticated user can only access their own data
- user_id columns default to auth.uid() for automatic owner assignment

3. Notes
- All tables have user_id with DEFAULT auth.uid() for seamless inserts
- Cascading deletes ensure clean data removal when user is deleted
- Timestamps track creation and updates
*/

-- User profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    display_name text,
    avatar_url text,
    preferred_units text DEFAULT 'metric',
    theme text DEFAULT 'light',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Search history table
CREATE TABLE IF NOT EXISTS search_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    city text NOT NULL,
    country text,
    latitude float,
    longitude float,
    searched_at timestamptz DEFAULT now()
);

-- Favorite cities table  
CREATE TABLE IF NOT EXISTS favorite_cities (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    city text NOT NULL,
    country text,
    latitude float,
    longitude float,
    added_at timestamptz DEFAULT now(),
    UNIQUE(user_id, city)
);

-- Export history table
CREATE TABLE IF NOT EXISTS export_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    export_type text NOT NULL,
    city text NOT NULL,
    file_name text,
    created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorite_cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE export_history ENABLE ROW LEVEL SECURITY;

-- User profiles policies
DROP POLICY IF EXISTS "select_own_profile" ON user_profiles;
CREATE POLICY "select_own_profile" ON user_profiles FOR SELECT
    TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_profile" ON user_profiles;
CREATE POLICY "insert_own_profile" ON user_profiles FOR INSERT
    TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_profile" ON user_profiles;
CREATE POLICY "update_own_profile" ON user_profiles FOR UPDATE
    TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_profile" ON user_profiles;
CREATE POLICY "delete_own_profile" ON user_profiles FOR DELETE
    TO authenticated USING (auth.uid() = user_id);

-- Search history policies
DROP POLICY IF EXISTS "select_own_history" ON search_history;
CREATE POLICY "select_own_history" ON search_history FOR SELECT
    TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_history" ON search_history;
CREATE POLICY "insert_own_history" ON search_history FOR INSERT
    TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_history" ON search_history;
CREATE POLICY "delete_own_history" ON search_history FOR DELETE
    TO authenticated USING (auth.uid() = user_id);

-- Favorite cities policies
DROP POLICY IF EXISTS "select_own_favorites" ON favorite_cities;
CREATE POLICY "select_own_favorites" ON favorite_cities FOR SELECT
    TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_favorites" ON favorite_cities;
CREATE POLICY "insert_own_favorites" ON favorite_cities FOR INSERT
    TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_favorites" ON favorite_cities;
CREATE POLICY "delete_own_favorites" ON favorite_cities FOR DELETE
    TO authenticated USING (auth.uid() = user_id);

-- Export history policies
DROP POLICY IF EXISTS "select_own_exports" ON export_history;
CREATE POLICY "select_own_exports" ON export_history FOR SELECT
    TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_exports" ON export_history;
CREATE POLICY "insert_own_exports" ON export_history FOR INSERT
    TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_exports" ON export_history;
CREATE POLICY "delete_own_exports" ON export_history FOR DELETE
    TO authenticated USING (auth.uid() = user_id);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_search_history_user_id ON search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_search_history_searched_at ON search_history(searched_at DESC);
CREATE INDEX IF NOT EXISTS idx_favorite_cities_user_id ON favorite_cities(user_id);
CREATE INDEX IF NOT EXISTS idx_export_history_user_id ON export_history(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);