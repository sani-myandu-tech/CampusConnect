-- CampusConnect Seed Data
-- Populates the database with realistic starting data

-- ── ADMIN USER ───────────────────────────────────────────────────
-- Password: admin2024
INSERT INTO users (name, email, password_hash, role, loyalty_points) VALUES
  ('Admin', 'admin@campusconnect.co.za',
   '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBpj3M4A6lU3Ae', 'admin', 0)
ON CONFLICT (email) DO NOTHING;

-- ── DEMO CUSTOMER ────────────────────────────────────────────────
-- Password: demo1234
INSERT INTO users (name, email, password_hash, role, loyalty_points) VALUES
  ('Sipho Ndlovu', 'sipho@uni.ac.za',
   '$2a$12$8K1p/a0dR1liWJ/Klx0.DOtPjGJWN/J.Bq/7n4Kj3Y5X6Z5e2l5S', 'customer', 320)
ON CONFLICT (email) DO NOTHING;

-- ── RESTAURANTS ──────────────────────────────────────────────────
INSERT INTO restaurants (name, category, image_url, rating, reviews, delivery_time, delivery_fee, description, badge, badge_class, is_promo) VALUES
  ('Varsity Kitchen',  'burgers',   'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80', 4.9, 218, '15–25', 'Free over R100', 'Gourmet campus burgers & loaded wraps', '🔥 Trending', 'red',  false),
  ('Pizza Campus',     'pizza',     'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80', 4.7, 142, '20–35', 'R15',            'Authentic wood-fired Neapolitan pizza',  '🆕 New',     '',    false),
  ('The Healthy Bowl', 'healthy',   'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80', 4.8,  96, '10–20', 'Free',           'Fresh salads, wraps & smoothie bowls',  '🌱 Vegan',   '',    false),
  ('Braai House',      'fast food', 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=600&q=80', 4.6, 183, '25–40', 'R20',            'Authentic SA braai classics on campus', '🔥 50% OFF', 'red', true),
  ('Sip & Chill',      'drinks',    'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&q=80', 4.5,  77, '5–15',  'Free',           'Coffee, smoothies & artisan cold drinks','',           '',    false),
  ('Wrapology',        'wraps',     'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&q=80', 4.7, 110, '10–20', 'Free over R80',  'Creative wraps and fresh rolls',        '⭐ Top Rated','',    false)
ON CONFLICT DO NOTHING;

-- ── MENU ITEMS ───────────────────────────────────────────────────
INSERT INTO menu_items (category, name, description, price, image_url, is_popular) VALUES
  ('🍔 Burgers', 'Campus Classic Burger',  'Beef patty, lettuce, tomato, cheese, special sauce',  55, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80', true),
  ('🍔 Burgers', 'Double Stack',           'Double beef patty, extra cheese, pickles, jalapeños', 75, 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&q=80', false),
  ('🍔 Burgers', 'Crispy Chicken Burger',  'Fried chicken fillet, mayo, coleslaw, pickles',       60, 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=400&q=80', true),
  ('🌯 Wraps',   'Chicken Caesar Wrap',    'Grilled chicken, romaine, parmesan, Caesar dressing', 50, 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&q=80', false),
  ('🌯 Wraps',   'Veggie Hummus Wrap',     'Roasted veggies, hummus, crumbled feta, spinach',     45, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=80', false),
  ('🍟 Sides',   'Crispy Fries',           'Golden fries seasoned with herbs & sea salt',         30, 'https://images.unsplash.com/photo-1589882265634-84e77cf4c741?w=400&q=80', true),
  ('🍟 Sides',   'Onion Rings',            'Beer-battered crispy onion rings',                    35, 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=400&q=80', false),
  ('🧃 Drinks',  'Fresh Fruit Juice',      'Freshly squeezed orange or apple juice',              20, 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&q=80', false),
  ('🧃 Drinks',  'Craft Lemonade',         'Homemade with mint, ginger & fresh lemons',           25, 'https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?w=400&q=80', false)
ON CONFLICT DO NOTHING;

-- ── PROMO CODES ──────────────────────────────────────────────────
INSERT INTO promo_codes (code, discount_amount, min_order, is_active) VALUES
  ('CAMPUS10',  10, 50,  true),
  ('STUDENT20', 20, 100, true),
  ('WELCOME15', 15, 70,  true)
ON CONFLICT (code) DO NOTHING;

-- ── DEMO ORDERS ──────────────────────────────────────────────────
INSERT INTO orders (order_id, user_id, restaurant_name, items_summary, total_amount, status, created_at)
SELECT 'CC-4218', u.id, 'Varsity Kitchen', 'Campus Burger ×1, Fries ×1', 85.00, 'delivered', NOW() - INTERVAL '20 days'
FROM users u WHERE u.email='sipho@uni.ac.za'
ON CONFLICT DO NOTHING;

INSERT INTO orders (order_id, user_id, restaurant_name, items_summary, total_amount, status, created_at)
SELECT 'CC-4105', u.id, 'Pizza Campus', 'Margarita ×1, Juice ×1', 95.00, 'delivered', NOW() - INTERVAL '23 days'
FROM users u WHERE u.email='sipho@uni.ac.za'
ON CONFLICT DO NOTHING;

INSERT INTO orders (order_id, user_id, restaurant_name, items_summary, total_amount, status, created_at)
SELECT 'CC-3980', u.id, 'Braai House', 'Boerie Roll ×2', 70.00, 'cancelled', NOW() - INTERVAL '28 days'
FROM users u WHERE u.email='sipho@uni.ac.za'
ON CONFLICT DO NOTHING;

-- ── DEFAULT SETTINGS ─────────────────────────────────────────────
INSERT INTO settings (key, value) VALUES
  ('platform_name',      'CampusConnect'),
  ('tagline',            'Order food on campus in minutes'),
  ('contact_email',      'hello@campusconnect.co.za'),
  ('support_phone',      '+27 72 336 4757'),
  ('min_order_amount',   '20'),
  ('delivery_fee',       '15'),
  ('free_delivery_threshold', '100'),
  ('commission_percent', '10'),
  ('ai_recommendations', 'true'),
  ('promo_codes_enabled','true'),
  ('guest_checkout',     'false'),
  ('maintenance_mode',   'false')
ON CONFLICT (key) DO NOTHING;
