-- Enable PostGIS (adds geographic data types and functions)
CREATE EXTENSION IF NOT EXISTS postgis;
 
-- USERS table
CREATE TABLE IF NOT EXISTS users (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email      TEXT UNIQUE NOT NULL,
  name       TEXT NOT NULL,
  password   TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
 
-- MEDICAL PROFILES (one per user)
CREATE TABLE IF NOT EXISTS medical_profiles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
  blood_group     TEXT,
  allergies       TEXT[],
  medications     TEXT[],
  emergency_name  TEXT,
  emergency_phone TEXT,
  UNIQUE (user_id)
);
 
-- STATIONS: hospitals, police, pharmacies etc.
-- location column uses PostGIS GEOGRAPHY type for accurate distance calculations
CREATE TABLE IF NOT EXISTS stations (
  id       BIGSERIAL PRIMARY KEY,
  name     TEXT NOT NULL,
  type     TEXT NOT NULL,
  phone    TEXT,
  address  TEXT,
  lat      DECIMAL(10,8),
  lng      DECIMAL(11,8),
  location GEOGRAPHY(POINT, 4326)  -- 4326 = WGS84 (standard GPS coordinate system)
);
 
-- SPATIAL INDEX: makes ST_DWithin geo queries 100x faster (uses R-tree structure)
CREATE INDEX IF NOT EXISTS stations_location_idx ON stations USING GIST(location);
 
-- ALERTS: every SOS event
CREATE TABLE IF NOT EXISTS alerts (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID REFERENCES users(id),
  type       TEXT NOT NULL,
  latitude   DECIMAL(10,8),
  longitude  DECIMAL(11,8),
  status     TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
 
-- HAZARDS: community reported incidents (auto-expire 2 hours)
CREATE TABLE IF NOT EXISTS hazards (
  id          BIGSERIAL PRIMARY KEY,
  type        TEXT NOT NULL,
  description TEXT,
  location    GEOGRAPHY(POINT, 4326),
  lat         DECIMAL(10,8),
  lng         DECIMAL(11,8),
  upvotes     INT DEFAULT 0,
  expires_at  TIMESTAMPTZ DEFAULT NOW() + INTERVAL '2 hours',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS hazards_location_idx ON hazards USING GIST(location);