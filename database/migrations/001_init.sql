-- CampusConnect Database Migration
-- Run this file once to create all tables

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Order ID sequence
CREATE SEQUENCE IF NOT EXISTS order_seq START 1000;

-- ── USERS ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id              SERIAL PRIMARY KEY,
  name            VARCHAR(100) NOT NULL,
  email           VARCHAR(150) NOT NULL UNIQUE,
  password_hash   TEXT NOT NULL,
  role            VARCHAR(20)  NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','admin')),
  loyalty_points  INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ── RESTAURANTS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS restaurants (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(120) NOT NULL,
  category      VARCHAR(60)  NOT NULL,
  image_url     TEXT,
  rating        NUMERIC(3,1) NOT NULL DEFAULT 4.5,
  reviews       INTEGER NOT NULL DEFAULT 0,
  delivery_time VARCHAR(30)  NOT NULL DEFAULT '20–30',
  delivery_fee  VARCHAR(40)  NOT NULL DEFAULT 'R15',
  description   TEXT,
  badge         VARCHAR(60)  DEFAULT '',
  badge_class   VARCHAR(30)  DEFAULT '',
  is_promo      BOOLEAN NOT NULL DEFAULT false,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── MENU ITEMS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS menu_items (
  id            SERIAL PRIMARY KEY,
  restaurant_id INTEGER REFERENCES restaurants(id) ON DELETE SET NULL,
  category      VARCHAR(60)  NOT NULL,
  name          VARCHAR(120) NOT NULL,
  description   TEXT,
  price         INTEGER NOT NULL CHECK (price > 0),
  image_url     TEXT,
  is_popular    BOOLEAN NOT NULL DEFAULT false,
  is_available  BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_menu_category ON menu_items(category);

-- ── ORDERS ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id               SERIAL PRIMARY KEY,
  order_id         VARCHAR(20) NOT NULL UNIQUE,
  user_id          INTEGER NOT NULL REFERENCES users(id),
  restaurant_name  VARCHAR(120) NOT NULL,
  items_summary    TEXT NOT NULL,
  total_amount     NUMERIC(10,2) NOT NULL,
  delivery_address TEXT DEFAULT '',
  promo_code       VARCHAR(30),
  status           VARCHAR(30) NOT NULL DEFAULT 'preparing'
                     CHECK (status IN ('preparing','delivery','delivered','cancelled')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user   ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

-- ── PROMO CODES ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS promo_codes (
  id              SERIAL PRIMARY KEY,
  code            VARCHAR(30) NOT NULL UNIQUE,
  discount_amount INTEGER NOT NULL CHECK (discount_amount > 0),
  min_order       INTEGER NOT NULL DEFAULT 0,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── SETTINGS ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS settings (
  key       VARCHAR(80) PRIMARY KEY,
  value     TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_upd    ON users;
DROP TRIGGER IF EXISTS trg_orders_upd   ON orders;
DROP TRIGGER IF EXISTS trg_settings_upd ON settings;

CREATE TRIGGER trg_users_upd    BEFORE UPDATE ON users    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_orders_upd   BEFORE UPDATE ON orders   FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_settings_upd BEFORE UPDATE ON settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
