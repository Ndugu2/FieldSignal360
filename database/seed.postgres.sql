-- FieldSignal 360 Seed Data (PostgreSQL 16)
-- Demo password for all accounts below: password123

INSERT INTO users (email, password_hash, first_name, last_name, phone, role, organization, is_verified) VALUES
('farmer@example.com', '$2b$10$CiVUlm8BbXqGbClHr67bpOO3V/CbOZjFJcfqVIv/kKZo0OmpL3jxu', 'John', 'Okello', '+256 772 123 456', 'farmer', 'Okello Mixed Farm', TRUE),
('buyer@example.com',  '$2b$10$CiVUlm8BbXqGbClHr67bpOO3V/CbOZjFJcfqVIv/kKZo0OmpL3jxu', 'Mary', 'Wanyama', '+256 701 765 432', 'buyer', 'Wanyama Wholesale', TRUE),
('ngo@example.com',    '$2b$10$CiVUlm8BbXqGbClHr67bpOO3V/CbOZjFJcfqVIv/kKZo0OmpL3jxu', 'Grace', 'Nabirye', '+256 752 345 678', 'ngo', 'AgriGrow Uganda Foundation', TRUE),
('admin@example.com',  '$2b$10$CiVUlm8BbXqGbClHr67bpOO3V/CbOZjFJcfqVIv/kKZo0OmpL3jxu', 'David', 'Mugisha', '+256 782 998 112', 'admin', 'FieldSignal 360 Operations', TRUE)
ON CONFLICT (email) DO NOTHING;

INSERT INTO locations (country, region, district, latitude, longitude) VALUES
('Uganda', 'Eastern', 'Mbale',     1.08210000, 34.17500000),
('Uganda', 'Eastern', 'Jinja',     0.44790000, 33.20260000),
('Uganda', 'Eastern', 'Iganga',    0.60920000, 33.46860000),
('Uganda', 'Eastern', 'Bugiri',    0.57140000, 33.74170000),
('Uganda', 'Eastern', 'Tororo',    0.69280000, 34.18090000),
('Uganda', 'Eastern', 'Busia',     0.46080000, 34.09220000),
('Uganda', 'Eastern', 'Soroti',    1.71460000, 33.61110000),
('Uganda', 'Eastern', 'Kapchorwa', 1.40090000, 34.45040000),
('Uganda', 'Eastern', 'Sironko',   1.23130000, 34.24770000),
('Uganda', 'Eastern', 'Bududa',    1.00050000, 34.33160000),
('Uganda', 'Central', 'Kampala',   0.34760000, 32.58250000)
ON CONFLICT (country, district) DO NOTHING;

INSERT INTO organisations (name, org_type, registration_number, location_id, owner_user_id, contact_email, contact_phone, description, is_verified)
SELECT 'AgriGrow Uganda Foundation', 'ngo', 'NGO-UG-2021-0412', l.id, u.id, 'ngo@example.com', '+256 752 345 678',
       'Supports smallholder farmers across Eastern Uganda with training, improved seeds, and market linkages.', TRUE
FROM locations l, users u
WHERE l.district = 'Mbale' AND u.email = 'ngo@example.com'
ON CONFLICT (name) DO NOTHING;

INSERT INTO organisations (name, org_type, registration_number, location_id, owner_user_id, contact_email, contact_phone, description, is_verified)
SELECT 'Busoga Grains Cooperative', 'cooperative', 'COOP-BSG-2019-118', l.id, u.id, 'farmer@example.com', '+256 772 123 456',
       'Farmer-owned grain aggregation and drying cooperative serving Jinja, Iganga, and Bugiri.', TRUE
FROM locations l, users u
WHERE l.district = 'Jinja' AND u.email = 'farmer@example.com'
ON CONFLICT (name) DO NOTHING;

INSERT INTO organisations (name, org_type, registration_number, location_id, owner_user_id, contact_email, contact_phone, description, is_verified)
SELECT 'Elgon Coffee Growers Union', 'exporter', 'EXP-ELG-2018-077', l.id, u.id, 'info@elgoncoffee.ug', '+256 701 445 890',
       'High-altitude Bugisu Arabica coffee washing stations and export collective.', TRUE
FROM locations l, users u
WHERE l.district = 'Kapchorwa' AND u.email = 'admin@example.com'
ON CONFLICT (name) DO NOTHING;

INSERT INTO farmer_profiles (user_id, business_name, years_of_experience, farming_methods, certifications, bio, rating, total_reviews)
SELECT u.id, 'Okello Mixed Farm', 9, 'Conservation agriculture, Organic mulching', 'UGOCert Pending',
       'Smallholder commercial grower supplying fresh tomatoes, maize, and beans across Jinja and Mbale.', 4.80, 24
FROM users u WHERE u.email = 'farmer@example.com'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO buyer_profiles (user_id, business_name, business_type, company_size, preferred_categories, bio)
SELECT u.id, 'Wanyama Wholesale', 'wholesaler', '10-50 staff', 'Cereals and grains, Legumes and oilseeds, Vegetables',
       'Bulk produce aggregator supplying Kampala and Eastern Uganda supermarkets, schools, and restaurants.'
FROM users u WHERE u.email = 'buyer@example.com'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO crop_categories (slug, name, short_name, emoji, priority_tier, market_segment) VALUES
('cereals-grains',   'Cereals and grains',        'Cereals',    '🌽', 'high_priority', 'Food, wholesale trading, milling and animal feed'),
('legumes-oilseeds', 'Legumes and oilseeds',      'Legumes',    '🥜', 'high_priority', 'Food, protein, edible oils and processing markets'),
('roots-tubers',     'Roots and tubers',          'Roots',      '🥔', 'high_priority', 'Fresh consumption, flour, processing and food security'),
('fruits',           'Fruits',                    'Fruits',     '🍊', 'high_priority', 'Retail markets, supermarkets, juice producers and wholesalers'),
('vegetables',       'Vegetables',                'Vegetables', '🥬', 'high_priority', 'Restaurants, retail markets, hotels and food distributors'),
('cash-industrial',  'Cash and industrial crops', 'Cash crops', '☕', 'expansion',     'Processors, exporters, factories and large commodity buyers')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO crops (category_id, name, description, growing_season, typical_yield_per_ha, image_url)
SELECT c.id, v.name, v.description, v.season, v.yield_ha, v.img
FROM (VALUES
  ('cereals-grains',   'Maize',          'Staple yellow and white grain for food and milling',         'Mar-Jul / Aug-Dec', 3.50, '/images/maize.jpg'),
  ('cereals-grains',   'Rice',           'Lowland aromatic paddy rice (Super / Supa)',               'Mar-Aug / Sep-Jan', 4.00, '/images/maize.jpg'),
  ('legumes-oilseeds', 'Beans',          'Red speckled climbing and bush beans',                     'Mar-Jun / Aug-Nov', 1.80, '/images/beans.jpg'),
  ('legumes-oilseeds', 'Groundnuts',     'Teso red high-oil groundnuts',                             'Mar-Jul / Aug-Nov', 1.50, '/images/beans.jpg'),
  ('roots-tubers',     'Cassava',        'Sweet cassava tubers for fresh sale and flour',            'Year-round',        12.00, '/images/cassava.jpg'),
  ('roots-tubers',     'Sweet potatoes', 'Orange-fleshed vitamin-A rich sweet potatoes',             'Mar-Jul / Sep-Jan', 10.00, '/images/cassava.jpg'),
  ('fruits',           'Bananas',        'Matooke cooking and dessert bananas',                      'Year-round',        15.00, '/images/marketplace-banner.jpg'),
  ('fruits',           'Oranges',        'Teso sweet citrus oranges',                                'Seasonal peaks',    11.00, '/images/marketplace-banner.jpg'),
  ('vegetables',       'Tomatoes',       'Vine-ripened table and processing tomatoes',               'Year-round',        18.00, '/images/tomatoes.jpg'),
  ('vegetables',       'Onions',         'Red bulb onions for hotels and retail',                    'Dry & irrigated',   12.00, '/images/tomatoes.jpg'),
  ('cash-industrial',  'Arabica Coffee', 'High-altitude washed Bugisu Arabica parchment',            'Oct-Feb main',      1.20, '/images/auth-farm-hills.jpg'),
  ('cash-industrial',  'Sugarcane',      'Industrial sucrose cane for Busoga mills',                 '14-18 mo cycle',    65.00, '/images/auth-farm-hills.jpg')
) AS v(slug, name, description, season, yield_ha, img)
JOIN crop_categories c ON c.slug = v.slug
ON CONFLICT (name) DO NOTHING;

INSERT INTO farms (user_id, location_id, name, description, total_area_ha, certification_info, image_url)
SELECT u.id, l.id, 'Okello Mixed Farm', 'Irrigated vegetable plots and rain-fed grain blocks near Jinja.', 6.50, 'Good Agricultural Practices (GAP)', '/images/hero-farmer.jpg'
FROM users u, locations l
WHERE u.email = 'farmer@example.com' AND l.district = 'Jinja'
  AND NOT EXISTS (SELECT 1 FROM farms WHERE name = 'Okello Mixed Farm');

INSERT INTO farms (user_id, location_id, name, description, total_area_ha, certification_info, image_url)
SELECT u.id, l.id, 'Elgon Slope Cooperative Block', 'Highland volcanic soil farm growing beans and Arabica coffee.', 4.20, 'Organic transition', '/images/auth-farm-hills.jpg'
FROM users u, locations l
WHERE u.email = 'farmer@example.com' AND l.district = 'Mbale'
  AND NOT EXISTS (SELECT 1 FROM farms WHERE name = 'Elgon Slope Cooperative Block');

INSERT INTO farm_crops (farm_id, crop_id, variety, area_planted, planting_date, expected_harvest_date, current_status, health_pct, moisture_pct, estimated_yield)
SELECT f.id, cr.id, v.variety, v.area, v.planted::date, v.harvest::date, v.status, v.health, v.moisture, v.est_yield
FROM (VALUES
  ('Okello Mixed Farm', 'Tomatoes', 'Rio Grande F1', 1.50, '2026-10-01', '2026-12-23', 'ready_for_harvest', 94, 72, 2400),
  ('Okello Mixed Farm', 'Maize',    'Longe 10H',     3.00, '2026-08-15', '2026-12-18', 'harvested',         90, 58, 4200),
  ('Elgon Slope Cooperative Block', 'Beans', 'NABE 15', 2.00, '2026-09-10', '2026-12-19', 'harvested',    91, 64, 1600)
) AS v(farm_name, crop_name, variety, area, planted, harvest, status, health, moisture, est_yield)
JOIN farms f ON f.name = v.farm_name
JOIN crops cr ON cr.name = v.crop_name
WHERE NOT EXISTS (
  SELECT 1 FROM farm_crops fc WHERE fc.farm_id = f.id AND fc.crop_id = cr.id AND fc.variety = v.variety
);

INSERT INTO produce_listings (farmer_profile_id, farm_crop_id, location_id, title, description, available_quantity, unit, price_per_unit, currency, min_order_quantity, is_negotiable, harvest_date, quality_grade, product_form, farming_method, is_method_verified, images, is_active, views_count)
SELECT fp.id, fc.id, l.id, v.title, v.descr, v.qty, v.unit, v.price, 'UGX', v.moq, TRUE, v.hdate::date, v.grade, v.form, v.method, v.verified, v.imgs::jsonb, TRUE, v.views
FROM (VALUES
  ('Sironko', 'Tomatoes', 'Tomatoes', 'Fresh, vine-ripened red tomatoes harvested at peak flavor. Grade A quality for restaurants, hotels, and retail markets.', 500, 'kg', 1500, 10, '2026-12-23', 'A', 'Fresh', 'Organic', TRUE, '["/images/tomatoes.jpg"]', 240),
  ('Jinja',   'Maize',    'Maize',    'Dry golden yellow maize with moisture under 13%, ideal for wholesale trading, milling, and animal feed.', 1200, 'kg', 1200, 50, '2026-12-18', 'A', 'Dried', 'Conventional', TRUE, '["/images/maize.jpg"]', 198),
  ('Mbale',   'Beans',    'Beans',    'Clean, sorted red speckled beans grown in fertile Elgon volcanic soils. Fast cooking and protein-rich.', 800, 'kg', 1800, 20, '2026-12-19', 'A', 'Dried', 'Organic', TRUE, '["/images/beans.jpg"]', 176)
) AS v(district, crop_name, title, descr, qty, unit, price, moq, hdate, grade, form, method, verified, imgs, views)
JOIN farmer_profiles fp ON fp.user_id = (SELECT id FROM users WHERE email = 'farmer@example.com' LIMIT 1)
LEFT JOIN locations l ON l.district = v.district
LEFT JOIN farm_crops fc ON fc.crop_id = (SELECT id FROM crops WHERE name = v.crop_name LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM produce_listings pl WHERE pl.title = v.title AND pl.farmer_profile_id = fp.id);
